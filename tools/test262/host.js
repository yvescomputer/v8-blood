// What INTERPRETING.md calls the host-defined functions, for d8. The order of the arguments of d8: this file, host_natives.js and host_agent.js for
// the tests that need them, then the harness and the test. The runner passes --expose-gc-as=v8GC.
(function (global) {
  'use strict';
  const { print, Realm, v8GC } = global;
  const define = (object, name, value) => Object.defineProperty(object, name, { value, writable: true, enumerable: false, configurable: true });

  function hostOf(realm) {
    const target = Realm.eval(realm, 'this');
    const $262 = {
      global: target,
      createRealm: () => hostOf(Realm.createAllowCrossRealmAccess()),
      evalScript: (source) => Realm.eval(realm, String(source)),
      gc() { v8GC(); },
    };
    define(target, '$262', $262);
    define(target, 'print', target.print);
    delete target.v8GC;
    return $262;
  }
  hostOf(Realm.current());

  // The runner judges an uncaught exception by the name of its constructor, not by its text.
  define(global, 'onerror', function (message, resource, line, column, e) {
    let name;
    try { name = e !== null && typeof e === 'object' && typeof e.constructor === 'function' ? e.constructor.name : typeof e; } catch { name = 'unknown'; }
    print(`Test262:Uncaught:${name}`);
    return false;
  });
})(this);
