// short loop headers, values forwarded through stores, elements that become writable or change inside loops
var print=globalThis.print||console.log;
function w(a,n){let i=0,s=0;while(i<a.length){s+=a[i];a[i]=i&15;s+=a[i]*2;i++}for(let k=n;k--;)s^=k;for(let x=0.5;x<n;x*=1.5)s+=x;return s}
function cow(n){let s=0;for(let r=0;r<n;r++){const a=[1,2,3,4];for(let i=0;i<4;i++){a[i]=a[i]+r;if(i==2&&r%7==0)a.push(r)}s+=a.length*a[1]+a[a.length-1]}return s}
function cow2(o,n){let s=0;for(let i=0;i<n;i++){o.a[i%3]=i;s+=o.a[(i+1)%3];if(i%50==0){o.a=[7,8,9];}}return s}
function alias(a,b,n){for(let i=0;i<n;i++){a[i&3]=i;b[i&3]+=a[i&3];if(i==n-3)b.length=2;if(i==n-2)a.push(1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18)}return a.join()+'|'+b.join()}
function neg(o,n){let c=0;for(let i=0;i<n;i++){o.x=i*-0;c+=Object.is(o.x,-0)?1:0;o.x=i;c+=o.x/2;o.y=o.x+.5;c+=o.y|0}return c}
function truth(l){let c='';for(const v of l)c+=v?1:0;return c}
function chain(n){let l=null;for(let i=0;i<n;i++)l={n:l,v:i};let s=0;while(l){s+=l.v;l=l.n}return s}
function doc(n){let i=0,s='';do{if(i%3)continue;s+=i}while(++i<n);return s}
const lit=()=>[1,2,3,4];
for(let r=0;r<40;r++){
 var o=[w([1,2,3.5,4,5],50),w([1,2,3],9),cow(60),cow2({a:[1,2,3]},200),alias(lit(),lit(),20+r%2),neg({x:1,y:.5},40),chain(30),doc(10),
  truth([0,1,-0,NaN,'','a',null,undefined,{},[],0n,3n,Symbol.iterator,.5,true,false,()=>1])].join(' ');
 var z=lit();alias(z,z,30);o+=z.join();if(r%13==0)print(o)}
print(w(Array.from({length:3000},(_,i)=>i),70000));
