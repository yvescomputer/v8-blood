"""The instruction forms (method, operand kinds) and the operands to try them with. Run: writes src/codegen/x64/zz_oracle_tests.blood,
a test that prints the bytes of every form."""
import json,re,sys,subprocess,os,collections
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.dirname(os.path.dirname(HERE))+'/'
OUT=ROOT+'out/codegen/'
os.makedirs(OUT,exist_ok=True)
PUB=json.load(open(HERE+'/methods.json'))
SH={'Register':'r','XMMRegister':'x','YMMRegister':'y','Operand':'m','Operand256':'m','Immediate':'i','Immediate64':'I','KRegister':'k','uint8_t':'8','int8_t':'8','int':'n','Condition':'c','RoundingMode':'R','OszcFlags':'o','MaskingType':'z'}
GP=[0,1,2,3,4,5,6,7,8,12,13,14,15]
GPX=[0,3,5,8,13,16,20,21,23,28,31]
VX=[0,1,4,7,8,13,15]
VXX=[0,3,9,15,16,21,24,31]
# base,index,scale,disp ; None base => scaled ; index None => plain
MEM=[(0,None,0,0),(4,None,0,0),(5,None,0,0),(12,None,0,8),(13,None,0,0),(1,None,0,127),(2,None,0,-129),(8,None,0,0x12345678),(0,1,0,0),(5,13,3,0),(13,14,2,-5),(4,12,1,0x1000),(None,9,3,16),(None,3,1,-4),(6,None,0,32),(7,8,3,64),(3,None,0,-128),(15,None,0,-16),(9,15,1,17)]
MEMX=[(16,None,0,0),(20,None,0,8),(21,None,0,0),(28,None,0,127),(0,17,0,0),(17,30,2,64),(29,8,3,-5),(None,25,1,16),(9,None,0,4),(24,None,0,0x1000),(4,None,0,-8)]
IMM=[1,-1,127,-128,128,255,0x1234,0xffff,0x7fffffff,-0x80000000,0,0x10000,-129,300]
IMM64=[0,1,-1,0x7fffffff,0x80000000,-0x80000000,0x123456789abcdef0,-0x7fffffffffffffff]
IMM8=[0,1,3,0x1b,0x7f,0x80,0xff]
SHIFT=[1,2,7,31,3]
P=[1,7,11,13,17,17,17]
CC="o no b ae e ne be a s ns p np l ge le g".split()
SZ=[4,8,2]
N64="rax rcx rdx rbx rsp rbp rsi rdi".split(); N32="eax ecx edx ebx esp ebp esi edi".split(); N16="ax cx dx bx sp bp si di".split(); N8="al cl dl bl spl bpl sil dil".split()
def gp(c,s):
    if c<8: return '%'+{8:N64,4:N32,2:N16,1:N8}[s][c]
    return f"%r{c}"+{8:'',4:'d',2:'w',1:'b'}[s]
def mem(m):
    b,i,s,d=m
    x=(str(d) if d or b is None else '')+'('+(gp(b,8) if b is not None else '')
    if i is not None: x+=f",{gp(i,8)},{1<<s}"
    return x+')'
def lists(ext,name):
    ev=ext
    imm=IMM
    base=name.replace('aligned_','')
    if re.match(r'(ro|rc|sh|sa)[lr][lq]',base): imm=SHIFT
    elif re.match(r'bt',base): imm=[0,1,31,5]
    elif re.match(r'(cmpb|testb|andb|subb|movb)',base): imm=[1,-1,127,-128,0,55]
    elif re.match(r'(cmpw|testw|movw)',base): imm=[1,-1,127,-128,0,128,255,0x1234,-300]
    return {'r':GPX if ext else GP,'x':VXX if ext=='v' else VX,'y':VXX if ext=='v' else VX,'m':MEMX if ext and ext!='v' else MEM,'i':imm,'I':IMM64,'8':IMM8,'n':list(range(8)),'c':list(range(16)),'R':[0,1,2,3],'k':list(range(1,8)) ,'o':list(range(16)),'z':[0,1],'s':SZ}
