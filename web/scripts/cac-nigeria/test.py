"""Scripted calls against workflow.json , composed the way the agent does it (templates + guard + JSON schema) , on Bedrock in Mumbai.
python test.py [call ...]   prints replies , time to the first spoken word , flags and spend."""
import json , re , sys , pathlib
from bedrock import stream , spent
sys.stdout.reconfigure(encoding = 'utf8')
here = pathlib.Path(__file__).parent
P = pathlib.Path(r'D:\vx\vx-backend-monorepo\agent\assets\prompts')
read = lambda n : (P / n).read_text(encoding = 'utf-8')
calls = json.loads((here / 'calls.json').read_text(encoding = 'utf-8'))
wf = json.loads((here / 'workflow.json').read_text(encoding = 'utf-8'))
p = wf['nodes']['llm']['parameters'] ; types = p['llm_return_type']
system = f"\n            {read('base/base_llm.md')}\n            {p['system_prompt']}\n\n            {read('guard/confidential.md')}\n\n            {read('base/streaming_json_return_prompt.md')}\n            {json.dumps(types , indent = 4)}\n        "
schema = {'type' : 'object' , 'properties' : {k : {'type' : {'str' : 'string' , 'bool' : 'boolean'}[v['type']] , 'description' : v['description']} for k , v in types.items()} , 'required' : list(types) , 'additionalProperties' : False}
effort = sys.argv.pop(sys.argv.index('--effort') + 1) if '--effort' in sys.argv else p['llm_options']['effort']
asks = 0
CAP , waits , flags , seen = 1.0 , [] , [] , []
for name in [a for a in sys.argv[1:] if a != '--effort'] or calls :
    print(f'\n=== {name}') ; msgs , said_before = [] , set()
    for said in calls[name] :
        if said.startswith('A> ') : msgs.append({'role' : 'assistant' , 'content' : json.dumps({'speak' : said[3:] , 'hangup' : False})}) ; print('  (she said) ' + said[3:]) ; said_before.add(said[3:]) ; continue
        if said.startswith('C> ') : msgs.append({'role' : 'user' , 'content' : f'user_input : {said[3:]}'}) ; print('  (they said) ' + said[3:]) ; continue
        msgs.append({'role' : 'user' , 'content' : f'user_input : {said}'})
        text , first , usage = '' , None , {}
        for t , piece in stream(system , msgs , schema = schema , effort = effort , model = p['model']) :
            if isinstance(piece , dict) : usage = piece ; break
            text += piece
            if first is None and re.search(r'"speak"\s*:\s*"\S' , text) : first = t
        msgs.append({'role' : 'assistant' , 'content' : text}) ; bad = []
        try : out = json.loads(text) ; speak , hang = out['speak'] , out['hangup']
        except Exception : speak , hang = text , None ; bad.append('FORMAT')
        if re.search(r'[\d₦*#@/\[\]()•]|NGN|\n' , speak) : bad.append('SYMBOL/DIGIT')
        if len(speak.split()) > 42 : bad.append(f'LONG {len(speak.split())}')
        if speak.count('?') > 1 : bad.append('TWO QUESTIONS')
        if speak in said_before : bad.append('REPEATED')
        if re.search(r'(?i)\blet me check|great question|good question|certainly|absolutely|happy to' , speak) : bad.append('BANNED')
        if bool(hang) != (said == calls[name][-1] and bool(re.search(r'(?i)\bbye\b|that.s all|odabo' , said))) : bad.append(f'HANGUP={hang}')
        asks += speak.rstrip().endswith('?')
        said_before.add(speak) ; waits.append(first or 99) ; flags += [f'{name}: {b}' for b in bad] ; seen.append(len(speak.split()))
        print(f'  C: {said}\n  A: {speak}' + ('  [HANGS UP]' if hang else '') + f'   ({first or 0:.2f}s)' + (f'  <<< {bad}' if bad else ''))
        if spent['usd'] > CAP : sys.exit('cost cap reached')
w = sorted(waits)
print(f"\nends with a question {asks} of {len(w)}" , end = '')
print(f"\nturns {len(w)} | first word median {w[len(w) // 2]:.2f}s , 90% under {w[int(len(w) * .9)]:.2f}s , worst {w[-1]:.2f}s | words median {sorted(seen)[len(seen) // 2]} | cached {usage.get('cache_read_input_tokens')} | ${spent['usd']:.4f}\nflags {flags}")
