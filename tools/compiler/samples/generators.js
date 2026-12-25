var print=globalThis.print||console.log;
function H(x){let h=7;x=String(x);for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return h}
function* g1(n){for(let i=0;i<n;i++)yield i;return 7}
function* g2(a,b=3){let s=a;for(let i=0;i<b;i++){for(let j=0;j<=i;j++){if((i+j)&1)s+=yield s*j;else s+=.5}yield 'o'+s}return s}
function* g3(o){try{for(const x of o){const r=yield x;if(r==='thr')throw new Error('in'+x)}}catch(e){yield e.message}finally{yield 'fin'}}
function* g4(){const x=yield* g1(3);yield x;const y=yield* [1,2];yield y;return arguments.length}
function* g5(n){let fs=[];for(let i=0;i<n;i++){let k=i*2;fs.push(()=>k++);yield fs[i]()}yield fs.map(f=>f()).join()}
function* g6(){let a=1.5,b='x',c={v:1},d=2n;while(true){const cmd=yield [a,b,c.v,d];if(!cmd)return;a+=cmd;b+=cmd;c.v+=cmd;d+=1n}}
function* fib(){let a=0,b=1;for(;;){yield a;[a,b]=[b,a+b]}}
function* cond(n){let t=0;for(let i=0;i<n;i++){t+=i;if(i%3==0)yield t;else t^=5;if(i%7==5)continue;t++;if(t>4000)break}return t}
function* deep(n){for(let i=0;i<n;i++){for(let j=0;j<2;j++){for(let k=0;k<2;k++)yield i*100+j*10+k;if(j)yield 'j'+i}if(i%2)yield 'i'+i}}
function* dow(n){do{yield n}while(--n>0);var z=yield;return z}
function* sw(x){switch(x){case 0:yield 'a';case 1:yield 'b';break;default:lab:for(;;){for(;;){yield 'c';if(x-->3)continue lab;break lab}}}yield 'e'}
function* noloop(a,b,c){const x=yield a;const y=yield x+b;return [x,y,c]}
class T{constructor(){this.v=[1,2,3]}*[Symbol.iterator](){for(let i=0;i<this.v.length;i++)yield this.v[i]*this.m()}m(){return 2}}
function* pa(a,b){a=a+1;yield a;b=a*2;yield b;a=yield b;return a+b}
const all=it=>{let s='';for(const x of it)s+=String(x)+',';return s};
const drive=(it,...v)=>{let s='',i=0,r;do{r=it.next(v[i++%v.length]);s+=(r.done?'!':'')+String(r.value)+','}while(!r.done&&i<60);return s};
const T1=f=>{try{return f()}catch(e){return e.constructor.name+':'+e.message}};
let o;
for(let r=0;r<120;r++){
 o=[all(g1(5)),drive(g1(3)),drive(g2(r,4),1,2,3),drive(g2(r&3),.5),drive(g3([1,2,3]),0,0,'thr'),drive(g3('ab')),drive(g3([r]),'thr'),all(g4()),drive(g4()),all(g5(4)),drive(g6(),1,2,3,.5,0),
 (()=>{let s='';for(const x of fib()){if(x>500)break;s+=x+' '}return s})(),drive(cond(30)),all(cond(200)).length,all(deep(3)),drive(dow(3),4),all(sw(0)),all(sw(1)),all(sw(6)),drive(noloop(1,2,3),'p','q'),all(new T),drive(pa(r,1),9),
 T1(()=>{const g=g3([1,2]);g.next();return String(g.return(5).value)+g.next().value+g.next().done}),
 T1(()=>{const g=g3([1,2]);g.next();return g.throw(new Error('out')).value+g.next().value}),T1(()=>{const g=g1(2);g.next();g.throw(new TypeError('T'))}),
 T1(()=>{const g=g1(1);g.next();g.next();return JSON.stringify(g.next())+JSON.stringify(g.return(3))}),
 T1(()=>{let g;function* self(){yield g.next()}g=self();g.next()}),
 [...g1(4),...fibn(6)].join(),Math.max(...g1(6)),Array.from(g1(3),x=>x*2).join(),(([a,,b]=g1(9))=>a+b)()].join('\n');
 if(r%20==19)print(H(o))}
function* fibn(n){let a=0,b=1;while(n-->0){yield a;[a,b]=[b,a+b]}}
print(o);
// long enough for on-stack replacement
function* work(n){let s=0;for(let r=0;r<n;r++){for(let i=0;i<3000;i++)s=(s*3+i)|0;yield s}}print(H(all(work(30))));
let q=0;function lp(){for(const x of g1(20000))q+=x;return q}print(lp(),lp());
// async
const log=[];const P=x=>new Promise(r=>r(x));
async function a1(n){let s=0;for(let i=0;i<n;i++){s+=await i;s+=await P(i)}return s}
async function a2(x){try{await P(1);if(x&1)throw new Error('e'+x);await null;return x}catch(e){await 0;return e.message}finally{log.push('f'+x)}}
async function* ag(n){for(let i=0;i<n;i++){await 0;yield i;yield P(i*2)}}
async function a3(){let s='';for await(const x of ag(4))s+=x;for await(const x of [P(1),2])s+=x;return s}
const a4=async(a,...b)=>{let t=0;for(const x of b)t+=await a(x);return t+b.length+this_?.x};let this_={x:1};
async function a5(){await a6(3);}async function a6(n){if(n)return a6(n-1);throw new RangeError('deep')}
(async()=>{let h=0;for(let r=0;r<150;r++){const R=[await a1(r%9),await a2(r),await a2(r+1),await a3(),await a4(async x=>x*2,1,2,r),await a5().catch(e=>e.message)];h=(h*31+H(R.join()))|0;if(r%30==29)print(h,R.join('|'))}
 print(H(log.join()),(await Promise.all([1,2,3].map(a1))).join())})();
