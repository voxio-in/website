"""Reads the CAC chunks from the local Chroma copy (read-only), split into the documents they came from."""
import re , sqlite3 , collections
DB = 'file:D:/chroma_backup/project_20261213_003135/chroma_store/chroma.sqlite3?mode=ro&immutable=1'
NAMES = ['fees' , 'cama' , 'faq' , 'psc' , 'insolvency' , 'registrar' , 'checklists' , 'news' , 'regulations' , 'fees_typed']
def documents() :
    rows = collections.defaultdict(dict)
    for i , k , s , n in sqlite3.connect(DB , uri = True).execute('select id , key , string_value , int_value from embedding_metadata') :
        rows[i][k] = s if s is not None else n
    docs , last = [] , None
    for r in sorted(rows.values() , key = lambda r : r['timestamp']) :
        m = re.match(r'Page (\d+)' , r['source_page']) ; page = int(m[1]) if m else None
        if not docs or (page is None) != (last is None) or (page is not None and page < last - 1) : docs.append([])
        docs[-1].append({'page' : page , 'tag' : r['context_tag'] , 'text' : r['chroma:document']}) ; last = page
    assert len(docs) == len(NAMES)
    return dict(zip(NAMES , docs))
if __name__ == '__main__' :
    import sys
    sys.stdout.reconfigure(encoding = 'utf8')
    for name in sys.argv[1:] :
        print(f'##### {name}')
        for r in documents()[name] : print(f"[{r['page'] or '-'}] {r['tag']} :: {r['text']}")
