'''Asks for private company fees several times and checks every amount. python fees.py 8'''
import re , sys , json , pathlib , subprocess
want = {'7.5 million share' : 'eighty' , '1.5 million' : 'twenty' , '25 million' : 'two hundred and fifty' , 'one million only' : 'ten' , 'twelve million' : 'one hundred and twenty' ,
        'Four million two' : 'fifty' , '18 million' : 'one hundred and eighty' , 'thirty five' : 'three hundred and fifty' , '7,500,000' : 'eighty'}
good = bad = 0
for _ in range(int(sys.argv[1]) if len(sys.argv) > 1 else 5) :
    out = subprocess.run([sys.executable , 'test.py' , 'fee-sums'] , capture_output = True , text = True , encoding = 'utf-8').stdout
    for q , a in re.findall(r'^  C: (.*)\n  A: (.*)$' , out , re.M) :
        w = next(v for k , v in want.items() if k in q) ; s = a.lower().replace(' and ' , ' ').replace('-' , ' ') ; w2 = w.replace(' and ' , ' ')
        s = re.sub(r'\w+ million (two|five) hundred thousand' , '' , s)
        amounts = re.findall(r'((?:\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fifteen|eighteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b ?)+)thousand' , s)
        one = ('eleven' if w == 'ten' else w2 + ' one')
        wrong = [x.strip() for x in amounts if x.strip() not in (w2 , one , 'one' , 'ten')]
        ok = not wrong and (w2 in [x.strip() for x in amounts] or one in [x.strip() for x in amounts]) and not re.search(r'fee is \w+ million' , s)
        good += ok ; bad += not ok
        if not ok : print('CHECK' , q , '->' , a[:260])
print('right' , good , 'to check' , bad)

want = {'two hundred million' : 'one hundred thousand' , 'ten million' : 'five thousand' , '300 million' : 'one hundred thousand' , 'seven hundred' : 'one hundred and fifty thousand' , 'two billion' : 'two hundred thousand' , 'with 200 million' : 'two million naira'}
good = bad = 0
for _ in range(int(sys.argv[1]) if len(sys.argv) > 1 else 5) :
    out = subprocess.run([sys.executable , 'test.py' , 'return-sums'] , capture_output = True , text = True , encoding = 'utf-8').stdout
    for q , a in re.findall(r'^  C: (.*)\n  A: (.*)$' , out , re.M) :
        w = next(v for k , v in want.items() if k in q) ; ok = w.replace(' and ' , ' ') in a.lower().replace(' and ' , ' ') ; good += ok ; bad += not ok
        if not ok : print('CHECK' , q , '->' , a[:260])
print('annual returns: right' , good , 'to check' , bad)
