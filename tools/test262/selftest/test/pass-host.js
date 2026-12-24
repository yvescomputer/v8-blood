/*---
description: createRealm, evalScript, gc and detachArrayBuffer.
---*/
const other = $262.createRealm();
assert.notSameValue(other.global, $262.global);
assert.sameValue(other.global.$262, other);
assert.notSameValue(other.evalScript('Array'), Array);
$262.evalScript('var fromScript = 1; let lexical = 2;');
assert.sameValue(fromScript + lexical, 3);
assert.throws(SyntaxError, () => $262.evalScript('let lexical;'));
$262.gc();
const buffer = new ArrayBuffer(8);
$262.detachArrayBuffer(buffer);
assert.sameValue(buffer.detached, true);
