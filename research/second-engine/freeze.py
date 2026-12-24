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
Path("tests/vectors/second-engine.json").write_text(json.dumps(dict(sums=sums,answers=vectors))+'\n')
