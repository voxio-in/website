import sys , re
from source import documents
sys.stdout.reconfigure(encoding = 'utf8')
D = documents()
for q in sys.argv[1:] :
    name , _ , rx = q.partition(':') ; hits = [r for r in D[name] if re.search(rx , r['tag'] + ' ' + r['text'] , re.I)]
    print(f'\n#### {q} ({len(hits)})')
    for r in hits[:9] : print(f"[{r['page']}] {r['text'][:520]}")