AV10=set("vaddph vsubph vminph vmaxph vmulph vdivph vsqrtph vrndscaleph vcmpph vpmovm2w vfmadd213ph vfnmadd213ph vpmullq vpsraq vpsraq_imm vpabsq vpminsq vpopcntb vpternlogd vpternlogq vpternlogd_masked vpternlogq_masked".split())
APX={n for n,c,t,a in PUB if n.endswith('_ndd') or n in('ccmp','ctest','cfcmov','setzucc','poppq','pushpq','push2q','push2pq','pop2q','pop2pq')}
VEXGP=re.compile(r'^(andn|bextr|bls|bzhi|mulx|pdep|pext[lq]$|sarx|shlx|shrx|rorx)')
NOEGPR=re.compile(r'^(ssse3|p?sign|pshufb|phadd|pmadd(ubsw)|pmulhrsw|pabs|v|round|pinsr[bdq]|pextr[bdqw]|extractps|insertps|pmuldq|pcmpeqq|pcmpgtq|packusdw|pmin(sb|sd|uw|ud)|pmax(sb|sd|uw|ud)|pmulld|ptest|pmov[sz]x|blendv|pblend|palignr|fst|fld|fi)')
def forms():
    out=[]
    seen=set()
    for n,c,t,a in PUB:
        if n in('lock',): pass
        sig=''.join('s' if (x=='int' and y=='size') else SH[x] for x,y in zip(t,a))
        if (n,sig) in seen: continue
        seen.add((n,sig)); out.append((n,sig,''))
        if n in AV10: out.append((n,sig,'v'))
        elif n in APX or (('r' in sig or 'm' in sig) and not VEXGP.match(n) and not NOEGPR.match(n)): out.append((n,sig,'x'))
    return out
def count(sig,L):
    p=1
    for s in sig: p*=len(L[s])
    return min(p,150)
