# Writes the survey figures in parties.js from the report's source list (common.py). Run with the folder that holds common.py.
import sys, json, re
sys.path.insert(0, sys.argv[1]); import common
p = sys.argv[2]; out = {}
for v in common.V:
    if v['community'] in ('Valmiki', 'Pasi', 'Other upper castes') and v['election'] != 'LS2014': continue
    out.setdefault(v['election'], {})[v['community']] = {k: n for k, n in v['vals'].items()}
t = open(p).read()
t = re.sub(r'const SURVEY = .*?;\n', lambda m: 'const SURVEY = ' + json.dumps(out, separators=(',', ':')) + ';\n', t, flags=re.S)
open(p, 'w').write(t)
