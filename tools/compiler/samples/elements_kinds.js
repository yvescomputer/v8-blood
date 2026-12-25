var print=globalThis.print||console.log;
// Arrays that change their kind while they get longer, at sites that have seen all kinds
function fill(a,n,f){for(let i=0;i<n;i++)a[i]=f(i);return a}
const F=[i=>i,i=>i*.5,i=>'s'+i,i=>i%5==4?i+.25:i,i=>i%7==6?null:i*.5,i=>i==3?-0:0,i=>i%2?undefined:i,i=>NaN];
let h=0;const show=a=>a.map(x=>Object.is(x,-0)?'-0':String(x)).join();
for(let r=0;r<400;r++)for(const f of F){const a=fill([],9,f),b=fill([1.5],7,f),c=fill([,1],6,f),d=fill(new Array(5),8,f);const s=show(a)+'|'+show(b)+'|'+show(c)+'|'+show(d);for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;if(r==399)print(s)}
print(h);
const hits=[];
class A extends Array{};Object.defineProperty(A.prototype,12,{set(v){hits.push(v)},get(){return 'g'},configurable:true});
for(let r=0;r<3;r++){const a=new A();fill(a,15,i=>i);print(a.length,show(Array.from(a)))}
print(hits.join());
const fz=Object.freeze([1,2]);try{(function(){'use strict';fill(fz,3,i=>i)})()}catch(e){print('err')}print(show(fz));
const ne=Object.preventExtensions([1,2]);fill(ne,4,i=>i+.5);print(show(ne),ne.length);
const ro=[1,2];Object.defineProperty(ro,'length',{writable:false});fill(ro,4,i=>i+.5);print(show(ro),ro.length);
function lit(x){return [x,x+1,[x],...[x,x]]}for(let r=0;r<300;r++){h=(h*7+show(lit(r).flat())+'' .length)|0;show(lit(r/2));show(lit('q'))}print(show(lit(1.5)),show(lit('a')));
Object.defineProperty(Array.prototype,20,{set(v){hits.push('p'+v)},configurable:true});const p=fill([],23,i=>i);delete Array.prototype[20];print(p.length,20 in p,hits.join());