def pick(sig,L,c):
    idx=[]
    ls=[L[s] for s in sig]
    p=1
    for l in ls: p*=len(l)
    r=[]
    if p<=150:
        k=c
        for l in ls: r.append(l[k%len(l)]); k//=len(l)
    else:
        for i,l in enumerate(ls): r.append(l[(c*P[i]+c//len(l)+i)%len(l)])
    return r
def strip(n):
    n=re.sub(r'^aligned_','',n)
    return n
GPOPS='add adc and cmp cmpxchg dec idiv div imul inc lea mov not or sbb sub test xchg xor rol ror rcl rcr shl shr sar neg xadd bswap bt bts btr bsf bsr mul tzcnt lzcnt popcnt andn bextr blsi blsmsk blsr bzhi mulx pdep pext sarx shlx shrx rorx'.split()
X87={'fadd':'fadd st({n}), st(0)','fsub':'fsub st({n}), st(0)','fmul':'fmul st({n}), st(0)','fdiv':'fdiv st({n}), st(0)','faddp':'faddp st({n}), st(0)','fsubp':'fsubp st({n}), st(0)','fsubrp':'fsubrp st({n}), st(0)','fmulp':'fmulp st({n}), st(0)','fdivp':'fdivp st({n}), st(0)','fxch':'fxch st({n})','ffree':'ffree st({n})','fucomp':'fucomp st({n})','fucomi':'fucomi st({n})','fld':'fld st({n})','fstp':'fstp st({n})'}
X87M={'fld_s':'flds','fld_d':'fldl','fstp_s':'fstps','fstp_d':'fstpl','fild_s':'fildl','fild_d':'fildll','fistp_s':'fistpl','fisttp_s':'fisttpl','fisttp_d':'fisttpll','fist_s':'fistl','fistp_d':'fistpll','fisub_s':'fisubl'}
FIXED={'clc':'clc','cld':'cld','cdq':'cltd','cqo':'cqto','lock':'lock','mfence':'mfence','lfence':'lfence','rdpkru':'rdpkru','wrpkru':'wrpkru','cpuid':'cpuid','hlt':'hlt','int3':'int3','leave':'leave','repmovsb':'rep movsb','repmovsw':'rep movsw','repmovsl':'rep movsl','repmovsq':'rep movsq','repmovs_tagged':'rep movsq','repstosl':'rep stosl','repstosq':'rep stosq','nop':'nop','popfq':'popfq','pushfq':'pushfq','ud2':'ud2','pause':'pause','fucomip':'fucompi %st(1)','fnstsw_ax':'fnstsw %ax','fwait':'wait'}
def text(n,sig,v):
    if n in FIXED and not sig: return FIXED[n]
    if sig=='' : return n
    if n in X87M: return X87M[n]+' '+mem(v[0])
    if sig=='n': return '.intel_syntax noprefix\n'+X87[n].format(n=v[0])+'\n.att_syntax'
    n=strip(n)
    ndd=n.endswith('_ndd'); n0=n
    n=n.replace('_ndd','').replace('_tagged','q')
    n=re.sub(r'^(imul[lq])(3|_rax)$',r'\1',n)
    def ops(size,items):
        o=[]
        sz=size if isinstance(size,(list,tuple)) else [size]*len(items)
        for (s,x),z in zip(items,sz):
            o.append(gp(x,z) if s=='r' else mem(x) if s=='m' else f'%xmm{x}' if s=='x' else f'%ymm{x}' if s=='y' else f'%k{x}' if s=='k' else f'${x}')
        return ', '.join(reversed(o))
    items=list(zip(sig,v))
    SL={8:'q',4:'l',2:'w',1:'b'}
    dfv=lambda o: '{dfv='+','.join(x for x,b in(('of',8),('sf',4),('zf',2),('cf',1)) if o&b)+'}'
    if n=='ccmp' or n=='ctest':
        s=v[4]; cc=CC[v[3]]
        cc={10:'t',11:'f'}.get(v[3],cc)
        return f"{n}{cc}{SL[s]} {dfv(v[2])} {ops(s,items[:2])}"
    if n in('cfcmov','cmov'):
        s=v[-1]; return f"{n}{CC[v[0]]}{SL[s]} {ops(s,items[1:-1])}"
    if n in('push2q','push2pq','pop2q','pop2pq'): return {'push2q':'push2','push2pq':'push2p','pop2q':'pop2','pop2pq':'pop2p'}[n]+' '+ops(8,items)
    if n in('poppq','pushpq'): return n[:-1]+' '+ops(8,items)
    if n in('popq','pushq'): return n+' '+ops(8,items)
    if n in('setcc','setzucc'): return ('set' if n=='setcc' else 'setzu')+CC[v[0]]+' '+gp(v[1],1)
    if n in('cmovq','cmovl'): s=8 if n[-1]=='q' else 4; return f"cmov{CC[v[0]]}{n[-1]} {ops(s,items[1:])}"
    if n=='cmpb_al': return f'cmpb ${v[0]}, %al'
    if n in('shld','shrd'): return f'{n}q %cl, '+ops(8,items)
    if n=='incsspq': return 'incsspq '+gp(v[0],8)
    if n=='stmxcsr': return 'stmxcsr '+mem(v[0])
    if n in('movsd','movss') : return n+' '+ops(8,items)
    m=re.match(r'mov([sz])x([bwl])([lq])$',n)
    if m: return f"mov{m.group(1)}{m.group(2)}{m.group(3)} "+ops([{'l':4,'q':8}[m.group(3)],{'b':1,'w':2,'l':4}[m.group(2)]],items)
    m=re.match(r'(r?ol|r?or|rol|ror|rcl|rcr|shl|shr|sar)([lq])_cl$',n)
    if m: return f"{m.group(1)}{m.group(2)} %cl, "+ops({'l':4,'q':8}[m.group(2)],items)
    if n=='movq' and sig=='rI': return f'movabsq ${v[1]}, {gp(v[0],8)}'
    if n=='movl' and sig=='rI': return None
    m=re.match(r'^(\w+?)([bwlq])$',n)
    if m and m.group(1) in GPOPS and not ('x' in sig or 'y' in sig): return n+' '+ops({'b':1,'w':2,'l':4,'q':8}[m.group(2)],items)
    # vector
    if re.match(r'vcmpeqs[sd]$',n) and len(items)==2: items=[items[0],items[0],items[1]]
    if n=='vcvtps2pd' and sig=='yy': items[1]=('x',v[1])
    if sig[-1]=='R': items[-1]=('8',v[-1]|8)
    if '8' in sig and 'k' not in sig[1:] :pass
    n=re.sub(r'_imm$','',n); n=re.sub(r'(vmovs[sd]|vmov[lh]ps)3$',r'\1',n)
    post=''
    if n.endswith('_masked'):
        n=n[:-7]; k,z=v[-2:]; items=items[:-2]; post=f' {{%k{k}}}'+('{z}' if z else '')
    if n in('vcvtpd2ps','vcvttpd2dq'):
        n+={'xx':'','xm':'x','xy':''}[sig]
    size=8 if n in('movq','vmovq','pextrq','pinsrq','vpextrq','vpinsrq') else 4
    m=re.match(r'(v?)cvt([lq])si2(s[sd])$',n)
    if m: n=f'{m.group(1)}cvtsi2{m.group(3)}{m.group(2)}'; size={'l':4,'q':8}[m.group(2)]
    m=re.match(r'(v?cvtt?s[sd]2si)(q?)$',n)
    if m: n=m.group(1); size=8 if m.group(2) else 4
    if n in('pblendvb','blendvps','blendvpd'): return f'{n} %xmm0, '+ops(4,items)
    if n in('vpdpbusd','vpdpbssd'): n='{vex} '+n if n=='vpdpbusd' else n
    return n+' '+ops(size,items)+post
BT={'r':'g','x':'x','y':'y','m':'m','i':'i','I':'l','8':'b','n':'b','c':'c','R':'q','k':'k','o':'o','z':'z','s':'s'}
def blood():
    F=[f for f in forms() if text(f[0],f[1],pick(f[1],lists(f[2],f[0]),0)) is not None or True]
    F=[f for f in F if not(f[0] in('movl',) and f[1]=='rI')]
    def arr(nm,ty,l,f=str): return f"const {nm}: [{ty}; {len(l)}] = [{', '.join(f(x) for x in l)}]\n"
    hdr="namespace v8.codegen.x64\n\n"
    code=hdr
    code+="priv struct Oracle { a: Assembler, out: str, c: u64, p: u64, small: bool, k: u64 }\n"
    code+='''priv fn Oracle.start(mut t: Oracle, name: str, small: bool) { t.out = "@@${name}:"; t.small = small }
priv fn Oracle.case(mut t: Oracle, c: u64) { t.c = c; t.p = 0; t.k = c; t.a.base.buf.clear() }
priv fn Oracle.at(mut t: Oracle, n: u64) -> u64 {
    let i = t.p
    t.p += 1
    if t.small { let r = t.k % n; t.k = t.k / n; return r }
    let s = match i { 0 => 1u64, 1 => 7, 2 => 11, 3 => 13, _ => 17 }
    (t.c * s + t.c / n + i) % n
}
priv fn Oracle.done(mut t: Oracle) { for b in t.a.base.buf { t.out.push(if b < 16 { "0${v8.base.to_hex(b.to_u64())}" } else { v8.base.to_hex(b.to_u64()) }) } ; t.out.push(",") }
priv fn Oracle.flush(mut t: Oracle) { let _ = dbg(t.out.clone()) }
priv fn pm(b: i32, i: i32, s: u8, d: i32) -> Operand {
    if b < 0 { return mem_scaled(Register.from_code(i.to_u8()), ScaleFactor { shift: s }, d) }
    if i < 0 { return mem(Register.from_code(b.to_u8()), d) }
    mem_indexed(Register.from_code(b.to_u8()), Register.from_code(i.to_u8()), ScaleFactor { shift: s }, d)
}
'''.replace(' ; t.out','\n    t.out')
    tables={}
    def table(ty,l):
        key=(ty,tuple(l))
        if key not in tables: tables[key]=f"T{len(tables)}"
        return tables[key]
    fn=[];chunks=[];cur=[]
    for n,sig,ext in F:
        L=lists(ext,n)
        N=count(sig,L); p=1
        for s in sig: p*=len(L[s])
        args=[]
        for s in sig:
            l=L[s]
            if s=='m':
                nm=table('M',l); args.append(f"pm({nm}B[i], {nm}I[i], {nm}S[i], {nm}D[i])".replace('[i]','[i%d]'%len(args))); continue
            nm=table({'i':'i32','I':'i64'}.get(s,'u8'),l)
            e=f"{nm}[i{len(args)}]"
            args.append({'r':f'Register.from_code({e})','x':f'XMMRegister.from_code({e})','y':f'YMMRegister.from_code({e})','k':f'KRegister.from_code({e})','i':f'imm({e})','I':f'imm64({e})','8':e,'n':e,'c':f'Condition {{ code: {e} }}','R':f'RoundingMode {{ bits: {e} }}','o':f'OszcFlags {{ bits: {e} }}','z':f'{e} == 1','s':e}[s])
        body=f'    t.start("{n}:{sig}:{ext}", {"true" if p<=150 else "false"})\n    for c in 0u64..{N} {{\n        t.case(c)\n'
        for k,s in enumerate(sig): body+=f"        let i{k} = t.at({len(L[s])})\n"
        # push2 and pop2 refuse rsp, and pop2 the same register twice: no bytes, and compare.py leaves the case out.
        ok=''
        if re.match(r'(push|pop)2',n): ok=f"if {args[0]} != rsp && {args[1]} != rsp{' && i0 != i1' if n[1]=='o' else ''} "
        call=f"t.a.{n}({', '.join(args)})"
        body+=f"        {ok+'{ '+call+' }' if ok else call}\n        t.done()\n    }}\n    t.flush()\n"
        cur.append(body)
        if len(cur)==25: chunks.append(cur);cur=[]
    if cur: chunks.append(cur)
    for (ty,l),nm in tables.items():
        if ty=='M':
            code+=arr(nm+'B','i32',[-1 if m[0] is None else m[0] for m in l])+arr(nm+'I','i32',[-1 if m[1] is None else m[1] for m in l])+arr(nm+'S','u8',[m[2] for m in l])+arr(nm+'D','i32',[m[3] for m in l])
        else: code+=arr(nm,ty,l)
    for i,ch in enumerate(chunks): code+=f"\npriv fn chunk{i}(mut t: Oracle) {{\n"+''.join(ch)+"}\n"
    code+='\ntest "zz oracle dump" {\n    let t = Oracle { a: Assembler.new(v8.codegen.AssemblerOptions { partial_constant_pool: false }), out: "", c: 0, p: 0, small: false, k: 0 }\n'
    for i in range(len(chunks)): code+=f"    chunk{i}(mut t)\n"
    code+="}\n"
    open(ROOT+'src/codegen/x64/zz_oracle_tests.blood','w').write(code)
    print(len(F),'forms',sum(count(f[1],lists(f[2],f[0])) for f in F),'cases')
if __name__=='__main__': blood()
