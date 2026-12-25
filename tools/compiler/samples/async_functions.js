var print=globalThis.print||console.log;
// next() from compiled code: results, sent values, errors, stack traces, old generators, code that is thrown away meanwhile
function* c(n){for(let i=0;i<n;i++)yield i;return 'r'}
function* echo(){let x='first';for(;;){x=yield x;if(x===undefined)return 'end'}}
function* del(n){yield* c(n);yield* [7,8];return yield* echo()}
function* thr(n){for(let i=0;;i++){if(i===n)throw new RangeError('at '+i);yield {i}}}
function* tr(){for(let i=0;i<3;i++)yield new Error('x').stack.split('\n').slice(1,4).map(l=>l.trim().replace(/\(.*[\\/]/,'(').replace(/at \/.*\//,'at ')).join(';')}
function sum(g){let s=0;for(const x of g)s+=x;return s}
function objs(g){const a=[];let r;while(!(r=g.next()).done)a.push(r);a.push(r);return JSON.stringify(a)}
function send(g,k){let s='';for(let i=0;i<k;i++){const r=g.next(i?'s'+i:0);s+=r.value+(r.done?'!':'.')}const r=g.next();return s+r.value+r.done+JSON.stringify(g.next('late'))}
function guard(g){let s='';try{for(const x of g)s+=x.i}catch(e){s+=e.message}return s+JSON.stringify(g.next())}
function early(g){for(const x of g)if(x===3)return x+JSON.stringify(g.next())}
function many(g,h){let s=0;for(;;){const a=g.next(1,2,3),b=h.next();if(a.done||b.done)return [s,a,b].map(x=>JSON.stringify(x)).join();s+=a.value*b.value}}
function dst(g){const [a,b,...r]=g;return a+'|'+b+'|'+r}
function args(){function* g(){yield arguments.length;yield* arguments;yield this===undefined}return [...g.call(undefined,...arguments)].join()}
let out='';
for(let r=0;r<300;r++){
 const o=[sum(c(r%11)),objs(c(3)),objs(del(2)),send(echo(),4),guard(thr(r%5)),early(c(9)),many(c(5),c(4)),dst(c(5)),args(1,2,r)];
 if(r%2)o.push(sum(new Set([1,2])));if(r%60==59)print(o.join(' '));out=o}
function trace(){let t=[];for(const x of tr())t.push(x);return t}for(let i=0;i<100;i++){const t=trace();if(i==99||i==0)print(t.map(s=>s.split(";").slice(0,3).join(";")).join("\n"))}
// a recursion of generators
function* walk(t){if(t){yield* walk(t.l);yield t.v;yield* walk(t.r)}}
const mk=(a,b)=>{if(a>b)return null;const m=(a+b)>>1;return {l:mk(a,m-1),v:m,r:mk(m+1,b)}};
for(let i=0;i<20;i++)out=sum(walk(mk(1,200)));print(out);
// objects sent into an old generator
function* keep(){let last=null,n=0;for(;;){const o=yield last&&last.v;last=o;n++;if(n%5000==0){const junk=[];for(let i=0;i<20000;i++)junk.push({i})}}}
const k=keep();k.next();let bad=0;function push(n){for(let i=0;i<n;i++){if(k.next({v:i}).value!==i)bad++}}push(20000);push(20000);print(bad);
// a generator that throws its caller's code away
let shape={a:1};function* evil(n){for(let i=0;i<n;i++){if(i===n-2)Object.defineProperty(shape,'a',{get(){return 100}});yield i}}
function user(n){let s=0;for(const x of evil(n))s+=x+shape.a;return s}
print(user(20000),user(10));
let gl=5;function* sw(n){for(let i=0;i<n;i++){if(i===n-2)gl=9;yield i}}function useg(g){const o=[];for(let i=0;i<4;i++){const r=g.next();o.push(r.value,r.done,gl)}return o.join()}
for(let i=0;i<3000;i++)gl===5&&useg(c(4));print(useg(sw(5)));
function* running(){try{me.next()}catch(e){yield e.message}}let me;for(let i=0;i<200;i++){me=running();out=JSON.stringify(me.next())}print(out);
// deep recursion through next()
function* rec(n){if(n===0)yield 0;else yield rec(n-1).next().value+1}print(rec(500).next().value);
let so=0;function* inf(){yield inf().next()}for(let i=0;i<3;i++)try{inf().next()}catch(e){so+=e instanceof RangeError}print(so);
