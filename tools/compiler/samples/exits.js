var print=globalThis.print||console.log;
function each(a,f){for(let i=0;i<a.length;i++)f(a[i],i,a,'x')}
function s1(x){return s1.arguments.length*100+(s1.arguments[1]|0)+(s1.arguments[3]=='x'?1000:0)}
function t(a){let r=0;for(let i=0;i<a.length;i++)r+=s1(a[i],i,a,'x');return r}
function s2(x){return s2.arguments[1].k+s2.arguments[0]}function t2(n){let r=0;for(let i=0;i<n;i++)r+=s2(i,{k:i});return r}
function s3(x){if(x>90)x=x+.5;if(x==91.5)return x+'|'+s3.arguments.length+s3.arguments[1]+s3.arguments[2].q;return x+1|0}
function t3(a){let r='';for(const x of a)r=s3(x,x*2,{q:x},3);return r}
function s4(x){const g=arguments;return g.length+g[2]}function t4(){return s4(1,2,3)+s4(4,5,6,7)}
function m(a){return a.map(function(x){return x+1})}
function ma(a){return a.map(function me(x){return me.arguments.length+me.arguments[1]})}
const o={k(x){return x},g:x=>x};function t5(){return o.k(1,2)+o.g(3,4)}
let q;for(let r=0;r<600;r++){q=[t([1,2,3]),t2(5),t3([1,2]),t4(),m([1,2,3]),ma([5,6,7]),t5()].join(' ');if(r%199==0)print(q)}
print([t3([1,91]),t3([91,91]),m([1.5,"a"]),ma([1.5,2,"q"])].join("; "));for(let r=0;r<300;r++)q=t3([91,1,91]);print(q);
