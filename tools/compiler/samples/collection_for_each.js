var print0=globalThis.print||console.log;var print=(...a)=>print0(...a.map(String));
function sumM(m){let s=0;m.forEach((v,k)=>{s=(s*7+k*3+v)|0});return s}
function sumS(m){let s=0;m.forEach(function(v,k,o){s=(s*7+k*3+v+o.size+this.x)|0},{x:5});return s}
const m=new Map,st=new Set;for(let i=0;i<20;i++){m.set(i,i*i);st.add(i*2)}
for(let r=0;r<3000;r++){sumM(m);sumS(st)}print(sumM(m),sumS(st),sumM(new Map),sumS(new Set));
// changes on the way
function churn(m,mode){const seen=[];m.forEach((v,k,o)=>{seen.push(k);if(mode==1&&k<40)o.delete(k-1),o.set(k+20,1);if(mode==2&&k==3)o.clear(),o.set(100,1);if(mode==3&&k<200)o.set(k+50,k);if(mode==4)o.delete(k)});return seen.join()+'|'+m.size}
for(let r=0;r<400;r++)for(let k=0;k<5;k++){const x=churn(new Map(m),k);if(r==399)print(k,x)}
function churnS(m,mode){const seen=[];m.forEach((v,k,o)=>{seen.push(k);if(mode==1&&k<40)o.delete(k-2),o.add(k+20);if(mode==2&&k==4)o.clear(),o.add(100);if(mode==3&&k<200)o.add(k+50);if(mode==4)o.delete(k)});return seen.join()+'|'+m.size}
for(let r=0;r<400;r++)for(let k=0;k<5;k++){const x=churnS(new Set(st),k);if(r==399)print(k,x)}
// leaving the code in the callback, throwing, results of other kinds
function de(m,at){let s='';m.forEach((v,k)=>{if(k===at)s+=typeof v.x;else s+=v});return s}
const o=new Map([[1,1],[2,'b'],[3,{toString(){return 'c'}}],[4,4.5]]);
for(let r=0;r<2000;r++)de(o,9);print(de(o,3),de(o,2));
function th(m,k0){let n=0;try{m.forEach((v,k)=>{n+=v;if(k==k0)throw new Error('at '+k)})}catch(e){return n+e.message+e.stack.split('\n').slice(1,4).map(l=>l.trim().split(' (')[0]).join('<')}return n}
for(let r=0;r<2000;r++)th(m,99);print(th(m,99),th(m,7));
function st2(m){let t='';m.forEach(()=>{t=new Error().stack.split('\n').slice(1,4).map(l=>l.trim().split(' (')[0]).join('<')});return t}
let t;for(let r=0;r<1500;r++)t=st2(m);print(t);
function nc(m,f){try{return m.forEach(f)}catch(e){return e.message}}
for(let r=0;r<800;r++)nc(m,()=>1);print(nc(m,5),nc(m),nc(m,{}),nc([1],()=>{}),nc(m,class{}));
function th2(m,t){let r;m.forEach(function(){'use strict';r=this},t);return r}function th3(m,t){let r;m.forEach(function(){r=typeof this},t);return r}
for(let r=0;r<800;r++){th2(m);th3(st,1)}print(th2(m),th2(m,4),th3(m,4),th3(m)==='object');
// a next() that was changed doesn't matter
const p=Object.getPrototypeOf(new Map().entries());const old=p.next;p.next=()=>{throw 1};print(sumM(m));p.next=old;
function many(ms,f){let a=0;for(const m of ms)m.forEach((v,k)=>{a+=f(v,k)});return a}
for(let r=0;r<900;r++)many([m,m,new Map([[1.5,2.5]])],(a,b)=>a-b);print(many([m,m,new Map([[1.5,2.5]])],(a,b)=>a-b));
const as=[];new Set([1,2,3]).forEach(async v=>{await 0;as.push(v)});Promise.resolve().then(()=>0).then(()=>print(as));
