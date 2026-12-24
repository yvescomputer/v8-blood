/*---
description: An early error of a module.
negative:
  phase: parse
  type: SyntaxError
flags: [module]
---*/
$DONOTEVALUATE();
export { unknown };
