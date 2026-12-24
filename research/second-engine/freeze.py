"""Regenerate the independent answer table with Python 3, from the repository root."""
from pathlib import Path
import json, random, runpy
engine = runpy.run_path(str(Path(__file__).with_name("bugs.py")))
catalogue = json.loads(Path('data/catalogue.json').read_text())
r = random.Random(20261224)
# Start with a loan over an empty bottom place.
sums = [[143,8]]
while len(sums) < 60:
    a, b = r.randint(100,9999), r.randint(1,999)
    if a > b:
        sums.append([a,b])
vectors = {}
for key, (rules, top, bottom, written) in engine['BUGS'].items():
    match = [m['id'] for m in catalogue['methods'] if (m['example']['top'],m['example']['bottom'],m['example']['written']) == (top,bottom,str(written))]
    assert match
    if len(match)>1:
        match = [match[int(key.startswith('sfl-'))]]
    vectors[match[0]] = [engine['run'](rules,a,b) for a,b in sums]
assert len(vectors)==43
def fill(values, indent, width=110):
    """Pack numbers into lines, as the repository's formatter lays out a long array of numbers."""
    # The formatter only packs plain number literals. A negative answer puts every item on its own line.
    if any(not isinstance(v, int) or v < 0 for v in values):
        return ',\n'.join(indent + json.dumps(v) for v in values)
    lines, line = [], ''
    for i, v in enumerate(values):
        item = json.dumps(v) + (',' if i < len(values) - 1 else '')
        if line and len(indent) + len(line) + 1 + len(item) > width:
            lines.append(indent + line)
            line = item
        else:
            line = f'{line} {item}' if line else item
    return '\n'.join(lines + [indent + line])
# Written in the committed layout, so that running this again leaves the file unchanged.
out = ['{', '  "sums": [']
out += [f'    [{a}, {b}]' + (',' if i < len(sums) - 1 else '') for i, (a, b) in enumerate(sums)]
out += ['  ],', '  "answers": {']
for i, (key, values) in enumerate(vectors.items()):
    out += [f'    {json.dumps(key)}: [', fill(values, '      '), '    ]' + (',' if i < len(vectors) - 1 else '')]
out += ['  }', '}']
Path("tests/vectors/second-engine.json").write_text('\n'.join(out) + '\n')
