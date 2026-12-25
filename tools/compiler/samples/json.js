var print=globalThis.print||console.log;
let seed=7;const R=n=>(seed=(seed*1103515245+12345)&0x7fffffff)%n;
const chars=['a','b','Z','0','9','"','\\','\n','\t','\r','\b','\f','\x00','\x01','\x1f','\x7f','é','ÿ','\u0100','漢','\ud800','\udc00','😀',' ','/','\u2028'];
const str=()=>{let n=[0,1,2,7,8,9,15,16,17,30,70][R(11)],s='',wild=R(3);for(let i=0;i<n;i++)s+=wild==0?chars[R(chars.length)]:wild==1?chars[R(5)]:chars[R(18)];return s};
const keys=['a','b','id','name','value','1','01','-1','4294967295','4294967294','__proto__','constructor','toString','eightcha','ninechars','sixteencharacter','seventeencharacte','é','漢','a"b','a\\b','x y','','\u0000k','length'];
function val(d){switch(R(d>3?8:11)){case 0:return R(100)-50;case 1:return (R(1e6)-5e5)/7;case 2:return str();case 3:return true;case 4:return null;case 5:return [2147483647,-2147483648,1e21,-0,1e-7,5e-324,.1,123456789012][R(8)];case 6:return false;case 7:return R(2)?undefined:NaN;
 case 8:{const a=[];for(let i=R(6);i--;)a.push(val(d+1));return a}case 9:{const n=R(8),o={};for(let i=0;i<n;i++)Object.defineProperty(o,keys[R(keys.length)],{value:val(d+1),enumerable:true,configurable:true,writable:true});return o}
 default:{const shape=R(4),a=[];for(let i=R(5);i--;)a.push(shape==0?{id:i,name:str(),v:i/3}:shape==1?{id:i%2?i:i+.5,name:null}:shape==2?{id:'s'+i,name:i,value:{a:i}}:{eightcha:i,ninechars:-i,sixteencharacter:[i],seventeencharacte:str()});return a}}}
let h=0;const add=s=>{for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0};
function deep(a,b){if(typeof a!=typeof b)return false;if(a===null||typeof a!='object')return Object.is(a,b)||a===b;const x=Object.keys(a),y=Object.keys(b);return x.join()==y.join()&&Array.isArray(a)==Array.isArray(b)&&x.every(k=>deep(a[k],b[k]))}
for(let i=0;i<4000;i++){const v=val(0);let s;for(const g of [undefined,1,'\t','漢 ',0,'é',.5]){s=JSON.stringify(v,null,g);add(String(s));if(s!==undefined&&g!='漢 '&&g!='é'){const p=JSON.parse(s);const t=JSON.stringify(p,null,g);if(t!==s)print('DIFF',i,s.slice(0,99),t.slice(0,99));add(Object.keys(p||{}).join())}}
 if(i%500==0)print(i,h)}
print(h);
// escapes at every position and with every length
for(let n=0;n<40;n++)for(let k=0;k<n;k++)for(const c of ['"','\\','\x1f','\x80','\x7f','漢','\ud83d'])add(JSON.stringify('x'.repeat(k)+c+'y'.repeat(n-k-1)));print(h);
// shapes that stop fitting
const P=JSON.parse;let out=[];for(let r=0;r<50;r++){out.push(P('{"p":1,"q":2,"some long key name here":3}'),P('{"p":1.5,"q":"x","some long key name here":[]}'),P('{"q":1,"p":2,"some long key name here":3}'),P('{"p":1,"p":2,"q":7}'),P('{"p":1,"5":2,"q":7}'),P('{ "p" : 1 , "q"\n:7}'));
 const o=out[out.length-6];o.p=.5;o.z=1;delete o.q;Object.freeze(out[out.length-5])}add(JSON.stringify(out));print(h,out.length);
const like=P('[{"m":1,"n":{"m":2,"n":3}},{"m":1.25,"n":{"m":2,"n":3}},{"m":1,"n":2}]');like[0].m=9;like[1].m++;print(JSON.stringify(like),like[2].m);
// bad input next to known keys
for(const t of ['{"p":1,"q"}','{"p":1,"q" 2}','{"p":1,"q":}','{"p":1,"q:2}','{"p":1,"q\n":2}','{"p":1,"some long ke','{"p":1,"q":2,}','{"p\u0000":1}','{"\\u0070":1,"q":2}','[1,2','{"p":1}x','"abc','"a\\x"','{"p":1,"q":"\u0001"}'])try{print(JSON.stringify(P(t)))}catch(e){print(e.name,e.message.replace(/\n/g,'|'))}
// calls inside calls
const nest={toJSON(){return JSON.stringify([1,{a:JSON.stringify({b:'\n'.repeat(30)})}])}};print(JSON.stringify([nest,nest,{x:nest}],(k,v)=>typeof v=='number'?JSON.stringify([v]):v,2));
const cyc={a:{b:[1]}};cyc.a.b.push(cyc);for(let i=0;i<3;i++)try{JSON.stringify(cyc)}catch(e){print(e.message.replace(/\n/g,'|'))}
print(JSON.stringify({a:JSON.rawJSON('1e1000'),b:[JSON.rawJSON('"漢"')]}),JSON.stringify('x'.repeat(200000)+'漢').length,JSON.stringify(Array(30000).fill('"\\')).length);
print(P('{"p":1,"q":[1,{"p":2}]}',function(k,v,c){return typeof v=='number'?c.source+k:v}).q[1].p,JSON.stringify({a:1n<2n,b:()=>1,c:Symbol(),d:[()=>1,Symbol()],e:new Date(0),f:new String('s'),g:new Number(-0),h:Object(true)}));
print(JSON.stringify(1),JSON.stringify(''),JSON.stringify(-5),JSON.stringify([-2147483648,2147483647,0,-1,10,99,100]),JSON.stringify([10,99,100,1000],null,'漢'));
