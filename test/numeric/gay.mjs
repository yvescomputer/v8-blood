// The tables of V8's unit tests that David M. Gay's dtoa.c made: 300000 numbers with their digits.
import { readFileSync } from 'node:fs';
import { check, hex } from './lib.mjs';

const dir = `${process.argv[2]}/test/unittests/`;
const rows = (name) => [...readFileSync(`${dir}gay-${name}.cc`, 'latin1').matchAll(/^ +\{([^ ,]+),(?: (\d+),)?\s+"(\d*)",\s+(-?\d+)\},?$/gm)];
for (const name of ['shortest', 'fixed', 'precision']) {
  check(name, rows(name).map(([, v, digits, want, point]) => [`${name}\t${hex(Number(v))}\t${digits ?? ''}`, `${want} ${point}`]));
}
