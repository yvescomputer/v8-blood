var print=globalThis.print||console.log;
const T=f=>{try{return JSON.stringify(f())}catch(e){return e.constructor.name+':'+e.message}};
function t(r,s){return r.test(s)}function x(r,s){return r.exec(s)}
const rs=[/a(.)/,/a(.)/g,/a(.)/y,/(?<n>\w)(?<m>\d)?/g,/^$/m,/é(.)/i,/(x)|(y)/g,/\u{1F600}/u,/abc/,/abc/gi,/(a)(b)(c)(d)(e)(f)(g)(h)(i)(j)/g,/(?=a)/g,/a*?/gy,/(\d+)-(\d+)/d];
const ss=['','a','ab ac ad','xyx','é1É2','abcABC','abcdefghijabcdefghij','😀😀','12-34 5-6','\n\n','aaaa','ab'+'c'.repeat(30),'\u4e2dab\u4e2d'];
let h=[];
for(let k=0;k<30;k++){h=[];for(const r of rs)for(const s of ss){const o=[];r.lastIndex=k%3;for(let i=0;i<4;i++){o.push(t(r,s),r.lastIndex);const m=x(r,s);o.push(m&&[...m],m&&m.index,m&&m.groups&&{...m.groups},r.lastIndex,RegExp.$1,RegExp.lastMatch,RegExp["$`"],RegExp["$'"])}h.push(JSON.stringify(o))}}
let H=7;for(const c of h.join())H=(H*31+c.codePointAt(0))|0;print(H,h[2],h[40]);
for(const rep of ['$1','[$&]',"$`|$'",'$$1','$','$$','a$','$0','$01','$10','$11','$2$1','$<n>','$<','$1$','é$1','\u4e2d$1$&','$99$9'])for(const r of rs)for(const s of ss){r.lastIndex=0;H=(H*31+[...s.replace(r,rep)+r.lastIndex].reduce((a,c)=>(a*33+c.codePointAt(0))|0,1))|0}
print(H,'ab ac'.replace(/a(.)/g,'<$1|$&|$`|$\'|$$|$2>'));
// odd receivers and arguments
const own=/a/;own.exec=()=>null;const sub=new class extends RegExp{exec(s){return s==='q'?{index:0}:null}}('z');const li=/a/g;li.lastIndex={valueOf(){return 1}};
for(let i=0;i<50;i++){H=[T(()=>t(own,'a')),T(()=>t(sub,'q')),T(()=>t(li,'aa')),T(()=>t(/1/,212)),T(()=>t(/a/,{toString(){return 'a'}})),T(()=>t(/a/,Symbol())),T(()=>t({},'a')),T(()=>x(/u/)),T(()=>t(Object.freeze(/a/g),'a')),T(()=>x({exec(){return 5}},'a'))]}print(H.join('\n'));
const st=/a/g;function many(){let n=0;const s='xa'.repeat(3000);while(st.exec(s))n+=st.lastIndex;return n}print(many(),many());
const ex=RegExp.prototype.exec;let seen=0;function last(){let c=0;for(let i=0;i<3000;i++){if(i===2500)RegExp.prototype.exec=function(s){seen++;return ex.call(this,s)};if(/b/.test('abc'))c++;if(/(b)/.exec('abc')[1]==='b')c++}return c}print(last(),seen);RegExp.prototype.exec=ex;
