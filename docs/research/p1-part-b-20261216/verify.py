"""Run with two EDB PDFs (2024, 2025) as arguments and Poppler installed."""
from pathlib import Path
from hashlib import sha256
import json,sys,subprocess,re
root=Path(__file__).resolve().parents[3]
data=json.loads((root/'src/content/p1-allocation-history.json').read_text())
for year,filename,digest in zip(('2024','2025'),sys.argv[1:],('ec65d16118cdf0434cb6e0b43135e5c7e0bf3b2f32a6c6bb51a976099707283d','f9592d7ed821fe5fa70c798d6fd93ab11d1955b16968cfffd2b7a5f2291d61d4'),strict=True):
 assert sha256(Path(filename).read_bytes()).hexdigest()==digest
 text=subprocess.check_output(['pdftotext','-layout',filename,'-']).decode()
 # Legacy embedded digits in the first 2024 table are offset by 29.
 text=text.translate({**{19+i:48+i for i in range(10)},3:32})
 raw={}
 for line in text.split('\n'):
  fields=re.split('  +',line.strip())
  if len(fields)==10 and all(x.replace(' ','').isdigit() for x in fields):
   vals=[int(x.replace(' ','')) for x in fields]
   assert vals[0] not in raw
   raw[vals[0]]=vals
  if len(fields)==10 and fields[0]=='All' and fields[1].replace(' ','').isdigit():
   sums=[int(x.replace(' ','')) for x in fields[1:]]
 assert len(raw)==36,raw.keys()
 for s in data['netResultsByYear'][year]:
  assert raw[s['net']]==[s[k] for k in ['net','typeA','typeB','discretionarySubtotal','unrestrictedTop3','homeNetTop3','homeNet4to10','homeNetBeyond10','centralSubtotal','totalAllocated']],s
 assert sums==[sum(q) for q in list(zip(*raw.values()))[1:]]
 print(year,len(raw),sums, sum(sums[4:7]),100*sums[4]/sum(sums[4:7]))
