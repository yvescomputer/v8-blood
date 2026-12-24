/*---
description: The request cannot be resolved.
negative:
  phase: resolution
  type: SyntaxError
flags: [module]
---*/
$DONOTEVALUATE();
import { missing } from './empty_FIXTURE.js';
