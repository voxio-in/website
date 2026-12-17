"""Builds workflow.json (CAC helpline, Amaka) from facts.md (what she knows) + talk.md (how she talks , each rule once) , in the same shape as the St. Edmund's flow. Local only: nothing is written to the database."""
import json , pathlib
here = pathlib.Path(__file__).parent
GREETING = "Good day, you're through to the CAC helpline. All our executives are offline right now, so I'm Amaka, your AI assistant, and I'll help you until they're back tomorrow at ten a.m. How may I help you?"
prompt = '\n\n'.join((here / f).read_text(encoding = 'utf-8').strip() for f in ('facts.md' , 'talk.md'))
assert GREETING in prompt
# Small sounds people make while listening : they must not cut Amaka off
LISTENING = ['yes' , 'yes sir' , 'yes ma' , 'yeah' , 'okay' , 'ok' , 'okay ma' , 'ok ma' , 'okay sir' , 'mm' , 'mm-hmm' , 'mhm' , 'uh-huh' , 'hmm' , 'right' , 'i see' , 'got it' , 'sure' , 'alright' , 'all right' ,
             'alright ma' , 'ehn' , 'eh' , 'ehen' , 'eh-hen' , 'oh' , 'ah' , 'oya' , 'na so' , 'i dey hear' , 'i hear' , 'i hear you' , 'true' , 'correct' , 'no wahala' , 'no problem']
ignore = [w + end for base in LISTENING for w in (base , base[0].upper() + base[1:]) for end in ('' , '.' , ',')]
wf = {
    'variables' : {'speak' : {'type' : 'str'} , 'hangup' : {'type' : 'bool' , 'default' : False} , 'user_input' : {'type' : 'str'} , 'conversation_history' : {'type' : 'list' , 'default' : []}} ,
    'start_node' : 'greeting' ,
    'nodes' : {
        'greeting' : {'type' : 'out' , 'parameters' : {'out_dict' : {'speak' : GREETING} , 'interruption_type' : 'no' , 'interruption_metadata' : {}} , 'next' : 'ask_for_input'} ,
        'llm' : {
            'type' : 'llm-streaming' ,
            'parameters' : {
                'model' : 'global.anthropic.claude-haiku-5-5' , 'service' : 'bedrock' , 'history_key' : 'conversation_history' , 'system_prompt' : prompt ,
                'input_variables' : {'user_input' : {'type' : 'str' , 'description' : 'What the caller just said.'}} ,
                'llm_return_type' : {
                    'speak' : {'type' : 'str' , 'description' : "Amaka's spoken reply, the way a warm person talks on the phone: a few words for the person when it fits, then one main point. Fifteen to thirty words. Most replies end on a plain sentence, not a question. All in Nigerian Pidgin if the caller has been speaking Pidgin, otherwise all in English. Every number, amount, email and website in spoken words; no symbols or digits."} ,
                    'hangup' : {'type' : 'bool' , 'description' : 'true only when the caller clearly said goodbye or that they are done, and this is the closing line. Okay, alright or thank you alone: false.'} ,
                } ,
                'prompt_template' : 'base_llm' , 'interruption_type' : 'full' ,
                'interruption_metadata' : {'ignore-words' : ignore , 'min-interruption-delay' : 15 , 'min-interruption-debounce' : 2} ,
                'llm_options' : {'region' : 'ap-south-1' , 'effort' : 'low'} ,
            } ,
            'next' : ['response' , 'ask_for_input'] ,
        } ,
        'response' : {'type' : 'out' , 'parameters' : {'variables' : ['speak' , 'hangup'] , 'interruption_type' : 'no' , 'interruption_metadata' : {}}} ,
        'ask_for_input' : {'type' : 'input' , 'parameters' : {'input_variables' : {'user_input' : 'str'}} , 'next' : ['llm' , 'transcription']} ,
        'transcription' : {'type' : 'out' , 'parameters' : {'variables' : ['user_input'] , 'interruption_type' : 'no' , 'interruption_metadata' : {}}} ,
    } ,
    'ui' : {'positions' : {'greeting' : {'x' : -311 , 'y' : 162} , 'llm' : {'x' : 848 , 'y' : 462} , 'response' : {'x' : 1252 , 'y' : 462} , 'ask_for_input' : {'x' : 171 , 'y' : 181} , 'transcription' : {'x' : 848 , 'y' : 40}} , 'edgeStyle' : 'step'} ,
}
(here / 'workflow.json').write_text(json.dumps(wf , ensure_ascii = False , indent = 2) , encoding = 'utf-8')
print('prompt words' , len(prompt.split()) , 'characters' , len(prompt))
