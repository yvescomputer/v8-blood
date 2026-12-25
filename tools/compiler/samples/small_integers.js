var print=globalThis.print||console.log;
function sum(a){let s=0;for(let i=0;i<a.length;i++)s+=a[i];return s}
function mut(a,v){let s='';for(let i=0;i<a.length;i++){if(i==1)a[2]=v;s+=a[i]+1}return s}
function ho(a,i){return a[i]===undefined?'u':a[i]+1}
function pop(a){let s=0;while(a.length)s+=a.pop();return s}
let o;for(let r=0;r<600;r++){o=[sum([1,2,3]),mut([1,2,3],4),ho([1,,3],r%3),pop([1,2,3])].join();if(r%199==0)print(o)}
print(sum([1,,3]),mut([1,2,3],1.5),mut([1,2,3],'x'),mut([1,2,3],{}),ho([1,,3],1),ho([1,2],5),pop([1,,2]));for(let r=0;r<200;r++)o=mut([1,2,3],r&1?.5:'q');print(o);
