"""The second half of release.py: from the LLVM IR that `blood build --emit ir` writes to a program.

Blood's own bootstrap.sh compiles these files one by one with clang alone. This does the same with three differences:
- All files are linked into one module first, so that everything can be inlined.
- The interpreter's jump to the next bytecode is copied into every handler (DISPATCH), as V8's has it.
- std.ffi.ffi_ptr_nonnull becomes empty. It tests for null before every load and store through a raw pointer, which is a third of all
  instructions that the engine runs. Page zero is never mapped, so an access through null still ends the program, with SIGSEGV instead
  of a trap that has a name.
It only writes files, over those of the last build; it removes nothing.
"""
import concurrent.futures, glob, os, re, subprocess, sys, tempfile

# By default LLVM does not copy a jump with so many ways in and out. The match in `interpret` lists all 256 bytes, so that no test of the
# range is in front of the jump; without that it would be too large to copy.
DISPATCH = ['-mllvm', '-tail-dup-pred-size=1000', '-mllvm', '-tail-dup-succ-size=1000']
TOOLS = ('clang', 'llvm-link', 'llvm-profdata')
NONNULL = re.compile(r'(define[^\n]*@"?blood\$std\.ffi\.ffi_ptr_nonnull\$[^\n]*\{\n).*?\n\}\n', re.S)


def link_ir(ir):
    """One module from the files in the directory `ir`: its path, and the flags that Blood compiles with."""
    manifest = open(os.path.join(ir, 'MANIFEST.txt')).read()
    flags = re.search(r'^cflags: (.*)$', manifest, re.M).group(1).split()
    files = [os.path.join(ir, name) for name in re.findall(r'^(\d{4}-\S+\.ll) ', manifest, re.M)]

    def empty_check(path):
        text, count = NONNULL.subn(lambda m: m.group(1).replace('noinline', '').replace('inlinehint', 'alwaysinline') + '  ret i8 0\n}\n', open(path).read())
        if count: open(path, 'w').write(text)
        return count

    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        if not sum(pool.map(empty_check, files)): sys.exit('release.py: no std.ffi.ffi_ptr_nonnull in the IR; has std changed?')
    module = os.path.join(ir, 'all.bc')
    r = subprocess.run(['llvm-link', '-o', module] + files, stderr=subprocess.PIPE, text=True)
    if r.returncode: sys.exit(r.stderr)
    return module, flags


def compile_module(module, flags, output, extra=(), symbols=False):
    code = output + '.o'
    subprocess.run(['clang', '-c', *flags, *DISPATCH, *extra, module, '-o', code], check=True)
    link = [f for f in extra if f.startswith('-fprofile-generate')] + ([] if symbols else ['-s'])
    subprocess.run(['clang', *link, '-o', output, code, '-lm', '-Wl,--gc-sections'], check=True)


def train(program, work):
    """Runs the training programs with a program that counts, and gives the flags that use the counts."""
    folder = tempfile.mkdtemp(prefix='counts-', dir=work)
    scripts = sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'training', '*.js')))

    def run(i):
        counts = os.path.join(folder, f'{i}.profraw')
        r = subprocess.run([program, scripts[i]], stdout=subprocess.DEVNULL, env={**os.environ, 'LLVM_PROFILE_FILE': counts}, timeout=300)
        if r.returncode: sys.exit(f'release.py: {scripts[i]} ends with {r.returncode}')
        return counts

    with concurrent.futures.ThreadPoolExecutor(8) as pool: counts = list(pool.map(run, range(len(scripts))))
    if not counts: sys.exit('release.py: there are no training programs')
    merged = os.path.join(folder, 'all.profdata')
    subprocess.run(['llvm-profdata', 'merge', '-o', merged] + counts, check=True)
    return ['-fprofile-use=' + merged, '-Wno-profile-instr-unprofiled', '-Wno-profile-instr-out-of-date', '-Wno-backend-plugin']


def build(ir, output, work, pgo, symbols):
    module, flags = link_ir(ir)
    extra = []
    if pgo:
        counting = os.path.join(work, 'counting')
        compile_module(module, flags, counting, ['-fprofile-generate'], True)
        extra = train(counting, work)
    compile_module(module, flags, output, extra, symbols)
    print(f'ok: built {output}')
    return 0
