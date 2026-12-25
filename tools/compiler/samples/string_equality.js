var print=globalThis.print||console.log;
function mk(s,k){return k==0?s:k==1?(s+'!').slice(0,-1):k==2?(s.slice(0,s.length>>1)+s.slice(s.length>>1)):k==3?[...s].join(''):k==4?('zz'+s).slice(2):JSON.parse(JSON.stringify(s))}
const base=['','a','b','ab','abc','abd','abcdefg','abcdefh','abcdefgh','abcdefgi','abcdefghi','abcdefghj','bbcdefghi','a'.repeat(15),'a'.repeat(16),'a'.repeat(17),'a'.repeat(16)+'b','a'.repeat(40),'a'.repeat(39)+'b','ä','ä€','a€','€'.repeat(12),'5','05','4294967295'];
function eq(a,b){return a===b}function eq2(a,b){return a==b?1:0}function ne(a,b){if(a!==b)return 1;return 0}
function sw(s){switch(s){case 'a':return 1;case 'abc':return 2;case 'abcdefgh':return 3;case 'aaaaaaaaaaaaaaaaa':return 4;case 'ä':return 5;case '':return 6}return 0}
function H(x){let h=7;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return h}
for(let r=0;r<8;r++){let o='';const m=new Map(base.map((b,i)=>[mk(b,r%6),i])),s=new Set(base.map(b=>mk(b,(r+1)%6)));
for(let i=0;i<base.length;i++)for(let k=0;k<6;k++){const a=mk(base[i],k);o+=sw(a)+','+m.get(mk(base[i],k))+s.has(mk(base[i],(k+r)%6))+m.has(a+'q');for(let j=0;j<base.length;j++){const b=mk(base[j],(k+r)%6);o+=eq(a,b)+''+eq2(a,b)+ne(b,a)}}
print(H(o),o.length)}
