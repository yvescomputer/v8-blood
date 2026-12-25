var print0=globalThis.print||console.log;var print=(...a)=>print0(...a.map(String));
const a=[1,2,3,4],h=[1,,3];
print(Array.from(a,x=>x+1),Array.from(h,(x,i)=>x+':'+i),Array.from([1.5,2.5],x=>x*2),Array.from([],x=>x).length,Array.from(a,function(x){return this.k+x},{k:5}));
print(Array.from(a,(x,i)=>{if(i<6)a.push(x*10);return x}),a.length);
{const b=[1,2,3,4,5];print(Array.from(b,x=>{b.length=3;return x}))}
{const b=[1,2,3,4,5];print(Array.from(b,x=>{b[1]='q';b[2]=2.5;return x}))}
{const b=[1,2,3];print(Array.from(b,(x,i)=>{if(i==0)Object.defineProperty(b,1,{get(){return 'got'}});return x}))}
{const b=[1,2,3];print(Array.from(b,(x,i)=>{if(i==0)Object.freeze(b);return x}))}
{const b=[1,,3];print(Array.from(b,(x,i)=>{if(i==0)Object.prototype[1]='proto';return x}));delete Object.prototype[1]}
try{Array.from([1,2],x=>{throw new Error('e'+x)})}catch(e){print(e.message,e.stack.split('\n').slice(1,3).map(l=>l.trim().split(' (')[0]).join('<'))}
const P=Object.getPrototypeOf([][Symbol.iterator]());P.return=function(){print('closed',this===P);return {}};
try{Array.from([1,2],x=>{throw new Error('e'+x)})}catch(e){print(e.message)}delete P.return;
class M extends Array{}print(M.from([1,2],x=>x) instanceof M,Array.from(new M(1,2,3),x=>x+1),Array.from({length:3},(_, i)=>i*2),Array.from('abc',x=>x+x),Array.from(new Set([1,2]),x=>x+1));
try{Array.from([1],5)}catch(e){print(e.message)}try{Array.from(null,x=>x)}catch(e){print(e.message)}
const n=P.next;Array.from([1,2,3],x=>{P.next=function(){return {done:true}};return x});P.next=n;print(Array.from([7,8],x=>x));
// lookups
const o={a:1,get b(){return 2}};Object.defineProperty(o,'c',{value:3});const q=Object.create(o);q.d=4;
for(const k of ['a','b','c','d','e','toString'])print(k,Reflect.has(q,k),Reflect.get(q,k)&&typeof Reflect.get(q,k),Reflect.set(q,k,9),JSON.stringify(Object.getOwnPropertyDescriptor(q,k)),q.hasOwnProperty(k));
const D={};for(let i=0;i<300;i++)D['k'+i]=i;delete D.k5;D.k5=1;let t=0;for(let i=0;i<310;i++)t+=D['k'+i]|0;print(t,'k5' in D,'k305' in D,Object.keys(D).pop());
const ta=new Uint8Array(2);ta.foo=1;print(ta.foo,ta['1.5'],Reflect.set(ta,'-0',1),'-0' in ta,Object.create(ta)['7']);
class A{#x=1;static #y=2;get x(){return this.#x}static has(o){return #x in o}static y(){return A.#y}}print(new A().x,A.has(new A),A.has({}),A.y());
