"""Builds workflow.json (St. Edmund's, Priya) from workflow.original.json + part1.md. Local only: nothing is written to the database."""
import json , copy , pathlib
here = pathlib.Path(__file__).parent
wf = json.loads((here / 'workflow.original.json').read_text(encoding = 'utf-8'))
old = wf['nodes']['llm']['parameters']['system_prompt'].replace('\r\n' , '\n')
knowledge = old[old.index('# PART TWO'):]
# The one total callers ask for, so she never has to add up
line = 'Once only: registration 1,000; admission fee 10,000; caution money 5,000, refundable when the child leaves.'
assert knowledge.count(line) == 1
knowledge = knowledge.replace(line , line + ' Together 16,000 rupees, on top of the yearly fee.')
for was , now in (
    ("the child's PEN and APAAR ID;" , "the child's PEN and APAAR ID (Hindi: पेन नंबर और अपार आईडी);") ,
    ('There are no direct admissions to Class ten and twelve, except on transfer or shifting near the school.' ,
     'There are no direct admissions to Class ten and twelve, except on transfer or shifting near the school. This is only for ten and twelve: Class eleven is open for admission like the other classes.') ,
) :
    assert knowledge.count(was) == 1
    knowledge = knowledge.replace(was , now)
p = wf['nodes']['llm']['parameters']
p['system_prompt'] = (here / 'part1.md').read_text(encoding = 'utf-8').rstrip() + '\n\n' + knowledge
p['service'] , p['model'] , p['llm_options'] = 'bedrock' , 'us.anthropic.claude-haiku-5-5' , {'effort' : 'low'}
p['llm_return_type'] = {
    'speak' : {'type' : 'str' , 'description' : "Priya's spoken reply: usually one short sentence that answers what was asked, then stop. English in Roman only if the parent's last message was a full English sentence; otherwise Hindi, all in Devanagari. Money in digits with commas; phone numbers and other numbers as words; no symbols."} ,
    'hangup' : {'type' : 'bool' , 'description' : "true only when the parent clearly said goodbye or that they are leaving, and this is the closing line. ठीक है, अच्छा, ok or thank you alone: false."} ,
}
# The automatic 'जी / अच्छा' before every reply (a separate small model) is gone: Priya opens her own replies
del wf['nodes']['prev_llm'] ; del wf['variables']['conversation_history_prev'] ; wf['ui']['positions'].pop('prev_llm' , None)
wf['nodes']['ask_for_input']['next'] = ['llm' , 'transcription']
wf['nodes']['greeting']['parameters']['out_dict']['speak'] = 'नमस्ते, सेंट एडमंड्स स्कूल से प्रिया बोल रही हूँ, बताइए।'
(here / 'workflow.json').write_text(json.dumps(wf , ensure_ascii = False , indent = 2) , encoding = 'utf-8')
print('prompt chars' , len(old) , '->' , len(p['system_prompt']))
