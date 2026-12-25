var print=globalThis.print||console.log;
const S=x=>typeof x=='number'&&x!==x?'NaN':typeof x=='string'?JSON.stringify(x):Array.isArray(x)?'['+Array.from(x,(v,i)=>i in x?S(v):'-').join()+']':typeof x=='object'&&x?JSON.stringify(x):String(x);
const F={
 fe(a){let s=0,k=0;a.forEach((x,i)=>{s+=x;k+=i});return [s,k]},
 mp(a){return a.map(x=>x*2)},mi(a){return a.map((x,i)=>i)},mh(a){return a.map(x=>x+.5)},ms(a){return a.map(x=>'v'+x)},mo(a){return a.map(x=>({x}))},mm(a){return a.map((x,i)=>i%5==4?'s':i%7==6?1.5:i)},mu(a){return a.map(x=>{})},
 fl(a){return a.filter(x=>x&1)},fa(a){return a.filter(()=>true)},fn(a){return a.filter((x,i,q)=>q[i]!==x)},
 so(a){return a.some(x=>x>7)},ev(a){return a.every(x=>x<7)},fi(a){return [a.find(x=>x>3),a.find(x=>x===undefined),a.find(x=>x===1e9)]},fx(a){return [a.findIndex(x=>x>3),a.findIndex(x=>x===undefined),a.findIndex(x=>x==='zz')]},
 re(a){return a.length?a.reduce((p,x)=>p+x):0},rf(a){return a.reduce((p,x,i)=>p+x*i,0)},rs(a){return a.reduce((p,x)=>p+x,'')},ro(a){return a.reduce((p,x)=>{p[x]=(p[x]|0)+1;return p},{})},
 th(a){const o={k:3};let s=0;a.forEach(function(x){s+=this.k*x},o);a.forEach(function(x){'use strict';if(this!==undefined)s=-1});return s},
 gr(a){const b=a.slice();let n=0;b.forEach((x,i)=>{n++;if(i<3)b.push(x)});return [n,b.length]},
 sh(a){const b=a.slice();let n=0;b.forEach((x,i)=>{n++;if(i==2)b.length=4});return [n,b.length]},
 mt(a){const b=a.slice();return b.map((x,i)=>{if(i==1)b[3]='q';if(i==4)delete b[5];return x})},
 ne(a){return a.map(x=>a.filter(y=>y<x).length)},na(a){return a.reduce((s,x)=>s+a.reduce((t,y)=>t+y*x,0),0)},
 ex(a){let s=0;try{a.forEach(x=>{s+=x;if(x===5)throw new Error('five')})}catch(e){return [s,e.message]}return s},
 br(a){for(let r=0;r<3;r++){const y=a.map(x=>x+r);if(y[1]==3)return y}return 0},
 nf(a){try{return a.map(5)}catch(e){return e.message}},n0(a){try{return [].concat(a).slice(0,0).reduce((p,x)=>p)}catch(e){return e.message}},
 un(a,f){return a.map(f||(x=>x))},sl(a){return a.map(x=>x).filter(x=>x).map(String).join('')},
 cl(a){const fs=a.map(x=>()=>x);return fs.map(f=>f())},aw(a){return a.map(function(){return arguments.length+(arguments[1]|0)})},
 ge(a){return a.map((x)=>x>5?[x,x]:x)},
};
const I=[[1,2,3,4,5,6,7,8,9],[],[1],[1.5,2.5,-0,3],['a','b','c','d','e','f'],[1,,3,4,,6],[1.5,,3.5],[{},null,undefined,5,'x',true],Array.from({length:30},(_,i)=>i),[undefined,undefined]];
const R=[];
for(const k in F){for(let r=0;r<14;r++){const o=I.map(a=>{try{return S(F[k](a))}catch(e){return e.message}}).join(' ');if(r==0||r==13)R.push(k+' '+o)}}
print(R.join('\n'));
// one kind at a time, hot, then another
for(const k in F){const f=new Function('F','return '+F[k].toString().replace(/^\w+/,'function '))();const o=[];for(const a of [I[0],I[8],I[3],I[4],I[5],I[7],I[0]]){let v;for(let r=0;r<60;r++)try{v=S(f(a))}catch(e){v=e.message}o.push(v)}print('h '+k+' '+o.join(' '))}
function tr(a){return a.map(function cb(x){if(x==3)throw new Error('t');return x})}
function trd(a){let e0;a.forEach(function in1(x){if(x==2){e0=[x].map(function in2(y){return new Error('u').stack})[0]}});return e0}
for(let r=0;r<200;r++){let s;try{tr([1,2,3])}catch(e){s=e.stack}const t=trd([1,2,3]);if(r%66==0)print([s,t].map(q=>q.split('\n').slice(0,4).join('\n')).join('\n').split('\n').map(l=>l.trim().split(' ').slice(0,3).join(' ').replace(/\(?\/.*\//,'')).slice(0,14).join('|').replace(/\|at Module.*/,''))}
function cn(){return cn.caller===null}function useCaller(a){return a.map(cn)[0]}let q;for(let r=0;r<99;r++)q=useCaller([1,2]);print(q);
class A2 extends Array{}function sp(a){return a.map(x=>x).constructor.name+a.filter(x=>x).constructor.name}for(let r=0;r<99;r++)q=sp([1,2]);print(q,sp(A2.from([1,2])),sp([1]));
function pat(a){return a.map(x=>x+1)}for(let r=0;r<99;r++)q=pat([1,2]);const old=Array.prototype.push;Array.prototype.push=function(){return 'bad'};print(S(pat([1.5,2])),S(pat([3])),S(pat(['z'])));Array.prototype.push=old;
Array.prototype.map=function(){return 'mine'};print(pat([1]));
