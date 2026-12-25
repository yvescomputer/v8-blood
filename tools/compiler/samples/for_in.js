var print=globalThis.print||console.log;
function sum(o){let s=0;for(const k in o)s+=o[k];return s}
function cat(o){let s='';for(const k in o){s+=k+':'+o[k]+','}return s}
function mod(o,f){let s='';for(const k in o){f(o,k);s+=k+'='+o[k]+';'}return s}
function keys(o){const r=[];for(var k in o)r.push(k);return r.join()}
function other(o,p){let s='';for(const k in o)s+=p[k]+'|';return s}
function nest(o){let s='';for(const a in o)for(const b in o)if(a<b)s+=a+b+o[a]+o[b];return s}
function brk(o){let n=0;for(const k in o){if(k=='c')continue;if(k=='e')break;n+=o[k]}return n}
function own(o){let s='';for(const k in o)if(Object.prototype.hasOwnProperty.call(o,k))s+=k+o[k];return s}
function inl(o){return keys(o)+sum(o)}
class P{constructor(x){this.a=x;this.b=x+.5;this.c='s'+x}}class Q extends P{constructor(x){super(x);this.d=x*1e10;this.e={x}}}
const big={};for(let i=0;i<40;i++)big['p'+i]=i%3?i:i+.25;
const proto=Object.create({q:1,a:5},{z:{value:3,enumerable:true},h:{value:4}});proto.a=1;
const acc={get x(){return this.y+1},y:2,z:1.5};
const L=[{},{a:1},{a:1,b:2.5},{a:1.5,b:2,c:3},{a:'x',b:null,c:undefined,d:{}},[1,2,3],[1.5,,3],'str',5,null,undefined,true,new P(1),new Q(2),big,proto,acc,new Map,Object.assign([1],{k:2}),new Proxy({m:1,n:2},{}),{5:1,3:2,b:3},Object.freeze({a:1,b:2.5}),new Uint8Array(3),new String('ab'),{a:1,b:2,c:3,d:4,e:5,f:6}];
function run(f,...a){try{return f(...a)}catch(e){return e.constructor.name+e.message.slice(0,20)}}
let out='';
for(let r=0;r<40;r++){out='';for(const o of L){if(r<25&&(typeof o!='object'||!o||Array.isArray(o)))continue;for(const f of [sum,cat,keys,nest,brk,own,inl])out+=String(run(f,o))+'\n';out+=other(L[r%4],o||{})}
 const fresh=()=>({a:1,b:2,c:3.5,d:r});
 out+=mod(fresh(),(o,k)=>{if(k=='b')delete o.c})+mod(fresh(),(o,k)=>{o['n'+k]=1})+mod(fresh(),(o,k)=>{o.d=k})+mod(fresh(),(o,k)=>{o.c=2.5;o.a='z'})+mod(fresh(),()=>{})+mod(fresh(),(o,k)=>{if(r==33)Object.defineProperty(o,'d',{get(){return 'G'},enumerable:true})})+mod(fresh(),(o,k)=>{if(r==35)Object.defineProperty(o,'d',{enumerable:false})});
 if(r%13==12)print(out.length,[...out].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7))}
print(out);
