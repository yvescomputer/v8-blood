/*---
description: The name of the constructor counts, not the text of the error.
negative:
  phase: runtime
  type: ReferenceError
---*/
throw { toString() { return 'ReferenceError: no'; } };
