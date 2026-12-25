const out=[]; function run(name,f,...more){ let r; for(let i=0;i<3000;i++) r=f(i+10,2.5); let s=[]; for(const a of more){ try{ s.push(f(...a)); }catch(e){ s.push(String(e)); } } print(name, JSON.stringify(r), JSON.stringify(s)); }
class P{ constructor(x,y){this.x=x;this.y=y;} add(o){return new P(this.x+o.x,this.y+o.y);} len(){return Math.sqrt(this.x*this.x+this.y*this.y);} get sum(){return this.x+this.y;} }
run('vec',(a,b)=>{ const p=new P(a,b), q=new P(b,a); return p.add(q).len()+p.sum; },[1,2],["s",1],[{},1],[1.5,-0]);
run('lit',(a,b)=>{ const o={a,b:{c:b,d:[a,b,1.5]}}; o.a+=1; return o.a+o.b.c+o.b.d[1]+o.b.d.length; },["x",1],[undefined,2]);
run('exit',(a,b)=>{ const o={a,b}; const q={o,t:o}; const r=a*2; if(q.o!==q.t) return -1; q.t.a=r; return [q.o.a,q.t===o,r]; },["7",1],[1e10,1],[0x7fffffff,2]);
run('exit2',(a,b)=>{ const o={a:1,b:2.5}; o.b=b*2; const z=a+1; return {o,z}; },["7",1],[1,"3"],[0x7fffffff,1.5]);
run('loop',(a,b)=>{ let o={n:0,s:0}; for(let i=0;i<10;i++){ o.n+=i; o.s=o.s+b; if(i==5) o={n:o.n,s:o.s}; } return o.n+o.s; },[1,"q"],[1,7]);
run('loop2',(a,b)=>{ const o={n:0,s:0.5,t:null}; for(let i=0;i<20;i++){ o.n=o.n+a|0; o.s+=b; o.t=i&1?o.n:o.s; } return [o.n,o.s,o.t]; },[1,"q"],[1.5,7],[2**31,1]);
run('merge',(a,b)=>{ const o={v:0}; if(a&1) o.v=1.5; else o.v=a; return o.v+b; },[1,2],[2,"z"],["k",1]);
run('merge2',(a,b)=>{ let o; if(a&1) o={v:1}; else o={v:b}; return o.v; },[1,2],[2,"z"]);
run('self',(a,b)=>{ const o={v:a,me:null}; o.me=o; return o.me.me.v+(b|0); },[1,2],["s","z"]);
run('self2',(a,b)=>{ const o={v:a,me:null}; o.me=o; const r=a*2; return o.me.me.v+r; },[1,2],["s","z"]);
run('forof',(a,b)=>{ let s=0; for(const x of [a,b,3]) s+=x; return s; },[1,2],["s","z"],[1.5,null]);
const A=[1,2,3,4,5], D=[1.5,2.5,,4.5], H=[1,,3], O=[{v:1},{v:2}], E0=[];
run('forof2',(a,b)=>{ let s=''; for(const x of A) s+=x; for(const x of D) s+=x; for(const x of H) s+=x; for(const x of O) s+=x.v; for(const x of E0) s+=x; return s; },[1,2]);
run('break',(a,b)=>{ let s=0; for(const x of A){ if(x==4) break; if(x==2) continue; s+=x; } return s; },[1,2]);
run('nest',(a,b)=>{ let s=0; for(const x of A) for(const y of A){ if(y>x) break; s+=x*y; } return s; },[1,2]);
run('grow',(a,b)=>{ const q=[1]; let s=0; for(const x of q){ s+=x; if(q.length<6) q.push(x+1); } return s; },[1,2]);
run('shrink',(a,b)=>{ const q=[1,2,3,4]; let s=0; for(const x of q){ s+=x; q.pop(); } return s; },[1,2]);
run('exhaust',(a,b)=>{ const q=[1,2]; const it=q[Symbol.iterator](); it.next(); it.next(); const d=it.next().done; q.push(9); return [d,it.next()]; },[1,2]);
run('iterobj',(a,b)=>{ const r=[]; const it=[a,b][Symbol.iterator](); for(;;){ const {value,done}=it.next(); if(done) break; r.push(value); } return r; },[1,2],["q",{}]);
function sumOf(l){ let s=0; for(const x of l) s+=x; return s; }
run('inl',(a,b)=>sumOf(A)+sumOf([a,b]),[1,2],["a",2]); print(sumOf(new Set([1,2])), sumOf("abc"), sumOf(new Float64Array([1,2.5])));
run('destr',(a,b)=>{ const [x,y,...z]=[a,b,3,4]; let [p,q]=[y,x]; return [p,q,z]; },[1,2],["a",{}]);
class R{ constructor(a){ this.a=a; if(a===5) return {other:1}; if(a===6) return 6; if(a===7) throw new Error('seven'); } }
run('ret',(a,b)=>{ const r=new R(a); return r.a===undefined?r:r.a; },[5,1],[6,1],[7,1]);
function Old(a){ this.a=a; this.nt=new.target===Old; } Old.prototype.g=function(){return this.a;};
run('old',(a,b)=>{ const o=new Old(a); return [o.g(),o.nt,o instanceof Old]; },["a",1]);
function big(a){ this.a=a; let s=0; for(let i=0;i<3;i++){ s+=i; } try{ if(a==='t') throw 1; }catch(e){ s=-1; } this.s=s; this.b=a; this.c=a; this.d=[a]; }
run('big',(a,b)=>{ const o=new big(a); return [o.s,o.d,Object.keys(o)]; },['t',1],[1,1]);
run('ctorexit',(a,b)=>{ class_(a); const o=new P(a*2,b); return o; },["9",1],[2**30,1]); function class_(){}
run('closure',(a,b)=>{ let n=a; const f=()=>n++; f(); f(); return n; },[1,1],["z",1]);
run('ctx',(a,b)=>{ let n=a; const f=(k)=>{ n=n+k; return n; }; const r=f(b); const w=a*3; return [r,n,w]; },["z",1],[2**30,1]);
run('args',function(a,b){ const o={a}; return id(o)===o; },[1,1]); function id(x){return x;}
run('box',(a,b)=>{ const o={d:b}; const k={d:o.d}; o.d+=1; k.d*=2; return [o.d,k.d]; },[1,"s"],[1,1]);
run('typeof',(a,b)=>{ const o={d:b}; return typeof o+(o?1:0)+(o==null)+(o===o)+("d" in o)+(o==a); },[1,"s"]);
function mk(){ const o={}; o.a=1; o.b='x'; return o; } run('grow2',(a,b)=>{ const o=mk(); o.c=a; return o; },["1",2]);
run('empty',(a,b)=>{ const l=[]; l.push(a); l.push(b); const e=[]; return [l,e,l.length]; },["1",2]);
run('cow',(a,b)=>{ const l=[1,2,3]; l[1]=a; const m=[1,2,3]; return [l,m]; },["1",2]);
run('dbl',(a,b)=>{ const l=[1.5,2.5]; l[1]=b; return l[0]+l[1]; },["1",2],[1,"p"]);
Array.prototype[1]=77; run('proto',(a,b)=>{ let s=''; for(const x of H) s+=x; return s; },[1,2]); delete Array.prototype[1];
const next=[][Symbol.iterator]().__proto__.next; let calls=0;
function it2(){ let s=0; for(const x of A) s+=x; return s; } for(let i=0;i<3000;i++) it2();
[][Symbol.iterator]().__proto__.next=function(){ calls++; return next.call(this); }; print(it2(),calls); [][Symbol.iterator]().__proto__.next=next; print(it2(),calls);
const vals=Array.prototype[Symbol.iterator]; Array.prototype[Symbol.iterator]=function(){ calls+=100; return vals.call(this); }; print(it2(),calls); Array.prototype[Symbol.iterator]=vals; print(it2(),calls);
