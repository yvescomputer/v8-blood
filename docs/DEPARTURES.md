# Departures from V8

## Front end (src/ast, src/parsing, src/strings, src/common/message-template.h)

Structure:

- `Ast` holds every node, scope, variable and string of a parse in vectors, and ids of 32 bits stand for pointers. The scope classes
  (`Scope`, `DeclarationScope`, `ModuleScope`, `ClassScope`, with their rarely used data) are one struct.
- `ParserBase<Impl>`, `Parser` and `PreParser` are one struct. With `preparsing` set the parser builds nodes in the same vectors and
  drops them after the function (V8's preparser has expressions of a few bits instead). It needs more memory for the time of one function.
- Expression scopes are entries of a stack, not C++ objects on the machine stack. Label sets are linked cells, not vectors.
- AST visitors are a function that lists the children of a node, and explicit stacks where trees can be deep.
- The stack check counts nested productions: `Parser.max_depth` (2400 by default, measured to be safe with 8 MB of stack) replaces the
  address limit. V8 accepts deeper nesting, or less, depending on its stack size. The error is the same: a stack overflow, and no `SyntaxError`.

Heap:

- The front end has no heap values. Strings are interned in `AstStrings` with a hash of their own; the heap stage makes `String`s of them.
- Scopes around an eval or a lazily parsed function come as `ScopeInfoData`, a plain description of a `ScopeInfo`. `Ast.outer_scope_infos` makes it
  from scopes; the heap stage has to make it from `ScopeInfo` objects, and those from scopes.
- Preparse data are a vector in the parser, with children by index, in V8's byte format. They are not packed into heap objects.
- Boilerplate descriptions of literals are not built. `Ast.init_depth_and_flags` gives their flags and kinds.
- Module requests keep the order in which they are first seen, with an index. V8 sorts them in a set by specifier and attributes, but then gives them out by the
  same index.
- Arguments of error messages are interned strings, or numbers turned to strings when the error is reported.

Source text:

- A `CharStream` owns its text as chunks and does not look at heap strings. V8's streaming callback is a list of chunks that must be complete.
  A stream over a part of a source cannot go back before that part.
- `LiteralBuffer` has a vector for one-byte and one for two-byte text instead of converting in place.
- The Unicode tables are generated from the Unicode version of the ICU in Node (`tools/parsing/gen_tables.mjs`). What `unicode.cc` has only for builds
  without ICU (case mapping, `Letter`) is not there.

Behaviour that is left out or done elsewhere:

- Regular expression literals are not validated. Each one is noted in `Parser.regexp_literals`, and the regexp stage has to report its early errors.
- `x ** y` with literal operands is not folded, because that needs V8's `math::pow`; the bytecode computes it.
- `FindVariableDeclaredIn` looks at declarations in source order and not in the order of a hash table. The first conflict is reported.
- The callback for compile hints from the embedder, the intrinsics allowed with `--fuzzing`, parse tasks on other threads, use of the logger and
  runtime call statistics are left out. Use counters are in `Parser.use_counts`.
- The AST and scope printers print ids where V8 prints addresses, and can leave those out so that two parses can be compared.
