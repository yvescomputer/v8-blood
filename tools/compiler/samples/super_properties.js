var print=globalThis.print||console.log;
function t(f){try{return JSON.stringify(f())}catch(e){return e.constructor.name+': '+e.message}}
const sp=(o,i)=>({...o,b:i}),two=(a,b)=>({...a,...b}),only=o=>({...o}),nul=o=>({__proto__:null,...o});
const ar=(q,i)=>[...q,i],ar0=q=>[...q],ar2=(q,r)=>[...q,...r],ar3=(q,r)=>[0,...q,...r,9];
const inl=(q)=>{let s=0;for(let i=0;i<3;i++){const o=sp(q,i);s+=o.a+o.b;const l=ar([i,i+1],q.a);s+=l[2]+l.length}return s};
class It{*[Symbol.iterator](){yield 1;yield 2}}
let last;
function run(r){const l=[];
const o={a:r,b:2,c:'x'},d={a:r+.5,b:1.5},e={a:{},b:[]},h={a:1};h[3]=5;
l.push(t(()=>sp(o,3)),t(()=>only(d)),t(()=>{const c=only(d);c.a+=1;c.b=7;return[c,d]}),t(()=>only(e)),t(()=>{const c=only(o);c.a='s';return [c,o]}));
if(r%7==3)l.push(t(()=>only(h)),t(()=>sp(null,1)),t(()=>only(undefined)),t(()=>only('ab')),t(()=>only([1,2])));
l.push(t(()=>two(o,d)),t(()=>Object.getPrototypeOf(nul(o))),inl({a:r}));
l.push(t(()=>ar([1,2],r)),t(()=>ar([],r)),t(()=>ar([1.5,2.5],r)),t(()=>ar([1.5],'s')),t(()=>ar(['a',,'b'],r)),t(()=>ar0([1,2,3])),t(()=>ar2([1],[2,'x'])),t(()=>ar3('ab',new Set([1,2]))),t(()=>ar(new It,r)));
const base=[1,2,3];const c=ar(base,4);c[0]=9;l.push(base.join(),c.join());c.push(1,2,3,4,5,6);l.push(c.length,c.join());
const big={};for(let i=0;i<20;i++)big['k'+i]=i;l.push(t(()=>sp(big,1)));
if(r>250)l.push(t(()=>ar(5,1)),t(()=>ar(null,1)),t(()=>ar0({})),t(()=>ar({[Symbol.iterator](){return 1}},2)));
return l.join(';')}
for(let r=0;r<330;r++){last=run(r);if(r%47==0)print(last)}
Array.prototype[Symbol.iterator]=function*(){yield 'z'};print(run(400));
