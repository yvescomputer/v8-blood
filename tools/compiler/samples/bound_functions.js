var print=globalThis.print||console.log;
function t(f){try{return f()}catch(e){return e.constructor.name+': '+e.message}}
function add(a,b,c){return (this&&this.k||'n')+'|'+a+'|'+b+'|'+c+'|'+arguments.length}
function loc(n){const f=function(x,y){return this.a+x+(y||0)}.bind({a:n});let s=0;for(let i=0;i<5;i++)s+=f(i)+f(i,1);return s}
function loc2(n){const f=add.bind({k:'K'},n,2);return f(3)+f()+f(4,5)+f.call({k:'z'},9)+f.apply(null,[7])}
function mta(n){const f=add.bind({k:1},n);return f.name+f.length+(typeof f)+Object.getOwnPropertyNames(f).join()+('prototype' in f)}
function esc(n){const f=add.bind({k:'e'},n);return f}
function nw(n){class A{constructor(a,b){this.a=a;this.b=b}}const B=A.bind(null,n);const o=new B(2);return o.a+o.b+(o instanceof A)+(o instanceof B)+t(()=>B(1))}
function arrow(n){const f=((x)=>x+n).bind({k:5});return f(2)}
function dbl(n){const f=add.bind({k:'a'},1).bind({k:'b'},n);return f(3)+f.name+f.length}
function cond(n){const f=n%2?add.bind({k:'o'}):add.bind({k:'e'},0);return f(n)}
function deo(n,x){const f=function(a){return this.v+a}.bind({v:n});let s=0;for(let i=0;i<4;i++)s+=f(i==3?x:i);return s}
function nam(n){function g(a,b){}Object.defineProperty(g,'name',{value:'N'+n});const f=g.bind(null,1);return f.name+f.length}
function gen(n){const f=function*(a){yield a;yield this.q}.bind({q:n},1);return [...f()].join()}
function meth(n){const o={v:n,m(x){return this.v*x}};const m=o.m.bind(o);o.v=3;return m(2)+t(()=>new m)}
function cst(n){const o={a:{b:1},f:1.5,s:'x'};let s=0;for(let i=0;i<9;i++)s+=(o?.a?.b??0)+(o.f>1?o.f:0)+(o.s==='x'?1:0)+(o.a?2:3)-(o.a.b-1);return s+n}
function H(x){let h=7;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return h}
let o;for(let r=0;r<400;r++){o=[loc(r),loc2(r),mta(r),esc(r)(1,2),nw(r),arrow(r),dbl(r),cond(r),deo(r,r>390?'s':1),nam(r),gen(r),meth(r),cst(r)].join(';');if(r%80==79)print(H(o))}
print(o);print(t(()=>Function.prototype.bind.call(5)));
