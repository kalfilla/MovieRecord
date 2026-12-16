"""Integration test. Use only a disposable PostgreSQL database and test credentials."""
import base64, json, os, ssl, subprocess, sys, tempfile, time, threading
from http.server import HTTPServer,BaseHTTPRequestHandler
from urllib.request import build_opener,ProxyHandler,Request
from urllib.error import HTTPError,URLError
from cryptography.hazmat.primitives import serialization,hashes
from cryptography.hazmat.primitives.asymmetric import padding

def encode(s):
    return base64.urlsafe_b64encode(s).decode().rstrip('=')
def segment(data):
    return encode(json.dumps(data).encode())
def number(n):
    return encode(n.to_bytes((n.bit_length()+7)//8,'big'))
def jwt(user,aud='tv'):
    prefix=segment(dict(alg='RS256',kid='test'))+'.'+segment(dict(sub=user,aud=aud,iss=issuer,exp=int(time.time())+300))
    return prefix+'.'+encode(key.sign(prefix.encode(),padding.PKCS1v15(),hashes.SHA256()))
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.end_headers()
        self.wfile.write(json.dumps(dict(keys=[dict(kty='RSA',kid='test',n=number(pub.n),e=number(pub.e))])).encode())
def call(action,auth='',expected=200,**fields):
    req=Request('http://127.0.0.1:4173/api/tv',json.dumps(dict(action=action,**fields)).encode(),{'Authorization':'Bearer '+auth,'Content-Type':'application/json'})
    try:
        res=opener.open(req,timeout=8)
        assert expected==res.status
        return json.load(res)
    except HTTPError as e:
        if e.code!=expected: raise
def start():
    global app
    app=subprocess.Popen(['java','-Djavax.net.ssl.trustStore=trust.p12','-Djavax.net.ssl.trustStorePassword=changeit','-jar',jar],env={**os.environ,'MR_PUBLIC_URL':'https://example.invalid','OIDC_ISSUER':issuer,'OIDC_AUDIENCE':'tv','OIDC_JWKS':issuer+'/keys'})
    for _ in range(80):
        try:
            call('list',expected=401)
            return
        except URLError:
            time.sleep(.2)
    raise RuntimeError('Startup failed')
opener=build_opener(ProxyHandler({}))
jar=os.path.abspath(sys.argv[1])
assert os.environ['SPRING_DATASOURCE_URL'].startswith('jdbc:postgresql://127.0.0.1:')
with tempfile.TemporaryDirectory() as tmp:
    os.chdir(tmp)
    subprocess.run('openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 1 -subj /CN=localhost -addext subjectAltName=IP:127.0.0.1'.split(),check=True)
    subprocess.run('keytool -importcert -noprompt -file cert.pem -keystore trust.p12 -storepass changeit'.split(),check=True)
    key=serialization.load_pem_private_key(open('key.pem','rb').read(),password=None)
    pub=key.public_key().public_numbers()
    server=HTTPServer(('127.0.0.1',0),Handler)
    issuer='https://127.0.0.1:'+str(server.server_port)
    tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    tls.load_cert_chain('cert.pem','key.pem')
    server.socket=tls.wrap_socket(server.socket,server_side=True)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        start()
        a,b=jwt('alpha'),jwt('beta')
        call('list',jwt('alpha','wrong'),401)
        pair=call('start')
        fields=dict(name='TV',code=pair['code'])
        device=call('link',a,**fields)[0]['id']
        call('link',a,400,**fields)
        assert call('list',b)==[]
        call('remove',b,400,id=device)
        app.terminate();app.wait(20)
        start()
        assert call('list',a)[0]['id']==device
        call('poll',token=pair['token'])
        call('play',a,id=device)
        assert call('poll',token=pair['token'])['command']=='play'
        call('remove',a,id=device)
        call('poll',expected=410,token=pair['token'])
        print('PostgreSQL, JWT, ownership, restart, replay and revocation OK')
    finally:
        app.terminate();app.wait(20)
        server.shutdown()
