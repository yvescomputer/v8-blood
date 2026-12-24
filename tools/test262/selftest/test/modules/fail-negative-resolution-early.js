/*---
description: The early error is in the test itself.
negative:
  phase: resolution
  type: SyntaxError
flags: [module]
---*/
import { missing } from './empty_FIXTURE.js';
0++;
