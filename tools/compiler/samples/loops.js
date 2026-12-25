// loops in loops that get hot at different depths; exact divisions
var print=globalThis.print||console.log;
function a(n,m,k){let s=0;for(let i=0;i<n;i++){for(let j=0;j<m;j++){for(let l=0;l<k;l++)s=(s*3+i*j+l)|0;s^=j}s+=i}return s}
print(a(3,3,3),a(200,3,2),a(2,3000,2),a(2,2,30000),a(50,50,50),a(1,1,200000));
function b(n){let r=[],t=0;outer:for(let i=0;i<n;i++){let j=0;while(true){j++;if(j>i%50)continue outer;if(j==37)break;t+=j;try{if(t%1009==0)throw t}catch(e){r.push(e)}finally{t++}}do{t+=2}while(t&7)}return [t,r.length,r[r.length-1]].join()}
print(b(10),b(5000),b(5000));
const D=[1,2,4,8,64,128,256,3,-2];const F=D.map(d=>new Function('x','return x/'+(d<0?'('+d+')':d)));
for(let r=0;r<300;r++)for(const f of F)f(256*3*(r-150));
print(F.map(f=>[768,-768,0,1,-1,-0,3,2147483647,-2147483648,.5].map(x=>{const v=f(x);return Object.is(v,-0)?'-0':v}).join()).join('|'));
function once(){let s=0;for(let i=0;i<300;i++){for(let j=0;j<i;j++)s+=j%7;if(i==250)s+=.5;if(i==280)s+='x'}return s}print(once().slice(0,60),once()===once());
function* g(n){for(let i=0;i<n;i++)for(let j=0;j<3;j++)yield i*j}let gs=0;for(const x of g(20000))gs+=x;print(gs);
function deep(d){if(d==0)return 1;let s=0;for(let i=0;i<3;i++)for(let j=0;j<2;j++)s+=deep(d-1);return s}print(deep(6));
