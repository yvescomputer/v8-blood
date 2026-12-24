// Compares character classes with Node for every code point: one global match over all of Unicode per class.
// Usage: node sweep.mjs ORACLE_BINARY TMP_DIR
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { caseLine } from './lib.mjs';

const [bin, tmp] = process.argv.slice(2);
let all = '';
for (let c = 0; c <= 0x10ffff; c++) if (c < 0xd800 || c > 0xdfff) all += String.fromCodePoint(c);
let units = '';
for (let c = 0; c <= 0xffff; c++) units += String.fromCharCode(c);

// Every property expression that Node accepts, from the names Node knows.
const GC = 'Any Assigned ASCII L Lu Ll Lt LC Lm Lo M Mn Mc Me N Nd Nl No P Pc Pd Ps Pe Pi Pf Po S Sm Sc Sk So Z Zs Zl Zp C Cc Cf Cs Co Cn'.split(' ');
const BINARY = ('ASCII_Hex_Digit Alphabetic Bidi_Control Bidi_Mirrored Case_Ignorable Cased Changes_When_Casefolded Changes_When_Casemapped Changes_When_Lowercased '
  + 'Changes_When_NFKC_Casefolded Changes_When_Titlecased Changes_When_Uppercased Dash Default_Ignorable_Code_Point Deprecated Diacritic Emoji Emoji_Component '
  + 'Emoji_Modifier Emoji_Modifier_Base Emoji_Presentation Extended_Pictographic Extender Grapheme_Base Grapheme_Extend Hex_Digit IDS_Binary_Operator '
  + 'IDS_Trinary_Operator ID_Continue ID_Start Ideographic Join_Control Logical_Order_Exception Lowercase Math Noncharacter_Code_Point Pattern_Syntax '
  + 'Pattern_White_Space Quotation_Mark Radical Regional_Indicator Sentence_Terminal Soft_Dotted Terminal_Punctuation Unified_Ideograph Uppercase '
  + 'Variation_Selector White_Space XID_Continue XID_Start').split(' ');
// Scripts, by asking Node for every four-letter code.
const ok = p => { try { new RegExp(p, 'u'); return true; } catch { return false; } };
const scripts = [];
const az = 'abcdefghijklmnopqrstuvwxyz';
for (const a of az) for (const b of az) for (const c of az) for (const d of az) if (ok(`\\p{sc=${a.toUpperCase()}${b}${c}${d}}`)) scripts.push(`${a.toUpperCase()}${b}${c}${d}`);

const cases = [];
const add = (pattern, flags, subject) => cases.push({ pattern, flags, subject });
for (const p of [...GC, ...BINARY]) for (const f of ['gu', 'giu', 'giv']) for (const x of ['p', 'P']) add(`\\${x}{${p}}+`, f, all);
for (const s of scripts) { add(`\\p{sc=${s}}+`, 'gu', all); add(`\\p{scx=${s}}+`, 'gu', all); }
for (const f of ['g', 'gi', 'gu', 'giu', 'giv']) for (const p of ['\\w+', '\\W+', '\\s+', '\\d+', '.+', '[^a-z]+', '[A-Z]+', '\\b', '[\\u0100-\\u2000]+', '[^\\u0370-\\u05ff]+']) add(p, f, f === 'g' || f === 'gi' ? units : all);
// Case folding: a character class of one character in 64, matched against everything.
for (const f of ['gi', 'giu', 'giv']) {
  const end = f === 'gi' ? 0x10000 : 0x20000;
  for (let from = 0; from < end; from += 0x800) for (let k = 0; k < 8; k++) {
    if (from >= 0xd800 && from < 0xe000) continue;
    let cls = '';
    for (let c = from + k; c < from + 0x800; c += 8) if (c > 0x7f) cls += f === 'gi' ? String.fromCharCode(c) : String.fromCodePoint(c);
    if (cls) add(`[${cls}]+`, f, f === 'gi' ? units : all);
  }
}
console.log(`${scripts.length} scripts, ${cases.length} classes`);

const subjects = [all, units];
let bad = 0, points = 0;
for (let i = 0; i < cases.length; i += 32) {
  const part = cases.slice(i, i + 32);
  const input = part.map((c, k) => `${c.flags}\t0\t` + caseLine({ ...c, flags: '-', subject: '' }).split('\t')[2] + '\t' + (k > 0 && part[k - 1].subject === c.subject ? '=' : caseLine({ pattern: '', subject: c.subject }).split('\t')[3]));
  writeFileSync(join(tmp, 'sweep.txt'), input.join('\n') + '\n');
  const got = execFileSync(bin, ['sweep', join(tmp, 'sweep.txt')], { maxBuffer: 1 << 30, encoding: 'latin1' }).split('\n');
  part.forEach((c, k) => {
    const re = new RegExp(c.pattern, c.flags);
    let want = '', m;
    while ((m = re.exec(c.subject))) { const at = m.index; want += `${at} ${at + m[0].length} ;`; if (!m[0]) re.lastIndex = at + (/[uv]/.test(c.flags) && c.subject.codePointAt(at) > 0xffff ? 2 : 1); }
    points += c.subject.length;
    if (want !== got[k]) {
      const a = want.split(';'), b = got[k].split(';'), j = a.findIndex((x, n) => x !== b[n]);
      if (bad++ < 40) console.log(`/${c.pattern.slice(0, 60)}/${c.flags}: match ${j}: node ${a[j]}, blood ${b[j]}`);
    }
  });
}
console.log(`sweep: ${cases.length} classes over ${points} characters, ${bad} classes differ`);
process.exit(bad ? 1 : 0);
