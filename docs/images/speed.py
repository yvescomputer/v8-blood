#!/usr/bin/env python3
"""Draws speed-light.svg and speed-dark.svg from the numbers in docs/STATUS.md."""
import math, os
BENCH = [('fib', 8.36, .73), ('strings', 1.67, .65), ('raytrace', 13.62, .75), ('spectral', 36.25, .75), ('json', 1.28, .76), ('fannkuch', 5.73, .80), ('regexp', 2.36, .86),
         ('binarytrees', 6.0, .93), ('deltablue', 13.0, .93), ('richards', 17.83, 1.0), ('arrays', 1.66, 1.07), ('nbody', 54.38, 1.25), ('splay', 4.74, 1.46), ('crypto', 55.5, 1.5)]
LIBS = [('acorn', 9.88, 1.03), ('esprima', 9.43, 1.18), ('lodash', 8.60, 1.46), ('marked', 7.34, 1.62), ('bignumber', 10.69, 1.64), ('underscore', 8.98, 2.05), ('prettier', 15.85, 2.05),
        ('typescript', 13.93, 2.39), ('ramda', 11.72, 2.46), ('yaml', 10.70, 2.49), ('immutable', 16.36, 3.02), ('handlebars', 7.84, 3.46)]
MODES = {'light': dict(bg='#ffffff', ink='#191919', soft='#666666', grid='#e7e7e7', now='#257de0', old='#9cc6f5'),
         'dark': dict(bg='#191919', ink='#efefef', soft='#9c9c9c', grid='#303030', now='#338ced', old='#2a527f')}
W, H, TOP, ROW = 1200, 675, 178, 31
def panel(c, x0, title, mean, rows, out):
    left, right = x0 + 100, x0 + 480
    at = lambda v: left + (math.log(v) - math.log(.5)) / (math.log(64) - math.log(.5)) * (right - left)
    bottom = TOP + ROW * 14 - 8
    out.append(f'<text x="{x0}" y="{TOP - 48}" font-size="17" font-weight="600" fill="{c["ink"]}">{title}</text>')
    out.append(f'<text x="{x0}" y="{TOP - 27}" font-size="14" fill="{c["soft"]}">{mean}</text>')
    for v in (.5, 1, 2, 4, 8, 16, 32, 64):
        one = v == 1
        out.append(f'<line x1="{at(v):.1f}" x2="{at(v):.1f}" y1="{TOP - 10}" y2="{bottom}" stroke="{c["soft"] if one else c["grid"]}" stroke-width="{1.5 if one else 1}"/>')
        out.append(f'<text x="{at(v):.1f}" y="{bottom + 19}" font-size="13" text-anchor="middle" fill="{c["ink"] if one else c["soft"]}">{"node" if one else f"{v:g}×"}</text>')
    for i, (name, old, now) in enumerate(sorted(rows, key=lambda r: r[2])):
        y = TOP + 8 + i * ROW
        out.append(f'<text x="{left - 14}" y="{y + 5}" font-size="14" text-anchor="end" fill="{c["ink"]}">{name}</text>')
        out.append(f'<line x1="{at(now):.1f}" x2="{at(old):.1f}" y1="{y}" y2="{y}" stroke="{c["old"]}" stroke-width="2"/>')
        for v, k in ((old, 'old'), (now, 'now')): out.append(f'<circle cx="{at(v):.1f}" cy="{y}" r="6" fill="{c[k]}" stroke="{c["bg"]}" stroke-width="2"/>')
        out.append(f'<text x="{right + 52}" y="{y + 5}" font-size="14" text-anchor="end" fill="{c["ink"]}" style="font-variant-numeric:tabular-nums">{now:.2f}×</text>')
for mode, c in MODES.items():
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="Inter, system-ui, sans-serif" role="img" aria-label="Time of V8 in Blood as a multiple of node, before and with its compiler">',
         f'<rect width="{W}" height="{H}" fill="{c["bg"]}"/>',
         f'<text x="40" y="54" font-size="26" font-weight="650" fill="{c["ink"]}">V8 in Blood against node</text>',
         f'<text x="40" y="82" font-size="15" fill="{c["soft"]}">Running time as a multiple of node’s, lower is better. Log scale.</text>']
    for x, k, t in ((826, 'old', 'Interpreter only'), (985, 'now', 'With the new compiler')):
        o.append(f'<circle cx="{x}" cy="49" r="6" fill="{c[k]}"/><text x="{x + 13}" y="54" font-size="14" fill="{c["ink"]}">{t}</text>')
    panel(c, 40, '14 small benchmarks', 'Mean 7.93× before, 0.93× now', BENCH, o)
    panel(c, 628, '12 npm libraries, warmed up', 'Mean 10.6× before, 1.95× now', LIBS, o)
    o.append('</svg>')
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'speed-{mode}.svg'), 'w').write('\n'.join(o) + '\n')
