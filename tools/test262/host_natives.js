// The parts of $262 that d8 only has as natives. Only tests that use one of them run with --allow-natives-syntax.
(function (hostOf) {
  $262.detachArrayBuffer = (buffer) => { %ArrayBufferDetach(buffer); };
  $262.IsHTMLDDA = %GetUndetectable();
  $262.AbstractModuleSource = %GetAbstractModuleSource();
  const { createRealm } = $262;
  $262.createRealm = function () {
    const other = createRealm();
    other.detachArrayBuffer = $262.detachArrayBuffer;
    other.IsHTMLDDA = other.evalScript('%GetUndetectable()');
    other.AbstractModuleSource = other.evalScript('%GetAbstractModuleSource()');
    return other;
  };
})();
