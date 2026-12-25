# Simple Recon Tool

A small Bash script for learning recon automation. Finds subdomains, checks live websites, scans common ports, and runs a basic vulnerability scan.

> For educational use only. Only scan domains you own or have written permission to test.

## What it does
1. **Subdomain discovery** - `subfinder` + `amass`
2. **Live host check** - `httpx`
3. **Port scan** - `naabu` (top 100 ports)
4. **Vulnerability scan** - `nuclei` (medium / high / critical)

## Requirements
- Linux (Kali recommended)
- Tools: `subfinder`, `amass`, `httpx`, `naabu`, `nuclei`

### Install tools
```bash
# Kali / Debian
sudo apt update
sudo apt install subfinder amass httpx-toolkit naabu nuclei -y

# Or with Go (any Linux)
go install -v github.com/projectdiscovery/subfinder/v2/cmd/subfinder@latest
go install -v github.com/projectdiscovery/httpx/cmd/httpx@latest
go install -v github.com/projectdiscovery/naabu/v2/cmd/naabu@latest
go install -v github.com/projectdiscovery/nuclei/v3/cmd/nuclei@latest
```

## Usage
```bash
chmod +x recon.sh
./recon.sh example.com
```

## Output
Results are saved in `recon_example.com/`:
```
recon_example.com/
├── subs.txt    # all unique subdomains
├── live.txt    # live websites
├── ports.txt   # open ports
└── vulns.txt   # vulnerabilities found
```

## Example
```bash
$ ./recon.sh example.com
[+] finding subdomains...
total subdomains: 42
[+] checking live websites...
live websites: 18
[+] scanning ports...
[+] checking vulnerabilities...
[+] done! check folder: recon_example.com
```


## Disclaimer
This project is for learning cybersecurity. The author is not responsible for misuse.
