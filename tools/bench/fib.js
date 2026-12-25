var print=globalThis.print||console.log;var __t0;function bench(name,f,n){f();const t=performance.now();for(let i=0;i<n;i++)f();print(name+' '+((performance.now()-t)/n).toFixed(1));}
function fib(n){return n<2?n:fib(n-1)+fib(n-2);}bench('fib',()=>{if(fib(27)!==196418)throw 1;},3);
