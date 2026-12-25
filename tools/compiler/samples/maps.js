var print=globalThis.print||console.log;
const big=[];for(let i=0;i<300;i++)big.push(i);
const objs=big.map(i=>({i})),oo=big.map(i=>{const o={};for(let k=0;k<30;k++)o['p'+k]=k;return o});
const keys=[...big,...big.map(i=>'k'+i),...big.map(i=>i+.5),...objs.slice(0,50),...oo.slice(0,50),null,undefined,true,false,NaN,0n,5n,12345678901234567890n,Symbol.iterator,'','5','05',-1,-2147483648,2147483648];
const m=new Map(keys.map((k,i)=>[k,i])),s=new Set(keys.filter((k,i)=>i%2)),e=new Map,es=new Set;
function get(m,k){return m.get(k)}function has(m,k){return m.has(k)}function hs(s,k){return s.has(k)?1:2}
function hn(k){return typeof k=='number'?[k,k*1.5/1.5][+(k>5)]:k}
let out='';function H(x){let h=7;for(const c of String(x))h=(h*31+c.charCodeAt(0))|0;return h}
for(let r=0;r<12;r++){let a=[];for(let i=0;i<keys.length;i++){let k=keys[i];if(typeof k=='string'&&k!=='')k=(k+'x').slice(0,-1);
 a.push(get(m,k),has(m,k),hs(s,k),get(e,k),has(e,k),hs(es,k),get(m,typeof k=='number'?k+1000:k),get(m,hn(k)))}
 a.push(get(m,-0),get(m,-NaN),get(m,{}),hs(s,objs[60]),hs(s,objs[1]),get(m,Symbol()),get(m,'k5'.concat('')),get(m,'k'.concat(r)),has(m,5.0),get(m,2**31),get(m,-(2**31)));
 out=H(a.join()); m.delete(keys[r*3]);s.delete(keys[r*3+1]);m.set('n'+r,r);if(r==6){e.set(1,2);es.add('q');m.set(1.5e300,1)}if(r==9){m.clear();for(let i=0;i<9;i++)m.set(i/2,i)}print(out,m.size,s.size)}
