const vm = require('vm'), fs = require('fs');
globalThis.print = (...a) => fs.writeSync(1, a.join(' ') + '\n');
globalThis.gc = undefined; delete globalThis.gc;
process.on('uncaughtException', e => { fs.writeSync(1, 'UNCAUGHT ' + (e && e.name ? e.name + ': ' + e.message : String(e)) + '\n'); process.exit(1); });
process.on('unhandledRejection', e => { fs.writeSync(1, 'UNHANDLED ' + (e && e.name ? e.name + ': ' + e.message : String(e)) + '\n'); process.exit(1); });
for (const f of process.argv.slice(2)) vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f, importModuleDynamically: vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER });
