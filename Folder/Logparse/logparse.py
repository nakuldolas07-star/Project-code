import sys,re
from collections import Counter

fn=sys.argv[1] if len(sys.argv)>1 else "/var/log/auth.log"
try:
    lines=open(fn,errors="ignore").read().split("\n")
except:
    sys.exit("cant open "+fn)

bad=Counter(); users=Counter(); inv=Counter(); sudo=Counter(); good=[]

for l in lines:
    m=re.search(r"Failed password for (?:invalid user )?(\S+) from (\S+)",l)
    if m: users[m[1]]+=1; bad[m[2]]+=1
    m=re.search(r"Invalid user (\S+) from (\S+)",l)
    if m: inv[m[1]]+=1
    m=re.search(r"Accepted (\S+) for (\S+) from (\S+)",l)
    if m: good.append(f"{l[:15]}  {m[2]} from {m[3]} ({m[1]})")
    m=re.search(r"sudo:\s+(\S+) : .*COMMAND=(.*)",l)
    if m: sudo[f"{m[1]}  ran  {m[2]}"]+=1

def top(title,c):
    print(f"== {title} ==")
    for k,v in c.most_common(5): print("  ",k,"-",v)
    print()

print("file:",fn)
print("lines:",len(lines),"\n")
top(f"failed logins: {sum(bad.values())} (by IP)",bad)
top("usernames they tried",users)
top("invalid users",inv)
print(f"== good logins: {len(good)} (last 5) ==")
for g in good[-5:]: print("  ",g)
print()
top("sudo stuff",sudo)
