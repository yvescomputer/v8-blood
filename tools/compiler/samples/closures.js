var print=globalThis.print||console.log;
function each(a,f){for(let i=0;i<a.length;i++)f(a[i],i,a)}
function sum(a){let s=0;each(a,x=>{s+=x});return s}
function count(a){let c=0,m=-1;each(a,(x,i)=>{if(x&1)c++;if(x>m)m=x+i});return c*1000+m}
function local(n){let s=0;for(let i=0;i<n;i++){const f=()=>i*2;s+=f();const g=function(y){return y+f()+this.k};s+=g.call({k:3},1)}return s}
function make(k){return x=>x+k}function use(){let s=0;for(let i=0;i<50;i++){const f=make(i);s+=f(1)}return s}
function thrower(a,k){let seen=0;try{each(a,x=>{seen+=x;if(x==k)throw new Error('at '+x)})}catch(e){return seen+e.message+e.stack.split('\n').slice(0,4).map(l=>l.trim().split(' ')[1]).join()}return seen}
function late(a,k){let s=0;const o={v:1};each(a,x=>{s+=o.v*x;if(x==k)o.v=.5;if(x==k+1)o.v='z'});return s}
function self(n){const f=function me(k){return k<=0?typeof me+(me===f):me(k-1)};return f(n)}
function leak(n){const r=[];for(let i=0;i<n;i++){let j=i;r.push(()=>j++);if(i==n-2)r[i]()}return r.map(f=>f()+f()).join()}
function names(){const f=()=>1,g=function(){},h=class{},o={m(){},get x(){return 1}};return [f.name,g.name,h.name,o.m.name,typeof f.prototype,typeof g.prototype,g.prototype.constructor===g,f.length,Object.getOwnPropertyNames(g).join()].join('|')}
function args(){let r=0;const f=function(a){r+=arguments.length+(a|0);a=5;return arguments[0]};return f(1,2)+f()+r+''}
function counter(){let c=0;return {inc:()=>++c,get:()=>c}}function cnt(n){let t=0;for(let i=0;i<n;i++){const k=counter();k.inc();k.inc();t+=k.get()}return t}
function deopt(a,z){let s=0;each(a,x=>{const y=x+z;s=s+y});return s}
function ctxloop(n){const fs=[];for(let i=0;i<n;i++){let q=i;const f=()=>q+=i;f();if(i%3==0)fs.push(f);each([1,2],x=>{q+=x})}return fs.map(f=>f()).join()}
function caller(){const f=function(){return f.caller&&f.caller.name};return f()}
function rec(n){return n?((g)=>g(n-1))(rec):0}
const A=Array.from({length:40},(_,i)=>i);let o;
for(let r=0;r<400;r++){o=[sum(A),count(A),local(20),use(),thrower(A,30),thrower([1,2],9),late(A,20),self(3),leak(6),names(),args(),cnt(9),deopt(A,1),ctxloop(8),caller(),rec(5)].join(' ');if(r%133==0)print(o)}
print(deopt(A,.5),deopt(A,'x').length,deopt([1,,3],1),sum([1.5,2]),sum(['a','b']),count([2**31,5]));
for(let r=0;r<300;r++)deopt(A,r&1?1:'q');print(deopt(A,2),deopt(A,'s').length);
