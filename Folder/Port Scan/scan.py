import socket,sys
from concurrent.futures import ThreadPoolExecutor

if len(sys.argv)<2: sys.exit("use it like: python scan.py 127.0.0.1 1 1024")
t=sys.argv[1]
s=int(sys.argv[2]) if len(sys.argv)>2 else 1
e=int(sys.argv[3]) if len(sys.argv)>3 else 1024
try: ip=socket.gethostbyname(t)
except: sys.exit("cant find that host")

def scan(p):
    k=socket.socket(); k.settimeout(1)
    if k.connect_ex((ip,p))!=0:
        k.close(); return
    b=b""
    try: b=k.recv(1024)
    except: pass
    if not b:
        try: k.send(b"HEAD / HTTP/1.0\r\n\r\n"); b=k.recv(1024)
        except: pass
    k.close()
    return p,b.decode(errors="ignore").split("\n")[0].strip()

print("scanning",ip,"ports",s,"to",e)
with ThreadPoolExecutor(100) as x:
    found=sorted(r for r in x.map(scan,range(s,e+1)) if r)
for p,b in found: print("[+]",p,"open  ",b)
print("done,",len(found),"open")
