!/bin/bash
# simple recon tool - made for learning

target=$1
if [ -z "$target" ]; then
  echo "usage: ./recon.sh example.com"
  exit 1
fi

mkdir -p recon_$target
cd recon_$target

echo "[+] finding subdomains..."
subfinder -d $target -silent > subs1.txt
amass enum -passive -d $target -silent > subs2.txt 2>/dev/null
cat subs1.txt subs2.txt | sort -u > subs.txt
echo "total subdomains: $(wc -l < subs.txt)"

echo "[+] checking live websites..."
httpx -l subs.txt -silent > live.txt 2>/dev/null || httpx-toolkit -l subs.txt -silent > live.txt
echo "live websites: $(wc -l < live.txt)"

echo "[+] scanning ports..."
naabu -l subs.txt -top-ports 100 -silent > ports.txt

echo "[+] checking vulnerabilities..."
nuclei -l live.txt -severity medium,high,critical -silent > vulns.txt

echo "[+] done! check folder: recon_$target"
ls
