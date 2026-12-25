// Uses npm libraries for real work, round after round: d8 programs.js -- DIR NAME ROUNDS, or node programs.js DIR NAME ROUNDS. DIR has node_modules.
// Prints the time of each round in milliseconds, then a hash of all results.
const isNode = typeof process !== 'undefined' && !!process.versions?.node;
const [DIR, name, rounds] = isNode ? process.argv.slice(2) : arguments;
const read = isNode ? (fs => f => fs.readFileSync(f, 'utf8'))(require('fs')) : f => globalThis.read(f);
const say = isNode ? s => console.log(s) : s => print(s);
// Libraries are to take the same way in both: they are loaded as CommonJS, and typescript looks for `process`.
if (!isNode) globalThis.global = globalThis;
if (!isNode || name === 'typescript') globalThis.process = undefined;
const loaded = {};
function load1(f) {
  if (f in loaded) return loaded[f];
  const m = { exports: {} };
  new Function('module', 'exports', 'require', 'define', read(f))(m, m.exports, n => { throw new Error('require ' + n); }, undefined);
  return loaded[f] = m.exports;
}
const D = DIR + '/node_modules/';
let H = 7;
const h = s => { s = typeof s === 'string' ? s : JSON.stringify(s) ?? 'undefined'; for (let i = 0; i < s.length; i++) H = (H * 31 + s.charCodeAt(i)) | 0; return H; };
const T={
lodash(){const _=load1(D+'lodash/lodash.js');for(let r=0;r<200;r++){const a=_.range(200);h(_.chunk(a,7));h(_.groupBy(a,x=>x%5));h(_.sortBy(a.map(x=>({x,y:-x%7})),['y','x']));h(_.merge({a:{b:1}},{a:{c:[1,2]}}));h(_.cloneDeep({a:[1,{b:new Date(0)}]}));h(_.camelCase('foo bar-baz'+r));h(_.template('<%= a %>-<%- b %>')({a:r,b:'<'}));h(_.debounce.name)}},
underscore(){const _=load1(D+'underscore/underscore-umd.js');for(let r=0;r<300;r++){h(_.shuffle([1])+_.countBy(_.range(50),x=>x%3?'a':'b').a);h(_.zip([1,2],[3,4]));h(_.uniq([1,1,2,r]))}},
acorn(){const A=load1(D+'acorn/dist/acorn.js');for(const f of ['lodash/lodash.js','underscore/underscore-umd.js','acorn/dist/acorn.js'])h(A.parse(read(D+f),{ecmaVersion:2022,locations:true}))},
esprima(){const E=load1(D+'esprima/dist/esprima.js');for(let r=0;r<2;r++)h(E.parseScript(read(D+'lodash/lodash.js'),{range:true,tokens:true}))},
immutable(){const I=load1(D+'immutable/dist/immutable.js');for(let r=0;r<30;r++){let m=I.Map(),l=I.List();for(let i=0;i<500;i++){m=m.set('k'+i,i);l=l.push(i*2)}h(m.filter(x=>x%3).toJS());h(l.reverse().take(9).toJS());h(m.hashCode()+I.is(m,m.set('k1',1)));h(I.Set([3,1,2]).sort().toJS());h(I.fromJS({a:[1,{b:2}]}).updateIn(['a',1,'b'],x=>x+r).toJS())}},
ramda(){const R=load1(D+'ramda/dist/ramda.js');for(let r=0;r<300;r++){h(R.pipe(R.map(x=>x*2),R.filter(x=>x>5),R.reduce(R.add,0))(R.range(0,50)));h(R.assocPath(['a','b'],r,{a:{c:1}}));h(R.groupBy(R.length,['a','bb','cc']))}},
marked(){const M=load1(D+'marked/lib/marked.umd.js');const p=M.parse||M.marked;for(const f of ['marked/README.md','ajv/README.md','terser/README.md','js-yaml/README.md'])for(let r=0;r<4;r++)h(p(read(D+f)))},
bignumber(){const B=load1(D+'bignumber.js/dist/bignumber.cjs');const C=B.BigNumber||B.default||B;let x=new C(2);for(let i=0;i<60;i++)x=x.times(1.0001).plus(i).sqrt().div(3).plus('1e-10');h(x.toString());h(new C(3).pow(200).toFixed());h(new C('123.456').toFormat(2))},
handlebars(){const X=load1(D+'handlebars/dist/handlebars.js');const t=X.compile('{{#each a}}<b>{{@index}}:{{this.n}}</b>{{else}}none{{/each}}{{#if q}}{{q}}{{/if}}');for(let r=0;r<500;r++)h(t({a:[{n:r},{n:'<'}],q:r%2}))},
yaml(){const Y=load1(D+'js-yaml/dist/js-yaml.cjs.js');for(let r=0;r<200;r++){const o={a:[1,2,{b:'x: y'}],c:null,d:1.5,e:new Date(0),f:'multi\nline'};const s=Y.dump(o);h(s);h(Y.load(s))}},
prettier(){const P=load1(D+'prettier/standalone.js');const B=load1(D+'prettier/plugins/babel.js'),E=load1(D+'prettier/plugins/estree.js');return P.format(read(D+'underscore/underscore-umd.js'),{parser:'babel',plugins:[B,E]}).then(h)},
typescript(){const ts=load1(D+'typescript/lib/typescript.js');const src=read(D+'immutable/dist/immutable.d.ts')+'\nclass A<T>{constructor(private x:T,public y?:number){} async *g(){yield* [1,2]} @dec m(){return this.x!}} enum E{A=1,B,C="x"} const z=<any>{...{a:1}}; export default A;';h(ts.transpileModule(src,{compilerOptions:{target:1,module:1,sourceMap:true}}).outputText);const lib={};const host={getSourceFile:(n,v)=>lib[n]??=(n==='a.ts'?ts.createSourceFile(n,'interface P{a:number;b?:string[]} type M<T>={[K in keyof T]:T[K] extends number?K:never}; const p:P={a:"x"}; let q:M<P>["a"]="b"; function f<T extends P>(x:T){return x.c} const r:Promise<number>=Promise.resolve("s");',v):(()=>{try{return ts.createSourceFile(n,read(D+'typescript/lib/'+n),v)}catch{return undefined}})()),getDefaultLibFileName:()=>'lib.es2020.full.d.ts',writeFile(){},getCurrentDirectory:()=>'',getCanonicalFileName:f=>f,useCaseSensitiveFileNames:()=>true,getNewLine:()=>'\n',fileExists:f=>f==='a.ts',readFile(){}};const p=ts.createProgram(['a.ts'],{strict:true,target:7},host);h(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')+d.start))},
};
(async () => {
  try {
    for (let i = 0; i < +rounds; i++) { const t = performance.now(); await T[name](); say(i + ': ' + (performance.now() - t)); }
    say(name + ' ' + H);
  } catch (e) { say(name + ' threw ' + e + '\n' + e.stack); }
})();
