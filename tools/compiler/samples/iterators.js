var print=globalThis.print||console.log;
const M=()=>new Map([[1,'a'],['b',2.5],[{},null],[3,{z:1}],[-0,NaN]]),ST=()=>new Set([1,'b',2.5,null,'c',7]);
function me(m){let s='';for(const [k,v] of m)s+=String(k)+v+';';return s}
function me2(m){let s='';for(const e of m)s+=e.length+String(e)+Array.isArray(e);return s}
function mk(m){let s='';for(const k of m.keys())s+=String(k);return s}
function mv(m){let s='';for(const v of m.values())s+=String(v);return s}
function mee(m){let s='';for(const [k,v] of m.entries())s+=String(k)+v;return s}
function se(q){let s='';for(const v of q)s+=v;return s}
function see(q){let s='';for(const [a,b] of q.entries())s+=a+':'+b;for(const k of q.keys())s+=k;return s}
function st(x){let s='',n=0;for(const c of x){s+=c+'.';n+=c.length}return s+n}
function ae(a){let s='';for(const [i,x] of a.entries())s+=i+'='+x+',';for(const i of a.keys())s+=i;for(const x of a.values())s+=x;return s}
function man(m){const it=m[Symbol.iterator]();let s='';for(let r=it.next();!r.done;r=it.next())s+=String(r.value);const z=it.next();return s+z.done+z.value+it.next().done+Object.prototype.toString.call(it)}
function mans(x){const it=x[Symbol.iterator]();let s='',r;while(!(r=it.next()).done)s+=r.value;return s+JSON.stringify(it.next())}
function grow(m){let s='',n=0;for(const [k] of m){s+=String(k);if(n<9){m.set('n'+n,n);n++}if(n==4)m.delete('n5');if(n==3)m.delete(1)}return s}
function del(m){let s='';for(const k of m.keys()){m.delete(k);s+=String(k);m.delete('b');}return s+m.size}
function clr(q){let s='',n=0;for(const k of q){s+=k;if(++n==2){q.clear();q.add('x');q.add('y')}}return s}
function rh(q){let s='',n=0;for(const k of q){s+=k;if(n++<40){q.add('k'+n);if(n%3)q.delete('k'+(n-2))}}return s.length+s.slice(-20)}
function brk(m){for(const [k,v] of m)if(v===2.5)return k;return 0}
function two(m){let s='';for(const [a] of m)for(const [b] of m)s+=String(a)+b;return s}
function spr(m){const it=m.keys();it.next();return [...it].length+[...m].length+Array.from(m.values()).length}
class I{constructor(n){this.n=n}*[Symbol.iterator](){for(let i=0;i<this.n;i++)yield i}}
function gen(o){let s='';for(const x of o)s+=x;return s}
class J{[Symbol.iterator](){let i=0;return{next:()=>({done:i>3,value:i++}),return(){return{}}}}}
function esc(m){let l=[];for(const e of m)l.push(e);l[0][0]='w';return String(l[0])+l.length}
function H(x){let h=7;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return h}
const strs=['','abc','äö€','a😀b','\ud800x','x\udc00',('q'+'€').repeat(9),'0123456789'.repeat(3).slice(3)];
let o;for(let r=0;r<60;r++){const m=M(),q=ST();
o=[me(m),me2(m),mk(m),mv(m),mee(m),se(q),see(q),strs.map(s=>st(s)).join(),ae([1,2,3]),ae([1.5,,2]),ae(['x',r]),ae([]),man(m),man(q),strs.map(mans).join(),grow(M()),del(M()),clr(ST()),rh(ST()),brk(m),two(m),spr(m),gen(new I(4)),gen([1,2]),r>40?gen(new J):'',r>45?gen('st€'):'',r>50?gen(q)+gen(new Map([[1,2]])):'',r>52?gen(new Uint8Array(3)):'',me(new Map),se(new Set),esc(m)].join('\n');if(r%10==9)print(o.length,H(o))}
print(o);function t(f){try{return f()}catch(e){return e.constructor.name+': '+e.message}}
print(t(()=>me(5)),t(()=>me([1])),t(()=>se(null)));
const mi=Object.getPrototypeOf(new Map().entries());const on=mi.next;let cnt=0;mi.next=function(){cnt++;return on.call(this)};print(me(M()).length,mk(M()),cnt);mi.next=on;
Map.prototype[Symbol.iterator]=function*(){yield [1,2]};print(me(M()),man(M()));
