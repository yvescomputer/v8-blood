var print=globalThis.print||console.log;
let out=[];
function q1(n,kind){const q=[];for(let i=0;i<n;i++)q.push(kind==0?i:kind==1?i+.5:{v:i});let s=0;let k=0;while(q.length>20){const x=q.shift();s+=typeof x=='object'?x.v:x;if(k++%3==0)q.push(kind==0?k:kind==1?k+.25:{v:k});}return s+':'+q.length+':'+JSON.stringify(q[3])}
for(let r=0;r<6;r++)for(const k of[0,1,2])out.push(q1(150+r*700,k));
{const q=Array.from({length:300},(_,i)=>i);let seen=[];for(const x of q){seen.push(x);if(x%2)q.shift()}out.push(seen.length,seen.join().length,q.length)}
{const q=Array.from({length:300},(_,i)=>i);let s=0;q.forEach((x,i)=>{s+=x*i;if(i%3==0)q.shift()});out.push(s,q.length)}
{const q=Array.from({length:300},(_,i)=>({i}));const m=q.map((x,i)=>{q.shift();return x.i});out.push(m.length,m.filter(x=>x!==undefined).length,q.length)}
{const q=Array.from({length:300},(_,i)=>i);q[400]=1;out.push(q.shift(),q.shift(),q.length,q[398],q[300])}
{const q=Array.from({length:200},(_,i)=>i);for(let i=0;i<50;i++){q.shift();q.unshift(-i)}out.push(q.join())}
{const q=Array.from({length:500},(_,i)=>i);for(let i=0;i<300;i++){q.push(q.shift())}out.push(q.join())}
{const q=Array.from({length:50000},(_,i)=>i);for(let i=0;i<300;i++){q.push(q.shift())}out.push(q[0],q.length,q[49999])}
{let keep=[];const q=[];for(let i=0;i<3000;i++){q.push({a:[i]});if(i>200)keep.push(q.shift());if(i%100==0)keep=[]}out.push(q.length,q[0].a[0],q.at(-1).a[0],keep.length)}
{const q=Array.from({length:300},(_,i)=>i);q.sort((a,b)=>{if(q.length>200)q.shift();return b-a});out.push(q.length,q[0])}
print(out.join('\n'));
