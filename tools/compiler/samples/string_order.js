var print0=globalThis.print||console.log;var print=(...a)=>print0(...a.map(String));
let H=7;const h=s=>{s=String(s);for(let i=0;i<s.length;i++)H=(H*31+s.charCodeAt(i))|0};
const base='The quick brown fox jumps over the lazy dog, AGAIN and again!';
const W=['','a','A','b','ab','aB','a\0','a\0b','abc','abcdefg','abcdefgh','abcdefgi','abcdefghi','abcdefgh\0','abcdefghijklmnop','abcdefghijklmnoq','abcdefghijklmnopq','\x7f','\x80','ÿ','ß','é','éa','ab€','ab','ab€d','\u0100','Z','z','[','{','@','`',base,base+'x',base.slice(3,30),base.slice(4,30),base+base];
W.push(('x'+base).slice(1),'ab'+String.fromCharCode(99),['a','b','c'].join(''),W[9]+W[10]);
function lt(a,b){return a<b}function gt(a,b){return a>b}function le(a,b){return a<=b}function ge(a,b){return a>=b}
function cmp(x,y){return x<y?-1:x>y?1:0}
for(let r=0;r<20;r++)for(const a of W)for(const b of W){h(lt(a,b)+''+gt(a,b)+le(a,b)+ge(a,b)+cmp(a,b));}print(H);
for(const a of W){const row=W.map(b=>cmp(a,b));let ok=W.every((b,i)=>{let k=0;while(k<a.length&&k<b.length&&a.charCodeAt(k)==b.charCodeAt(k))k++;const e=k<a.length&&k<b.length?Math.sign(a.charCodeAt(k)-b.charCodeAt(k)):Math.sign(a.length-b.length);return e==row[i]});if(!ok)print('wrong',a)}
print(JSON.stringify(W.slice().sort()));print(W.map(w=>({w})).sort((x,y)=>cmp(x.w,y.w)).map(o=>o.w).join('|')===W.slice().sort().join('|'));
for(const w of W)for(const v of [w.toUpperCase(),w.toLowerCase(),w.trim(),('  '+w+'\t\n').trim(),(w+' ').trimEnd().toUpperCase()])h(v+v.length);print(H);
for(let i=0;i<256;i++){const c=String.fromCharCode(i);h(c.toUpperCase()+c.toLowerCase()+('ab'+c+'YZ[@`{').toUpperCase()+('ab'+c+'YZ[@`{').toLowerCase())}print(H);
let k='',o={};for(let i=0;i<50;i++){k='key'+i;o[k]=i;h(cmp(k,'key25'));}print(H);
function mix(a,b){return a<b}for(let i=0;i<3000;i++)mix('q'+i,'q5');print(mix('q1','q5'),mix(1,2),mix('10',9),mix({toString(){return 'b'}},'a'));
print(['b',,undefined,'a',null,10,9,1,true].sort().map(String).join());
