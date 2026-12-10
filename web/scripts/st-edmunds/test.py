"""Small scripted calls against the built prompt, in the agent's real streaming format, on Bedrock. Prints replies, time to first spoken word, spend.
uv run --no-project --with "anthropic[bedrock]" python test.py [--mode low|default|off] [--region us-east-1] [call ...]"""
import json , sys , time , re , pathlib
from anthropic import AnthropicBedrock
here = pathlib.Path(__file__).parent
BACK = pathlib.Path(r'D:\vx\vx-backend-monorepo\agent\assets\prompts\base')
arg = lambda n , d : sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
mode , region = arg('--mode' , 'low') , arg('--region' , 'us-east-1')
calls = json.loads((here / 'calls.json').read_text(encoding = 'utf-8'))
picked = [a for a in sys.argv[1:] if a in calls] or list(calls)
p = json.loads((here / 'workflow.json').read_text(encoding = 'utf-8'))['nodes']['llm']['parameters']
system = f"\n            {(BACK / 'base_llm.md').read_text(encoding='utf-8')}\n            {p['system_prompt']}\n\n            {(BACK / 'streaming_return_prompt.md').read_text(encoding='utf-8')}\n            {json.dumps(p['llm_return_type'] , indent = 4)}\n        "
client = AnthropicBedrock(aws_region = region)
extra = {'low' : {'output_config' : {'effort' : 'low'}} , 'default' : {} , 'off' : {'thinking' : {'type' : 'disabled'}}}[mode]
CAP = 1.0          # dollars for one run of this script
cost , waits , out_tokens , flags = 0.0 , [] , 0 , []
for name in picked :
    print(f'\n=== {name} [{mode}]')
    msgs = []
    for said in calls[name] :
        msgs.append({'role' : 'user' , 'content' : f'user_input : {said}'})
        t , first , text = time.monotonic() , None , ''
        with client.messages.stream(model = 'us.anthropic.claude-haiku-5-5' if region.startswith('us') else 'global.anthropic.claude-haiku-5-5' , max_tokens = 1024 , messages = msgs ,
                                    system = [{'type' : 'text' , 'text' : system , 'cache_control' : {'type' : 'ephemeral'}}] , **extra) as s :
            for d in s.text_stream :
                text += d
                if first is None and re.search(r'<\|speak\|>\s*\S' , text) : first = time.monotonic() - t
            u = s.get_final_message().usage
        # List price, 5-minute cache writes 1.25x, reads 0.1x
        cost += (u.input_tokens * .1 + (u.cache_creation_input_tokens or 0) * .125 + (u.cache_read_input_tokens or 0) * .01 + u.output_tokens * .5) / 1e6
        out_tokens += u.output_tokens
        waits.append(first or 99)
        msgs.append({'role' : 'assistant' , 'content' : text or '<|speak|>'})
        m = re.fullmatch(r'<\|speak\|>(.*?)<\|hangup\|>\s*(true|false)\s*' , text , re.S | re.I)
        speak , hang = (m.group(1).strip() , m.group(2)) if m else (text , '??')
        bad = []
        if not m : bad.append('FORMAT')
        if re.search(r'[\u0900-\u097F]' , speak) and re.search(r'[A-Za-z]' , speak) : bad.append('MIXED SCRIPT')
        if len(speak.split()) > 30 : bad.append(f'LONG {len(speak.split())}')
        if re.search('शुल्क|वार्षिक|कक्षा|प्रवेश|धन्यवाद|प्रधानाचार्य|किस्त|जानकारी' , speak) : bad.append('BOOKISH')
        if any(speak == re.sub(r'<\|speak\|>|<\|hangup\|>.*' , '' , q['content']).strip() for q in msgs[:-1] if q['role'] == 'assistant') : bad.append('REPEATED')
        flags += [(name , said , b) for b in bad]
        print(f'  P: {said}\n  Priya: {speak}' + ('  [HANGS UP]' if hang.lower() == 'true' else '') + f'   ({first or 0:.2f}s)' + (f'  <<< {bad}' if bad else ''))
        if cost > CAP : sys.exit('cost cap reached')
w = sorted(waits)
print(f'\nturns {len(w)} | first word median {w[len(w)//2]:.2f}s, worst {w[-1]:.2f}s | output tokens {out_tokens} | cached read last {u.cache_read_input_tokens} | cost ${cost:.4f} | flags {flags}')
