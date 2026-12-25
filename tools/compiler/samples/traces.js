var print=globalThis.print||console.log;
function names(){return new Error().stack.split('\n').slice(1,9).map(x=>x.trim().split(/[ (]/)[1]+':'+x.match(/:(\d+:\d+)\)?$/)[1]).join('|')}
function a(x){return b(x)+b(x+1)}
function b(x){const l=c(x,1);const r=c(x,2,3);return l+r+(x>1?d(x):0)}
function c(x,y){if(x>5)throw new Error('q'+y);return leaf(x)+y}
function d(x){let s='';try{s=c(x+3,x)}catch(e){s=e.message}return s+c(1,1)}
let log=[],on=false;function leaf(x){if(on)log.push(names());return x}
(0,function(){for(let i=0;i<3000;i++){on=i%1000==999;let r;try{r=a(i%7)}catch(e){r=e.message+e.stack.split('\n').length}if(on||i<9)log.push(r)}})();
print(log.join('\n'));
