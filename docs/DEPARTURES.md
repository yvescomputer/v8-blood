# Departures from V8

## Heap
- No scavenger, no semi-spaces, no evacuation. The pinned V8 (9fc97780) has no MinorMS, only a copying scavenger. Values sit in
  Blood locals that are found by a conservative scan, so objects cannot move. The young generation is kept by sticky mark bits
  instead (Oilpan's `StickyUnmark` scheme, `heap/cppgc-internal`): a minor GC starts from roots plus remembered old objects.
- One reserved region per isolate; page metadata and mark bitmaps live in side tables indexed by page number.
- The remembered set records whole old objects (one bit in a side table plus a list), not slots.
- Marking and sweeping run on the calling thread, stop-the-world. No concurrent or incremental marking, no black allocation.
- No pointer compression, sandbox, external pointer tables, read-only heap sharing or shared heap.

## Objects
- Instance types are numbered here, not by torque. V8's ordering constraints (string bits, receiver ranges) hold; numbers
  differ.
