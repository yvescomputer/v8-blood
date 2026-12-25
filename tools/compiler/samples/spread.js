var print=globalThis.print||console.log;
function sum(...r){let s=0;for(const x of r)s+=x;return s+r.length*.5}
function two(a,b){return this===undefined?'u':typeof this+a+b}
function strict(a,b,c){'use strict';return [this,a,b,c,arguments.length].join()}
class A{constructor(...r){this.r=r;this.t=new.target.name}static make(...r){return new this(...r)}}class B extends A{constructor(...r){super(0,...r)}}
const wrap=f=>(...a)=>f(...a);const ws=wrap(strict),wm=wrap(Math.max);
function* g(n){for(let i=0;i<n;i++)yield i}
function run(i){const arr=[1,2,i],o={m:strict,toString(){return 'o'}};const holey=[1,,i];
 return [sum(...arr),sum(...[]),sum(...[1.5,2.5]),sum(i,...arr,...arr),two(...arr),o.m(...arr),strict(...holey),strict(...'añb'),strict(...new Set(arr)),strict(...g(4)),ws(...arr),wm(...arr),
 new A(...arr).r.length,B.make(...arr).r.join()+B.make(...arr).t,Math.min(i,...arr),String.fromCharCode(...[65,66+i%5]),[].concat(...[[1],[i]]).join(),(()=>{try{return sum(...null)}catch(e){return e.message}})(),(()=>{try{return sum(...i)}catch(e){return e.message}})(),(()=>{try{return new A(...{})}catch(e){return e.message}})(),(()=>{try{return i(...arr)}catch(e){return e.message}})()].join('|')}
let last;for(let i=0;i<3000;i++){last=run(i);if(i%700==0)print(last)}
const big=Array.from({length:50000},(_,i)=>i);for(let i=0;i<5;i++)print(Math.max(...big),sum(...big));
try{print(sum(...Array(5e6).fill(1)))}catch(e){print(e.name)}
const oldIt=Array.prototype[Symbol.iterator];Array.prototype[Symbol.iterator]=function*(){yield 9;yield* {[Symbol.iterator]:()=>oldIt.call(this)}};print(run(5));Array.prototype[Symbol.iterator]=oldIt;print(run(6));
// strings
function st(i){const s='hello world, thís is a text '+i,t=s+'漢';const r=[];for(const x of [s,t,'','a'])for(const a of [0,1,-3,i%40,50,-50,2**31-1])r.push(x.slice(a),x.slice(a,-2),x.substring(a,3),x.substring(a),x.indexOf('t',a),x.includes('s i',a),x.startsWith('w',a),x.indexOf(''),x.indexOf('漢'),x.indexOf('text '+i%7),x.slice(a,undefined),x.slice(NaN,a),x.substring(a,1e10),x.indexOf('í',-1));return r.join()}
let q=0;for(let i=0;i<1500;i++){const v=st(i);for(let k=0;k<v.length;k+=7)q=(q*31+v.charCodeAt(k))|0}print(q);
print(('a'.repeat(5000)+'b').indexOf('a'.repeat(300)+'b'),'abababababababababac'.indexOf('abac'),('x'.repeat(77)+'yz').indexOf('yz'),('x'.repeat(77)+'yz').indexOf('zz'));
try{'a'.includes(/a/)}catch(e){print(e.message)}function inc(a,b){return a.includes(b)}for(let i=0;i<500;i++)inc('abc','b');try{inc('a',/a/)}catch(e){print(e.message)}print(inc('a1',1),inc([1,2],2));
