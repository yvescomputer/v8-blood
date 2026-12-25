// Compiles deeply nested regular expressions a few calls away from a stack overflow. Must print one line of counts and not crash.
const pats={group:n=>'('.repeat(n)+')'.repeat(n),look:n=>'(?='.repeat(n)+'a'+')'.repeat(n),behind:n=>'(?<='.repeat(n)+'a'+')'.repeat(n),quant:n=>'(?:'.repeat(n)+'a'+')*'.repeat(n),capalt:n=>'(a|'.repeat(n)+'b'+')'.repeat(n),nl:n=>'(?!'.repeat(n)+'a'+')'.repeat(n)};
function at(k,n,u){const src=pats[k](n);let r,up=0;function f(){try{return [1].map(f)}catch(e){if(!r&&++up==u){try{new RegExp(src).test('a');r='ok'}catch(e){r=e.name}}throw e}}try{f()}catch{}return r}
const out=[];for(const k in pats){const c={};for(const n of [2500,4100,6200,9000,12400])for(const u of [3,10,40,150,600]){const r=at(k,n,u);c[r]=(c[r]||0)+1}out.push(k+JSON.stringify(c))}
(typeof postMessage==='function'?postMessage:print)(out.join(' '));
