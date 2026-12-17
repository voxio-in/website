"""Claude on Bedrock with nothing but httpx (the AWS SDKs don't install on this laptop). Keys : the standard ~/.aws files."""
import os , re , json , time , hmac , base64 , hashlib , struct , datetime , pathlib , configparser , urllib.parse
import httpx
REGION , MODEL = 'ap-south-1' , 'global.anthropic.claude-haiku-5-5'
HOST = f'bedrock-runtime.{REGION}.amazonaws.com'
http = httpx.Client(timeout = 120)
spent = {'usd' : 0.0}
def keys() :
    p = configparser.ConfigParser() ; p.read(pathlib.Path.home() / '.aws' / 'credentials') ; s = p[os.environ.get('AWS_PROFILE' , 'default')]
    return s['aws_access_key_id'] , s['aws_secret_access_key'] , s.get('aws_session_token')
def signed(path , body) :
    access , secret , token = keys() ; now = datetime.datetime.now(datetime.timezone.utc) ; stamp , day = now.strftime('%Y%m%dT%H%M%SZ') , now.strftime('%Y%m%d')
    head = {'content-type' : 'application/json' , 'host' : HOST , 'x-amz-date' : stamp , **({'x-amz-security-token' : token} if token else {})}
    names = ';'.join(sorted(head)) ; scope = f'{day}/{REGION}/bedrock/aws4_request'
    canon = '\n'.join(['POST' , urllib.parse.quote(path , safe = '/') , ''] + [f'{k}:{head[k]}' for k in sorted(head)] + ['' , names , hashlib.sha256(body).hexdigest()])
    key = ('AWS4' + secret).encode()
    for part in (day , REGION , 'bedrock' , 'aws4_request') : key = hmac.new(key , part.encode() , hashlib.sha256).digest()
    sig = hmac.new(key , f'AWS4-HMAC-SHA256\n{stamp}\n{scope}\n{hashlib.sha256(canon.encode()).hexdigest()}'.encode() , hashlib.sha256).hexdigest()
    return {**head , 'authorization' : f'AWS4-HMAC-SHA256 Credential={access}/{scope}, SignedHeaders={names}, Signature={sig}'}
def bill(u) :
    # List price used in scripts/st-edmunds/test.py : $0.10 in , $0.50 out per million ; cache write 1.25x , read 0.1x
    spent['usd'] += (u.get('input_tokens' , 0) * .1 + (u.get('cache_creation_input_tokens') or 0) * .125 + (u.get('cache_read_input_tokens') or 0) * .01 + u.get('output_tokens' , 0) * .5) / 1e6
def stream(system , messages , schema = None , max_tokens = 1024 , effort = 'low' , model = MODEL) :
    """Yields (seconds , text piece) ; the last item is (seconds , usage dict)."""
    out = {'effort' : effort , **({'format' : {'type' : 'json_schema' , 'schema' : schema}} if schema else {})}
    body = json.dumps({'anthropic_version' : 'bedrock-2023-05-31' , 'max_tokens' : max_tokens , 'output_config' : out , 'messages' : messages ,
                       'system' : [{'type' : 'text' , 'text' : system , 'cache_control' : {'type' : 'ephemeral'}}]}).encode()
    path = f'/model/{urllib.parse.quote(model , safe = "")}/invoke-with-response-stream'
    t , usage , buf = time.monotonic() , {} , b''
    with http.stream('POST' , f'https://{HOST}{path}' , content = body , headers = signed(path , body)) as r :
        if r.status_code != 200 : raise RuntimeError(f'{r.status_code} {r.read()[:500]}')
        for piece in r.iter_raw() :
            buf += piece
            while len(buf) >= 12 and len(buf) >= (n := struct.unpack('>I' , buf[:4])[0]) :
                h = struct.unpack('>I' , buf[4:8])[0] ; data , buf = buf[12 + h : n - 4] , buf[n:]
                d = json.loads(data or b'{}')
                if 'bytes' not in d : raise RuntimeError(str(d)[:300])
                e = json.loads(base64.b64decode(d['bytes']))
                if e['type'] == 'message_start' : usage.update(e['message']['usage'])
                elif e['type'] == 'content_block_delta' and e['delta'].get('type') == 'text_delta' : yield time.monotonic() - t , e['delta']['text']
                elif e['type'] == 'message_delta' : usage.update({k : v for k , v in e['usage'].items() if v}) ; usage['stop'] = e['delta'].get('stop_reason')
    bill(usage) ; yield time.monotonic() - t , usage
def ask(system , user , **kw) :
    *parts , (_ , usage) = stream(system , [{'role' : 'user' , 'content' : user}] , **kw)
    if usage.get('stop') != 'end_turn' : print('!! stop' , usage.get('stop'))
    return ''.join(p for _ , p in parts)
if __name__ == '__main__' :
    for _ in range(3) :
        items = list(stream('Be brief.' , [{'role' : 'user' , 'content' : 'Say hello in Nigerian Pidgin, five words.'}]))
        print(round(items[0][0] , 2) , ''.join(p for _ , p in items[:-1]) , items[-1])
