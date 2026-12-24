/*---
description: The right error in the wrong phase.
negative:
  phase: parse
  type: SyntaxError
---*/
throw new SyntaxError('at runtime');
