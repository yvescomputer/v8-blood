#!/usr/bin/env python3
"""deep_nesting.py PROGRAM [OTHER]: source text, regular expressions, JSON, proxies and calls nested up to 100000 deep must end with a result or an
exception, never with a crash. How much native stack a function takes depends on what the compiler inlines, so run this after a change to
tools/build or to the compilers' versions. With OTHER, also prints where the two differ."""
import subprocess,sys,collections
from concurrent.futures import ThreadPoolExecutor
# Each is JavaScript with the depth N.
K={
'group':"new RegExp('('.repeat(N)+')'.repeat(N)).test('')",'ncgroup':"new RegExp('(?:'.repeat(N)+'a'+')'.repeat(N)).test('a')",
'quant':"new RegExp('(?:'.repeat(N)+'a'+')*'.repeat(N)).test('a')",'look':"new RegExp('(?='.repeat(N)+'a'+')'.repeat(N)).test('a')",'neglook':"new RegExp('(?!'.repeat(N)+'a'+')'.repeat(N)).test('a')",
'behind':"new RegExp('(?<='.repeat(N)+'a'+')'.repeat(N)).test('a')",'alt':"new RegExp('(?:a|'.repeat(N)+'b'+')'.repeat(N)).test('b')",'capalt':"new RegExp('(a|'.repeat(N)+'b'+')'.repeat(N)).exec('b').length",
'manyalt':"new RegExp('a|'.repeat(N)+'b').test('b')",'seq':"new RegExp('a?'.repeat(N)).test('a')",'vclass':"new RegExp('['.repeat(N)+'a'+']'.repeat(N),'v').test('a')",'icase':"new RegExp('(?:'.repeat(N)+'a'+')'.repeat(N),'iu').test('A')",
'paren':"eval('('.repeat(N)+'1'+')'.repeat(N))",'array':"eval('['.repeat(N)+']'.repeat(N)).length",'object':"eval('('+'{a:'.repeat(N)+'1'+'}'.repeat(N)+')')&&1",'not':"eval('!'.repeat(N)+'1')",'neg':"eval('- '.repeat(N)+'1')",
'plus':"eval('1'+'+1'.repeat(N))",'strplus':"eval('a=\"\";a'+'+a'.repeat(N))",'and':"eval('1'+'&&1'.repeat(N))",'comma':"eval('1'+',1'.repeat(N))",'cond':"eval('1?1:'.repeat(N)+'1')",'cond2':"eval('1?'.repeat(N)+'1'+':1'.repeat(N))",'exp':"eval('1**'.repeat(N)+'1')",
'block':"eval('{'.repeat(N)+'}'.repeat(N))",'if':"eval('if(1)'.repeat(N)+';')",'else':"eval('if(0);else '.repeat(N)+';')",'for':"eval('for(;0;)'.repeat(N)+';')",'label':"eval(Array.from({length:N},(_,i)=>'l'+i+':').join('')+';')",'func':"eval('function f(){'.repeat(N)+'}'.repeat(N))",'arrow':"eval('()=>'.repeat(N)+'1')&&1",
'iife':"eval('(function(){return '.repeat(N)+'1'+'})()'.repeat(N))",'class':"eval('(class{a='.repeat(N)+'1'+'})'.repeat(N))&&1",'tmpl':"eval('`${'.repeat(N)+'1'+'}`'.repeat(N))",'member':"eval('var a={};a.a=a;a'+'.a'.repeat(N))&&1",'call':"eval('var f=()=>f;f'+'()'.repeat(N))&&1",'opt':"eval('var a={};a.a=a;a'+'?.a'.repeat(N))&&1",'callarg':"eval('var g=x=>x;'+'g('.repeat(N)+'1'+')'.repeat(N))",
'dstr':"eval('var '+'['.repeat(N)+'a'+']'.repeat(N)+'=0')",'spread':"eval('[...'.repeat(N)+'[]'+']'.repeat(N)).length",'new':"eval('new '.repeat(N)+'Object')&&1",'assign':"eval('a='.repeat(N)+'1')",'await':"eval('(async()=>{'+'await '.repeat(N)+'1})()')&&1",'typeof':"eval('typeof '.repeat(N)+'1')",'try':"eval('try{'.repeat(N)+'}finally{}'.repeat(N))",
'jsonparse':"JSON.parse('['.repeat(N)+']'.repeat(N)).length",'jsonparseo':"JSON.parse('{\"a\":'.repeat(N)+'1'+'}'.repeat(N))&&1",'jsonrev':"JSON.parse('['.repeat(N)+']'.repeat(N),(k,v)=>v).length",
'jsonstr':"let d=[];for(let i=0;i<N;i++)d=[d];JSON.stringify(d).length",'jsonstro':"let d={};for(let i=0;i<N;i++)d={d};JSON.stringify(d).length",'jsonind':"let d=[];for(let i=0;i<Math.min(N,5000);i++)d=[d];JSON.stringify(d,null,1).length",'tostr':"let d=[];for(let i=0;i<N;i++)d=[d];String(d).length",'flat':"let d=[];for(let i=0;i<N;i++)d=[d];d.flat(Infinity).length",
'cons':"let s='';for(let i=0;i<N;i++)s=s+'ab';s.charCodeAt(0)",'cons2':"let s='';for(let i=0;i<N;i++)s='ab'+s;s.charCodeAt(5)",'cons3':"let s='x',t='y';for(let i=0;i<N;i++){s=s+'ab';t='ab'+t}(s+t).indexOf('q')",
'bind':"let f=()=>1;for(let i=0;i<N;i++)f=f.bind(null);f()",'proxy':"let p={};for(let i=0;i<N;i++)p=new Proxy(p,{});p.x",'proxyset':"let p={};for(let i=0;i<N;i++)p=new Proxy(p,{});p.x=1",'proxyproto':"let p={};for(let i=0;i<N;i++)p=new Proxy(p,{});p instanceof Object",'proxykeys':"let p={};for(let i=0;i<N;i++)p=new Proxy(p,{});Object.keys(p).length",'proxycall':"let p=()=>1;for(let i=0;i<N;i++)p=new Proxy(p,{});p()",'isarr':"let p=[];for(let i=0;i<N;i++)p=new Proxy(p,{});Array.isArray(p)",'protoch':"let p={};for(let i=0;i<N;i++)p=Object.create(p);p.x",
'rec':"let n=0;function f(){n++;f()}try{f()}catch(e){}n>1000",'recsort':"function f(){[2,1].sort(f)}f()",'recmap':"function f(){[1].map(f)}f()",'recget':"let o={get a(){return this.a}};o.a",'rectostr':"let o={toString(){return ''+this}};''+o",'recreplace':"function f(){return 'a'.replace(/a/,f)}f()",'recjson':"let o={toJSON(){return JSON.stringify(o)}};JSON.stringify(o)",'recctor':"class A{constructor(){new A}}new A",'recreflect':"function f(){Reflect.apply(f,null,[])}f()",'receval':"function f(){eval('f()')}f()",'recFunction':"globalThis.h=()=>new Function('h()')();h()",'reciter':"let o={[Symbol.iterator](){return [...o]}};[...o]",'reccmp':"let o={valueOf(){return o<1}};o<1",'recregex':"function f(){return /a/[Symbol.replace]('a',f)}f()",'recpromise':"function f(){new Promise(f)}f()",'recgen':"function*g(){yield*g()}g().next()",'recinst':"let o={};o[Symbol.hasInstance]=x=>x instanceof o;1 instanceof o",'recfrom':"function f(){Array.from([1],f)}f()",'recconcat':"let o={get length(){return [].concat(o)},[Symbol.isConcatSpreadable]:true};[].concat(o)",
}
prog=lambda k,n:f"const N={n};let R;try{{R=String((()=>{{let q=null;const s={__import__('json').dumps(K[k])};return (0,eval)('(()=>{{const N='+N+';'+s.replace(/;([^;]*)$/,(m,x)=>m)+'}})')?run():0;function run(){{return (0,eval)(s.includes(';')||s.startsWith('let')||s.startsWith('function')||s.startsWith('class')?'{{const N='+N+';'+s+'}}':'const N'+'_='+N+';'+s.replace(/\\bN\\b/g,N))}}}})()).slice(0,60)}}catch(e){{R=(e&&e.name)+': '+String(e&&e.message).slice(-40)}}print(R)"
def run(p,k,n,fl):
    try: r=subprocess.run([p,*fl,'-e',prog(k,n)],capture_output=True,timeout=60)
    except subprocess.TimeoutExpired: return 'timeout'
    if r.returncode in(0,1): return (r.stdout+r.stderr).decode('utf8','replace').strip()[-100:]
    return f'CRASH {r.returncode}'
ps=[__import__('os').path.abspath(p) for p in sys.argv[1:]]; jobs=[(k,n) for k in K for n in (1500,6000,12000,30000,100000)]
with ThreadPoolExecutor(7) as ex: res=list(ex.map(lambda j:[run(p,*j,[]) for p in ps],jobs))
c=collections.Counter()
for j,r in zip(jobs,res):
    for p,x in zip(ps,r):
        if x.startswith('CRASH') or x=='timeout': c[p[-8:]+' '+x]+=1
    if any(x.startswith('CRASH') or x=='timeout' for x in r) or len(set(r))>1: print(*j,*(x[:60] for x in r),sep=' | ')
print(len(jobs),'runs;',dict(c) or 'no crash'); sys.exit(bool(c))
