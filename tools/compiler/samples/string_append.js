var print=globalThis.print||console.log;
function H(x){let h=7;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return h}
const add=(a,b)=>a+b;const tpl=(i,j)=>`a${i}b${j&7}`;
let out=[];
function all(r){
const S=['','a','bc','def','abcdefg','abcdefgh','abcdefghi','abcdefghijkl','abcdefghijklm','\u1234','x\u1234y','0123456789abcdefghijkl'];
let h=0;for(const a of S)for(const b of S){const s=add(a,b);h=(h*17+H(s)+s.length)|0;if(s!==[a,b].join(''))throw new Error(a+'|'+b)}
const o={};for(const a of S){const k=a+'_'+r;o[k]=1;const t=add(k,'z');h=(h*13+H(t)+H(add('q',k)))|0;}
h=(h*7+H(tpl(r,r))+H(tpl(-r,3))+H(tpl(r*1000003,0)))|0;
let s='';for(let i=0;i<40;i++){s+='x'+i;s=s+i;}h=(h*3+H(s))|0;
let u='';for(let i=0;i<30;i++){u+=String.fromCharCode(i*30+65);u+=i-15}h=(h*3+H(u))|0;
let n='';for(let i=-3;i<12;i++){n+=String(i)+(i*.5).toString()+i.toString()+String(i*1e21)+String('q')+String(-0)}h=(h*3+H(n))|0;
return h}
for(let r=0;r<300;r++){const h=all(r);if(r%37==0)out.push(h)}
out.push(tpl('p',9),tpl(null,9),tpl(1.5,1),String(Symbol('d')),String(null),String([1,2]),(255).toString(16),(7).toString());
try{tpl(Symbol('x'),1)}catch(e){out.push(e.message)}
let big='a'.repeat(1<<28);function grow(s){return s+s}for(let i=0;i<3;i++)grow('ab');
for(let k=0;k<3;k++)try{out.push(grow(big).length);out.push(grow(big+big).length)}catch(e){out.push(e.constructor.name+e.message)}
print(out.join('\n'));
