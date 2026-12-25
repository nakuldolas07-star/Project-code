# netscan

A small Python tool that scans your local network and lists the devices it finds, with their IP address, MAC address, name, and open ports.

```
IP              MAC                NAME               OPEN PORTS
---------------------------------------------------------------------------
192.168.1.1     00-14-22-01-23-45  router.local       53,80,443
192.168.1.20    3c:52:82:aa:bb:cc  -                  22
192.168.1.57    a4:5e:60:11:22:33  mylaptop           445  (you)

done, 3 hosts found
```

*(Example output. Your results will differ.)*

## Features

- Finds live devices with a ping sweep
- Looks up device names via reverse DNS
- Checks 10 common ports per device
- Reads MAC addresses from the system's ARP table
- Automatically detects your IP and subnet when no network is given
- Works on Windows, Linux, and macOS, using only the Python standard library

## Requirements

- Python 3.8 or newer
- The `ping` command (built into all major systems)
- `arp` for MAC addresses (optional; the MAC column shows `-` without it)

No packages need to be installed with `pip`.

## Usage

Scan your own network (detected automatically):

```bash
python3 netscan.py
```

Scan a specific network:

```bash
python3 netscan.py 192.168.1.0/24
```

On Windows, use `python` instead of `python3`.

## How it works

1. Finds your IP address and builds the network range.
2. Pings every address in the range at the same time (up to 100 at once).
3. For each device that replies, looks up its name and tests 10 common ports.
4. Reads the system's ARP table to match IPs with MAC addresses.
5. Prints a sorted table.

See [`netscan_explained.md`](netscan_explained.md) for a line-by-line explanation.

## Legal and ethical use

Only scan networks you own or have explicit permission to test. Port scanning someone else's network can be illegal in many countries.

## Uploading to GitHub

1. Create a new repository on [github.com](https://github.com) (click **New**). Leave "Add a README" unchecked.
2. In a terminal, go to the folder containing these files and run:

```bash
git init
git add netscan.py netscan_explained.md README.md
git commit -m "Add netscan network scanner"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/netscan.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. If Git asks you to log in, use a personal access token from GitHub's Settings page as the password.

## License

MIT (or choose another license on GitHub when creating the repository).
