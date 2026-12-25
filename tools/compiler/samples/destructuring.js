var print=globalThis.print||console.log;
function g(i,k){const [x,y]=[i,k];return x+y}
function sw(a,i,j){[a[i],a[j]]=[a[j],a[i]];return a}
function rest(i){const [a,...r]=[i,i+1,i+2];return a+r.length*r[1]}
function miss(i){const [a,b=7,c]=[i];return a+b+(c===undefined?1:0)}
function hole(i){const [a,,b]=[i,5,i*2];return a+b}
function push(i){const q=[i];q.push(i+1);q.push('z');q[3]=4;const p=q.pop();return q.length*10+p+q.join('')}
function len(i){const q=[1,2,3];let s=0;for(let k=0;k<q.length;k++)s+=q[k]*i;q.length=1;return s+q.length+(q[1]===undefined)}
function alias(i,o){const q=[1,2];o.q=q;o.f();return q.length}
function two(i){const a=[1],b=i?a:[5];b.push(9);return a.length*10+b.length}
function dbl(i){const [x,y]=[i+.5,i*.25];return x*y}
function obj(i){const {p,q}={p:i,q:[i,i+1]};const [u,v]=q;return p+u*v}
function lop(n){let a=0,b=1;for(let i=0;i<n;i++)[a,b]=[b,(a+b)%1000];return a}
function blk(n){const f=[];for(let i=0;i<n;i++){let j=i*2;{let k=j+1;f.push(()=>i+j++ +k)}}return f.map(x=>x()+x()).join()}
function clo(n){let s=0;for(let i=0;i<n;i++){const f=()=>i;s+=f()}return s}
function sw2(n,x){let s=0;for(let i=0;i<n;i++){switch(x){case 1:let q=i;s+=(()=>q)();break;default:s+=1}}return s}
function tdz(i){try{const f=()=>v;if(i&1)f();let v=3;return f()}catch(e){return e.name+e.message}}
const O={f(){this.q.push(3)}};let o;
for(let r=0;r<500;r++){o=[g(r&3,4),g('a',r&3),sw([1,2,3],0,2).join(''),rest(r&7),miss(r&7),hole(r&7),push(r&7),len(r&7),alias(1,O),two(r&1),dbl(r&7),obj(r&7),lop(30),blk(4),clo(9),sw2(5,r&1),tdz(r)].join(' ');if(r%83==0)print(o)}
print(g(1.5,2),g({},1),rest(.5),miss('q'),dbl('3'),sw([1.5,,3],0,1).join());
Array.prototype[1]='P';print(miss(1),(()=>{const [a,b]=[1,,];return b})());delete Array.prototype[1];
