'''
The voicebot's side of a text test run (scripts/webnav-lab/text-run.mts) : the REAL voicebot and tasks code for a
web turn , driven over stdin / stdout , one JSON object per line. No audio , no WebRTC.

  {"op" : "turn" , "snapshot" : {...} , "knowledge" : {...} | null , "mapping" : "running" | "done" | null ,
   "just_mapped" : bool , "text" : "..." , "mode" : "together" | ... , "flow_mode" : "together"}
      → {"page" : <the __page__ the agent gets> , "site" : <the site block>}
  {"op" : "speak" , "text" : "..." , "page" : "..." , "site" : "..." , "heard" : [...] , "allow" : [...] , "grounding" : "log"}
      → {"text" : <what she would say> , "blocked" : [...] , "missing" : [...]}

Run with any Python 3.10+ ; httpx is stubbed when it is not installed (the bridge never fetches).
'''

import importlib.util
import json
import pathlib
import sys
import types

ROOT = pathlib.Path(r'D:\vx\vx-backend-monorepo')
sys.modules.setdefault('httpx' , types.ModuleType('httpx'))

package = types.ModuleType('vbact')
package.__path__ = [str(ROOT / 'voicebot/src/voicebot/actions')]
sys.modules['vbact'] = package


def load(name : str , path : pathlib.Path , package_name : str | None = None) :
    spec = importlib.util.spec_from_file_location(name , path)
    module = importlib.util.module_from_spec(spec)
    if package_name :
        module.__package__ = package_name
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


site_knowledge = load('vbact.site_knowledge_' , ROOT / 'voicebot/src/voicebot/actions/site_knowledge_.py' , 'vbact')
web_context = load('vbact.web_context_' , ROOT / 'voicebot/src/voicebot/actions/web_context_.py' , 'vbact')
speech_guard = load('speech_guard_' , ROOT / 'tasks/src/tasks/actions_/speech_guard_.py')
grounding = load('grounding_' , ROOT / 'tasks/src/tasks/actions_/grounding_.py')


def turn(msg : dict) -> dict :

    ctx = web_context.WebContext()
    ctx.explore_default = msg.get('flow_mode') or 'together'
    snapshot = dict(msg.get('snapshot') or {})
    if msg.get('mode') :
        snapshot['explore'] = msg['mode']
    if msg.get('knowledge_off') :
        snapshot['knowledge'] = False
    ctx.set_snapshot(snapshot)
    ctx.knowledge = msg.get('knowledge')
    ctx.mapping = msg.get('mapping')
    ctx.just_mapped = bool(msg.get('just_mapped'))
    out = ctx.decorate({'user_input' : msg.get('text') or ''})
    return {'page' : out.get('__page__' , '') , 'site' : ctx.site}


def speak(msg : dict) -> dict :

    guard = speech_guard.SpeechGuard(msg.get('allow') or [])
    for line in msg.get('heard') or [] :
        guard.heard_from_caller(line)
    text , blocked = guard.clean(msg.get('text') or '')
    # * As tasks does : the page , the site block , what the caller said , the flow's own text
    sources = [msg.get('page') or '' , msg.get('site') or ''] + list(guard.heard) + list(msg.get('flow_text') or [])
    language = 'hi' if any('\u0900' <= ch <= '\u097f' for ch in text) else 'en'
    grounded , missing = grounding.ground(text , sources , language)
    if msg.get('grounding') == 'enforce' :
        text = grounded
    return {'text' : text , 'blocked' : blocked , 'missing' : missing}


def main() -> None :

    sys.stdout.reconfigure(encoding = 'utf-8')
    sys.stdin.reconfigure(encoding = 'utf-8')
    for line in sys.stdin :
        line = line.strip()
        if not line :
            continue
        try :
            msg = json.loads(line)
            out = turn(msg) if msg.get('op') == 'turn' else speak(msg) if msg.get('op') == 'speak' else {'error' : 'op'}
        except Exception as error :
            out = {'error' : f'{type(error).__name__}: {error}'}
        sys.stdout.write(json.dumps(out , ensure_ascii = False) + '\n')
        sys.stdout.flush()


if __name__ == '__main__' :
    main()
