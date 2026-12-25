var print=globalThis.print||console.log;
function H(h,x){if(typeof x!='string')return (h*33+Number(x)+7)|0;h=(h*31+x.length)|0;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return h}
const base='The quick brown fox jumps over the lazy dog; pack my box.';
const cons=(base+'!').concat('0123456789abcdefghij'),flatcons=base+base+'z';flatcons.charCodeAt(3);
const S=['','a','ab','abcdefgh','abcdefghijklm',base,cons,flatcons,base.slice(5,40),base.slice(3,50).slice(2,30),'\u1234bc\u2345defghijklmnopqrstu',('\u1234bc\u2345defghijklmnopqrstu'+base).slice(1,60)];
const I=[-100,-20,-13,-9,-3,-1,0,1,2,3,7,8,9,12,13,15,16,17,30,45,1000];
const sl=(s,a,b)=>s.slice(a,b),su=(s,a,b)=>s.substring(a,b),s1=(s,a)=>s.slice(a),u1=(s,a)=>s.substring(a);
const st=(s,x)=>s.startsWith(x),sp=(s,x,i)=>s.startsWith(x,i),ix=(s,x)=>s.indexOf(x),ip=(s,x,i)=>s.indexOf(x,i),inc=(s,x)=>s.includes(x);
let bad=0;
for(let r=0;r<30;r++){let h=0;for(const s of S){const C=[...Array(s.length)].map((_,i)=>s.charCodeAt(i));
 const ref=(a,b)=>String.fromCharCode(...C.slice(a,b));
 for(const a of I){h=H(h,s1(s,a));h=H(h,u1(s,a));for(const b of I){const x=sl(s,a,b);if(x!==ref(a,b))bad++;h=H(h,x);h=H(h,su(s,a,b))}
  const y=s.slice(a);h=H(h,st(s,y));h=H(h,sp(s,y,a));h=H(h,sp(s,y,a+s.length));h=H(h,sp(s,y+'x',a));h=H(h,ix(s,y));h=H(h,ip(s,'o',a));h=H(h,inc(s,y));h=H(h,sp(s,s.slice(0,9),0));h=H(h,sp(s,s.slice(2,12),2));h=H(h,sp(s,s.slice(2,12)+'?',2))}}
 if(r%7==0)print(h,bad)}
// Strings all over the heap, also at the ends of pages
let h=0,keep=[];for(let i=0;i<60000;i++){const s='n'+i+'abcdefghijklmnop'.slice(0,i%16);const t=(s+'').split('').join('');keep.push(t);h=H(h,t.slice(-3));h=H(h,t.startsWith('n'+i));h=H(h,t.slice(1,9));if(keep.length>3000)keep=[]}print(h);
function loop(t){let n=0;for(let i=0;i<1000;i++){n+=t.slice(i%20,i%20+4).length+t.indexOf('text')+t.indexOf('e',i%9);if(t.startsWith('hello'))n++}return n}
for(let i=0;i<100;i++)loop('hello world, this is a text');print(loop('hello world, this is a text'),loop('hallo'));
