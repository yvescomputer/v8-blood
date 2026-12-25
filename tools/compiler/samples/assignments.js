var print=globalThis.print||console.log;
function t(f){try{return JSON.stringify(f())}catch(e){return e.constructor.name+': '+e.message}}
const y=Symbol('y'),keys=o=>Reflect.ownKeys(o).map(String).join();
class S{set a(v){this.z='set'+v} get b(){return 7}}
function run(r){let l=[];
l.push(t(()=>Object.assign({},{a:r,b:2})),t(()=>Object.assign({a:1},{a:r+.5,c:'x'},{d:r})),t(()=>Object.assign(new S,{a:r,q:1})),t(()=>Object.assign(new S,{q:1,b:r})));
{const o=Object.assign({},{[y]:r,k:1,5:2});l.push(keys(o),o[y])}
{const o=Object.assign({},{[y]:r,k:1,z:3});l.push(keys(o),o[y])}
{let g=0;const s={a:1,get b(){g++;delete this.c;return g},c:3,d:4};l.push(t(()=>Object.assign({},s)),t(()=>({...s})),keys(s))}
{const s={a:1,b:2};Object.defineProperty(s,'h',{value:1,enumerable:false});l.push(keys(Object.assign({},s)),keys({...s}))}
{const f=Object.freeze({a:1});l.push(t(()=>Object.assign(f,{a:2})),t(()=>Object.assign(f,{b:2})),t(()=>Object.assign(f,{})));const p=Object.preventExtensions({a:1});l.push(t(()=>Object.assign(p,{a:3})),t(()=>Object.assign(p,{b:3})))}
{const p={set v(x){throw new Error('no'+x)}};const o=Object.create(p);l.push(t(()=>Object.assign(o,{w:1,v:r})),keys(o))}
{const p={};Object.defineProperty(p,'ro',{value:1,writable:false});l.push(t(()=>Object.assign(Object.create(p),{ro:2})))}
{const o={x:1.5};const c=Object.assign({},o);c.x+=1;l.push(o.x,c.x);const e={...o,x:2};e.x+=.25;l.push(o.x,e.x)}
{const {a,...rest}={a:1,b:r,c:{},[y]:2};l.push(t(()=>rest),keys(rest))}
{const o=Object.assign([1,2],{length:1,n:r});l.push(t(()=>o),o.n,o.length)}
{const o={};for(let i=0;i<30;i++)o['p'+i]=i;const c=Object.assign({q:1},o);l.push(keys(c),t(()=>c))}
{const o=Object.assign({},'ab',null,undefined,5,[7,,8]);l.push(t(()=>o))}
{const o=Object.assign({},{__proto__:{inh:1},own:1});l.push(keys(o),o.inh)}
{const o=Object.assign({},{['__proto__']:{u:1},m:1});l.push(keys(o),o.u)}
{const o={a:1};l.push(t(()=>Object.assign(o,o)),t(()=>Object.assign(o,{a:undefined,b:null,c:()=>1})))}
{class E extends Error{};const o=Object.assign(new E('m'),{code:r});l.push(keys(o),o.code)}
{const o=Object.assign(function(){}, {name2:1});l.push(o.name2);l.push(t(()=>Object.assign(()=>1,{name:'x'})))}
return l.join(';')}
let last;for(let r=0;r<300;r++){last=run(r);if(r%50==0)print(last)}
Object.defineProperty(Object.prototype,'late',{set(v){this.got=v},configurable:true});
for(let r=0;r<60;r++){last=run(r)+t(()=>Object.assign({},{late:r,o:1}))+keys(Object.assign({},{late:r,o:1}))+keys({...{late:r}})}print(last);
