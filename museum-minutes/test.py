from pathlib import Path
import re, json
root=Path('dist')
for route in ['', 'play/', 'finished/', 'vote/yes/', 'vote/maybe/', 'vote/no/']:
 p=root/route/'index.html'
 assert p.exists(), 'Missing ' + str(p)
 s=p.read_text()
 assert 'Museum Minutes' in s
 assert 'No payments' in s
 assert '<script src=' not in s
 if route=='finished/':
  for v in ['yes','maybe','no']: assert '/vote/'+v+'/' in s
 if route=='play/':
  data=json.loads(re.search(r'<script type="application/json" id="case-data">(.*?)</script>',s,re.S)[1])
  assert [c['options'][c['correct']] for c in data]==['Leena · Glass Bird','Moon Atlas · 20:12','Maps · Noor']
print('All six static paths and three independent answer choices valid.')
