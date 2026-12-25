var print0=globalThis.print||console.log;var print=(...a)=>print0(...a.map(String));
let H=7;const h=s=>{s=String(s);for(let i=0;i<s.length;i++)H=(H*31+s.charCodeAt(i))|0};
const G=['getFullYear','getMonth','getDate','getDay','getHours','getMinutes','getSeconds','getMilliseconds','getUTCFullYear','getUTCMonth','getUTCDate','getUTCDay','getUTCHours','getUTCMinutes','getUTCSeconds','getUTCMilliseconds'];
const T=[0,-1,1,864e13,-864e13,864e13+1,NaN,951782400000,951868799999,-62198755200000,1585443599999,1585443600000,1603587599999,1603587600000,-2461452000000,-1e12,-3e12,-1e13,2**31*1000,4e12,253402300799999];
for(const t of T){const d=new Date(t);for(const g of G)h(d[g]());h(d.toString());try{h(d.toISOString())}catch(e){h(e.message)}h(d.toLocaleTimeString('en-US')==='x')}print(H);
// every quarter of an hour around the changes of the clock, both ways
for(const y of [1945,1980,1981,1996,2020,2024,2037,2038,2100])for(let m=0;m<12;m+=1)for(let d=20;d<32;d++)for(let q=0;q<24;q++){const x=new Date(y,m,d,q>>2,(q&3)*15,q);h(+x);h(x.getHours()*60+x.getMinutes())}print(H);
let r=12345;const rnd=()=>r=(r*1103515245+12345)&0x7fffffff;
for(let i=0;i<30000;i++){const t=(rnd()-2**30)*rnd()/300;const x=new Date(t);h(x.getFullYear()+'-'+x.getMonth()+'-'+x.getDate()+' '+x.getDay()+' '+x.getHours()+x.getMinutes()+x.getSeconds()+x.getMilliseconds()+'|'+x.getUTCFullYear()+x.getUTCMonth()+x.getUTCDate()+x.getUTCDay());h(+new Date(x.getFullYear(),x.getMonth(),x.getDate(),x.getHours(),x.getMinutes(),x.getSeconds(),x.getMilliseconds())-x)}print(H);
for(const y of [0,99,100,-1,275760,-271821,1e9])h(+new Date(y,0));print(H,new Date(2024,1,30).toString(),+new Date(2024,0,1,0,0,0,.9));
const e=new Date(2024,5,15);e.setMonth(12);e.setHours(25);h(e.toString());e.setTime(5);e.setUTCDate(40);h(e.getDate());print(H,e.toString());
