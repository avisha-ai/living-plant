"""Run with Python 3 and the saved Experiment 01 results.json as the argument.
Default input is the accompanying records.json.
Checks recorded links only. Does not recompute the thermodynamics.
"""
import glob,json,collections,sys,hashlib
from pathlib import Path
path=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name('records.json')
print('Input SHA256',hashlib.sha256(path.read_bytes()).hexdigest())
j=json.loads(path.read_text(encoding='utf-8'))
units=dict(Pc='Pa',mdot='kg/s',z='m',D='m',L='m',eps='m',NPSHr='m',g='m/s²',dTsub='K',dPsub='Pa')
cnt=collections.Counter()
issues=[]
for p in j['points']:
 prev={};links=set()
 for t in p['trace']:
  if t['id'] in prev: issues.append((p['id'],'duplicate step',t['id']))
  for a in t['inputs']:
   f=a['from']
   if f.startswith('config.'):
    key=f.split('.',1)[1]
    cnt['case inputs']+=1
    if key not in p['input'] or p['input'][key]!=a['value'] or units.get(key)!=a['unit']:issues.append((p['id'],a))
    continue
   cnt['earlier steps']+=1
   if f not in prev or prev[f]['result']['value']!=a['value'] or prev[f]['result']['unit']!=a['unit']:issues.append((p['id'],a))
   if f in prev and prev[f]['unit']!=t['unit']:links.add((f,t['unit']))
  prev[t['id']]=t
 cnt[(p['status'],p['unsupported'],len(prev),len(links),t['id'])]+=1
 if 'P101.margin' in prev and p['status']!='ok': issues.append((p['id'],'unexpected margin'))
print('Records',len(j['points']),'Distinct input sets',len({tuple(sorted(p['input'].items())) for p in j['points']}))
print(cnt)
print('Issues',len(issues),issues[:10])
sys.exit(bool(issues))
