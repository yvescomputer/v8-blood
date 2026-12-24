"""Compares the bytes in out/codegen/oracle.txt with llvm-mc. Encodings that differ are disassembled with llvm-objdump."""
from forms import *
import concurrent.futures as cf
MC=['llvm-mc','-triple=x86_64','-mattr=+egpr,+ndd,+nf,+ccmp,+cf,+zu,+push2pop2,+ppx,+avx10.1,+avxvnni,+avxvnniint8,+shstk,+pku,+f16c,+fma,+bmi,+bmi2,+lzcnt,+popcnt,+avx2,+sse4.2,+sahf']
def asm(texts):
    """bytes per text, None if refused"""
    src=''.join(f'.att_syntax\n.L{i}: {t}\n' if '\n' not in t else f'.L{i}:\n{t}\n' for i,t in enumerate(texts))
    r=subprocess.run(MC+['-show-encoding'],input=src,capture_output=True,text=True)
    out=[None]*len(texts); cur=None
    for line in r.stdout.split('\n'):
        m=re.match(r'\.L(\d+):',line)
        if m: cur=int(m.group(1))
        m=re.search(r'# encoding: \[(.*)\]',line)
        if m and cur is not None:
            b=''.join(x[2:] if x.startswith('0x') else '??' for x in m.group(1).split(','))
            out[cur]=(out[cur] or '')+b
    return out,r.stderr
import tempfile
def dis(hexes):
    src=''.join(f'L{i}:\n.byte '+','.join('0x'+h[i2:i2+2] for i2 in range(0,len(h),2))+'\n' for i,h in enumerate(hexes))
    with tempfile.NamedTemporaryFile(dir=OUT,suffix='.o') as t:
        subprocess.run(['llvm-mc','-triple=x86_64','-filetype=obj','-o',t.name],input=src,text=True,check=True)
        r=subprocess.run(['llvm-objdump','-d','--no-show-raw-insn','--no-leading-addr',t.name],capture_output=True,text=True)
    res=[None]*len(hexes);cur=None
    for l in r.stdout.split('\n'):
        m=re.match(r'<L(\d+)>:',l)
        if m: cur=int(m.group(1)); continue
        if cur is not None and l.strip():
            t=re.sub(r'\s+',' ',l.split('#')[0]).strip()
            t=re.sub(r' <L.*?>','',t)
            res[cur]=t if res[cur] is None else res[cur]+'; '+t
    return res
def norm(s): 
    if s is None: return None
    s=re.sub(r'\{evex\} ','',s); 
    return s
def swapped(s):
    m=re.match(r'(\S+(?: \{dfv=\S*\})?(?: \$\w+,)?) (%\w+), (%\w+)(, %\w+)?$',s or '')
    return f"{m.group(1)} {m.group(3)}, {m.group(2)}{m.group(4) or ''}" if m else None
REGS={}
for c in range(32):
    for z in(1,2,4,8): REGS[gp(c,z)]=(c,z)
def reg32(t): return re.sub(r'%\w+',lambda m: 'R%d'%REGS[m.group(0)][0] if m.group(0) in REGS else m.group(0),t)
def quirk(n,a,b):
    """V8 emits a shorter instruction with the same effect: returns the reason"""
    if a is None or b is None: return None
    if re.match(r'(movzx|aligned_test|test)',n) or n.startswith('xor'):
        if n.startswith('movzx') and re.match(r'movz[bw]l ',a): return 'movzx to 64 bits as movzx to 32' if reg32(a[:5]+a[6:])==reg32(b[:5]+b[6:]) else None
        if n.startswith('xor') and a.startswith('xorl') and reg32(a[4:])==reg32(b[4:]): return 'xorq r,r as xorl r,r'
        m=re.match(r'test([bwlq]) \$(-?0x\w+), (.*)$',a); k=re.match(r'test([bwlq]) \$(-?0x\w+), (.*)$',b)
        if m and k:
            w={'b':8,'w':16,'l':32,'q':64}[m.group(1)]
            if int(m.group(2),16)&((1<<w)-1)==int(k.group(2),16)&((1<<64)-1) and reg32(m.group(3))==reg32(k.group(3)): return 'test with a narrower mask'
    if n=='repmovsw': return 'V8 emits movsb for repmovsw (kept)'
    if re.match(r'f(add|sub|mul|div)$',n) and '%st(0)' in a: return 'st(0), st(0) through DC instead of D8'
    if n.startswith('xchg') and a=='nop' and b=='xchgl %eax, %eax': return 'xchgl eax, eax as nop (kept)'
    if n=='movq' and '%mm' in a and re.sub(r'%mm(\d)',lambda m:m.group(1),a)==re.sub(r'%xmm(\d+)',lambda m:str(int(m.group(1))%8),b): return 'llvm-objdump prints mm for 66 REX2.W 0F 6E with memory'
    return None
def one(f):
    n,sig,ext,ours=f
    L=lists(ext,n)
    T=[text(n,sig,pick(sig,L,c)) for c in range(len(ours))]
    T=[t for t,o in zip(T,ours) if o]; ours=[o for o in ours if o]
    ref,err=asm(T)
    same=sum(a==b for a,b in zip(ours,ref))
    bad=[i for i in range(len(ours)) if ours[i]!=ref[i]]
    alt=mis=noref=0; ex=[]
    if bad:
        da=dis([ours[i] for i in bad]); idx=[i for i in bad if ref[i] and '?' not in ref[i]]; db=dict(zip(idx,dis([ref[i] for i in idx]))) if idx else {}
        for i,a in zip(bad,da):
            b=db.get(i)
            if b is None: noref+=1; ex.append(('NOREF',T[i],ours[i],a))
            elif norm(a)==norm(b) or swapped(a)==b: alt+=1; ex.append(('ALT',T[i],ours[i],ref[i]))
            elif quirk(n,a,b): alt+=1; ex.append(('V8',T[i],ours[i],ref[i],quirk(n,a,b)))
            else: mis+=1; ex.append(('MIS',T[i],ours[i],ref[i],a,b))
    return n,sig,ext,len(ours),same,alt,mis,noref,ex,err[:300] if noref else ''
if __name__=='__main__':
    raw=open(OUT+'oracle.txt').read()
    F=[]
    for m in re.finditer(r'@@(\w+):(\w*):(\w*):([0-9a-f,]*)',raw): F.append((m.group(1),m.group(2),m.group(3),m.group(4).split(',')[:-1]))
    with cf.ThreadPoolExecutor(4) as ex: R=list(ex.map(one,F))
    json.dump(R,open(OUT+'result.json','w'))
    tot=[sum(r[i] for r in R) for i in(3,4,5,6,7)]
    print('forms',len(R),'cases/same/alt/mis/noref',tot)
    print('forms all equal',sum(r[3]==r[4] for r in R),'forms only alt',sum(r[3]!=r[4] and r[6]==0 and r[7]==0 for r in R))
    c=collections.Counter(); cc=collections.Counter()
    for r in R:
        for e in r[8]: c[e[4] if e[0]=='V8' else e[0]]+=1
    print(dict(c))
    k=0
    for r in R:
        if r[6] or r[7]:
            k+=1
            if k<=int(sys.argv[1] if len(sys.argv)>1 else 60):
                e=[x for x in r[8] if x[0]!='ALT'][0]
                print(r[0],r[1],r[2],r[3:8],e, r[9].split('\n')[0])
    print('bad forms',k)
