import sys,os,socket,ipaddress
from concurrent.futures import ThreadPoolExecutor

try:
    net=ipaddress.ip_network(sys.argv[1],strict=False)
except:
    sys.exit("use it like: python sweep.py 192.168.1.0/24")

opt={"win32":'-n 1 -w 1000 %s | find "TTL="',"darwin":"-c 1 -W 1000 %s"}.get(sys.platform,"-c 1 -W 1 %s")
cmd="ping "+opt+" >"+os.devnull+" 2>&1"

def check(ip):
    if os.system(cmd%ip)==0:
        try:
            return ip,socket.gethostbyaddr(str(ip))[0]
        except:
            return ip,""

print("sweeping",net,"...")
up=[r for r in ThreadPoolExecutor(100).map(check,net.hosts()) if r]
for ip,name in up:
    print("[+]",ip,"is up  ",name)
print("done,",len(up),"hosts up")
