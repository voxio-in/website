"""Finds the causes of wrong answers , not single bad replies.
  python audit.py coverage   every real question from the old chat log : do the notes (facts.md) answer it ? if not , does the Chroma store ?
  python audit.py grounding run5.txt   every claim in a test run that the notes don't support"""
import re , sys , json , math , pathlib , collections
from concurrent.futures import ThreadPoolExecutor
from bedrock import ask , spent
from source import documents
sys.stdout.reconfigure(encoding = 'utf8')
here = pathlib.Path(__file__).parent
LOG = pathlib.Path(r'D:\chroma_backup\CAC_full_20261213_0047\CAC\project\CAC\chat\nohup.out')
notes = (here / 'facts.md').read_text(encoding = 'utf-8')
words = lambda t : [w[:7] for w in re.findall(r'[a-z0-9]{3,}' , t.lower())]
arr = lambda **props : {'type' : 'object' , 'properties' : {'items' : {'type' : 'array' , 'items' : {'type' : 'object' , 'properties' : props , 'required' : list(props) , 'additionalProperties' : False}}} , 'required' : ['items'] , 'additionalProperties' : False}
S , I = {'type' : 'string'} , {'type' : 'integer'}
def jask(system , user , schema , **kw) : return json.loads(ask(system , user , schema = schema , max_tokens = 12000 , **kw))['items']

class Search :
    '''BM25 over every chunk of the store , news left out.'''
    def __init__(self) :
        self.docs = [(n , r) for n , rs in documents().items() if n != 'news' for r in rs]
        self.tf = [collections.Counter(words(r['tag'] + ' ' + r['tag'] + ' ' + r['text'])) for _ , r in self.docs]
        df = collections.Counter(w for c in self.tf for w in c) ; n = len(self.docs) ; self.avg = sum(sum(c.values()) for c in self.tf) / n
        self.idf = {w : math.log(1 + (n - d + .5) / (d + .5)) for w , d in df.items()}
    def __call__(self , query , k = 14) :
        q = set(words(query)) ; score = []
        for i , c in enumerate(self.tf) :
            size = sum(c.values()) ; score.append((sum(self.idf[w] * c[w] * 2.2 / (c[w] + 1.2 * (.25 + .75 * size / self.avg)) for w in q if w in c) , i))
        return [f"[{self.docs[i][0]} p.{self.docs[i][1]['page']}] {self.docs[i][1]['text']}" for s , i in sorted(score , reverse = True)[:k] if s > 0]

def coverage() :
    raw = re.findall(r"(?:Incoming Query: |Original: ')(.{12,300}?)(?: ---|' -> |\n)" , LOG.read_text(encoding = 'utf8' , errors = 'ignore'))
    seen = list({re.sub(r'\W+' , ' ' , q.lower()).strip() : q for q in raw}.values())
    # Only real questions : not bare company names , and nothing with an email or a long number in it
    asked = [q for q in seen if len(q.split()) > 3 and not re.search(r'@|\d{6,}' , q) and re.search(r"(?i)\b(how|what|can|do|does|is|why|where|when|which|who|want|need|should|must|i|my|help|file|register|fee|cost)\b" , q)]
    print('questions in the log' , len(seen) , '| used' , len(asked))
    batches = [asked[i : i + 25] for i in range(0 , len(asked) , 25)]
    sys1 = """You check the reference notes of a phone assistant for Nigeria's Corporate Affairs Commission (CAC). The assistant can't see records or do anything on the portal; it only explains.
For each numbered question say: "yes" if the notes contain what is needed for a correct useful answer (including sending them to the right place or saying it can't see records); "missing" if it is a general question about CAC, registration or its portal and the notes lack the fact; "skip" if it isn't a question, makes no sense, or isn't about CAC. For missing, write in need the one fact that is lacking, as a short general question with no names; otherwise leave need empty.

NOTES
""" + notes
    def one(b) : return [(b[r['n'] - 1] , r) for r in jask(sys1 , '\n'.join(f'{i + 1}. {q}' for i , q in enumerate(b)) , arr(n = I , verdict = {'type' : 'string' , 'enum' : ['yes' , 'missing' , 'skip']} , need = S)) if 0 < r['n'] <= len(b)]
    with ThreadPoolExecutor(6) as pool : got = [x for b in pool.map(one , batches) for x in b]
    print(collections.Counter(r['verdict'] for _ , r in got))
    needs = [r['need'] for _ , r in got if r['verdict'] == 'missing' and r['need']]
    groups = jask('Merge these into distinct questions. Each output question is general and self-contained; count is how many inputs it covers; words holds 5 to 10 search words, with legal synonyms, for finding the answer in Nigerian company law documents. Most frequent first.' , '\n'.join(needs) , arr(question = S , count = I , words = S))
    search = Search()
    def look(g) :
        found = search(g['question'] + ' ' + g['words'])
        r = jask("Answer the question ONLY from the passages, in at most 45 words, keeping numbers exact. If the passages don't answer it, answer must be exactly: NOT IN STORE. source is the document and page used." , f"QUESTION {g['question']}\n\nPASSAGES\n" + '\n'.join(found) , arr(answer = S , source = S))
        return g , r[0] if r else {'answer' : 'NOT IN STORE' , 'source' : ''}
    with ThreadPoolExecutor(6) as pool : rows = list(pool.map(look , groups))
    for title , test in (('IN THE STORE , NOT IN THE NOTES' , lambda a : 'NOT IN STORE' not in a) , ('NOT IN THE STORE EITHER' , lambda a : 'NOT IN STORE' in a)) :
        print(f'\n## {title}')
        for g , r in rows :
            if test(r['answer']) : print(f"- ({g['count']}) {g['question']}" + ('' if 'NOT IN' in r['answer'] else f"\n    {r['answer']} [{r['source']}]"))

def grounding(name) :
    text = (here / name).read_text(encoding = 'utf-8') ; calls = re.split(r'\n(?==== )' , text.split('\nturns ')[0])
    sys2 = """You audit phone calls of an assistant that may state facts ONLY from its NOTES or from what the caller said. List every statement about CAC, fees, dates, rules, documents, portal steps, other offices or the law that the NOTES do not support, or that contradicts them. Arithmetic from the notes is supported if correct. Plain common sense (an affidavit is a sworn statement, forgery is an offence), sympathy, and saying it doesn't know are fine. Quote the words. Nothing wrong: empty list. severity: wrong = contradicts the notes or could cost the caller money or a deadline; invented = not in the notes.

NOTES
""" + notes
    def one(b) : return jask(sys2 , '\n\n'.join(b) , arr(call = S , quote = S , severity = {'type' : 'string' , 'enum' : ['wrong' , 'invented']} , why = S) , effort = 'medium')
    with ThreadPoolExecutor(6) as pool : bad = [x for b in pool.map(one , [calls[i : i + 3] for i in range(0 , len(calls) , 3)]) for x in b]
    for x in sorted(bad , key = lambda x : x['severity'] , reverse = True) : print(f"- {x['severity'].upper()} {x['call']}: \"{x['quote']}\" : {x['why']}")
    print('claims flagged' , len(bad))

if __name__ == '__main__' :
    coverage() if sys.argv[1] == 'coverage' else grounding(sys.argv[2])
    print('spent $%.3f' % spent['usd'])
