import subprocess,sys,socket,ipaddress,platform,re
from concurrent.futures import ThreadPoolExecutor

def my_ip():
    k=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
    try:
        k.connect(("8.8.8.8",80)); return k.getsockname()[0]
    except: return "127.0.0.1"
    finally: k.close()

me=my_ip()
try:
    n=ipaddress.ip_network(sys.argv[1] if len(sys.argv)>1 else me+"/24",strict=False)
except:
    sys.exit("bad network, try something like 192.168.1.0/24")

c=["ping","-n","1","-w","1000"] if platform.system()=="Windows" else ["ping","-c","1","-W","1"]
ports=[21,22,23,53,80,139,443,445,3389,8080]

def check(ip):
    ip=str(ip)
    if subprocess.run(c+[ip],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode: return
    try: name=socket.gethostbyaddr(ip)[0]
    except: name=""
    op=[]
    for p in ports:
        s=socket.socket(); s.settimeout(0.3)
        if s.connect_ex((ip,p))==0: op.append(p)
        s.close()
    return ip,name,op

print("mapping",n,"...")
with ThreadPoolExecutor(100) as x:
    up=[r for r in x.map(check,n.hosts()) if r]
up.sort(key=lambda r: ipaddress.ip_address(r[0]))

macs={}
try:
    for l in subprocess.run(["arp","-a"],capture_output=True,text=True).stdout.split("\n"):
        i=re.search(r"\d+\.\d+\.\d+\.\d+",l); m=re.search(r"(?:[0-9a-fA-F]{1,2}[:-]){5}[0-9a-fA-F]{1,2}",l)
        if i and m: macs[i[0]]=m[0]
except: pass

print()
print(f"{'IP':16}{'MAC':19}{'NAME':20}OPEN PORTS")
print("-"*75)
for ip,name,op in up:
    mac=macs.get(ip,"-"); ports_txt=",".join(map(str,op)) or "-"
    tag="  (you)" if ip==me else ""
    print(f"{ip:16}{mac:19}{(name or '-')[:19]:20}{ports_txt}{tag}")
print()
print("done,",len(up),"hosts found")
