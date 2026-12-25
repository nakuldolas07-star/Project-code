# logscan.py explained (for total beginners)

## What does it do?
Linux keeps a diary of login activity in a file, usually `/var/log/auth.log`. This program reads that diary and counts things: failed login attempts, which usernames were tried, which IPs they came from, successful logins, and `sudo` (admin) commands.

Only read logs on machines you own or are allowed to check.

## How to run it
    sudo python3 logscan.py
    python3 logscan.py mylog.txt

- Without a filename it reads `/var/log/auth.log`. Reading that file usually needs `sudo`.
- With a filename it reads that file instead.

## The imports
| Code | What it is for |
|---|---|
| `import sys` | Reads what you typed (`sys.argv`) and can quit the program (`sys.exit`) |
| `import re` | **Regular expressions**: searching text for patterns |
| `from collections import Counter` | A tool that counts how many times each thing appears |

## Choosing the file
    fn=sys.argv[1] if len(sys.argv)>1 else "/var/log/auth.log"

This is a one-line **if**: "use the file I typed if there is one, otherwise use the default."
- `sys.argv` is the list of words you typed. `sys.argv[0]` is the script name, so `[1]` is the first thing after it.
- `len(sys.argv)>1` checks whether you typed anything extra.

## Opening the file
    try:
        lines=open(fn,errors="ignore").read().split("\n")
    except:
        sys.exit("cant open "+fn)

- `open(fn)` opens the file. `errors="ignore"` skips odd characters instead of crashing.
- `.read()` loads the whole file as one long piece of text.
- `.split("\n")` cuts that text into a list of lines. `\n` means "new line".
- `try` / `except` means: if opening fails (no file, no permission), print a message and stop.
- `+` joins text together.

## The counters
    bad=Counter(); users=Counter(); inv=Counter(); sudo=Counter(); good=[]

- `Counter()` is an empty tally. Using `counter[key]+=1` adds one to that key's count, and a new key starts at 0.
- `good=[]` is an empty **list** for successful logins, because we want to keep the lines, not count them.
- The semicolons `;` let you put several statements on one line.

## Reading the log line by line
    for l in lines:

This repeats the block below once for every line. `l` holds the current line.

## What is a regex?
A regex is a search pattern. Look at this one:

    r"Failed password for (?:invalid user )?(\S+) from (\S+)"

| Piece | Meaning |
|---|---|
| `r"..."` | The `r` means "raw text": backslashes are kept as-is |
| `Failed password for` | Matches these exact words |
| `(?:invalid user )?` | Optional. The `?` means "this part may or may not be there". `(?:...)` groups it without saving it |
| `(\S+)` | **Capture**: one or more characters that are not spaces. The brackets save whatever matched |
| `from` | Exact word again |
| `(\S+)` | A second capture, here the IP address |

So for this line:

    Failed password for root from 203.0.113.7 port 22 ssh2

the regex captures `root` and `203.0.113.7`.

Some other symbols used:
- `\S` = any non-space character. `\s` = any space.
- `+` = one or more of the previous thing.
- `.*` = any amount of anything (`.` is any character, `*` is "zero or more").
- `(.*)` at the end = capture everything to the end of the line.

## Searching and saving the matches
    m=re.search(r"...",l)
    if m: users[m[1]]+=1; bad[m[2]]+=1

- `re.search(pattern, text)` looks for the pattern anywhere in the line. It returns a **match object** if found, or `None` if not.
- `if m:` is true only when something matched.
- `m[1]` is the first captured piece, `m[2]` the second, and so on. (`m[0]` is the whole match.)
- `;` lets two actions share one line.

The script runs four searches on every line:

| Search finds | Stored in |
|---|---|
| A failed password | `users` (name tried) and `bad` (IP it came from) |
| `Invalid user X from Y` | `inv` |
| `Accepted <method> for <user> from <IP>`: a good login | `good`, as a text line |
| `sudo:` plus `COMMAND=` | `sudo`, as "user ran command" |

## The top function
    def top(title,c):
        print(f"== {title} ==")
        for k,v in c.most_common(5): print("  ",k,"-",v)
        print()

- `def top(...)` creates a reusable function. It is written once and called four times.
- `title` and `c` are the **parameters**: the heading and the counter to show.
- `f"..."` is an **f-string**. `{title}` is replaced by the variable's value.
- `c.most_common(5)` returns the 5 highest counts, biggest first.
- `for k,v in ...` splits each item into its key (`k`, such as an IP) and its count (`v`).

## Printing the results
    print(f"lines: ...")
    top(f"failed logins: {sum(bad.values())} (by IP)",bad)
- `sum(bad.values())` adds up all the failed-login counts.
- `good[-5:]` takes the last 5 items of the list. `-1` means "the last one", so `[-5:]` means "the last five".

## Things to know
- Log formats differ between Linux distributions and versions. If the counts come out empty, open the log and compare its lines with the patterns.
- The script only counts. It does not block anyone. A high "failed logins" count from one IP is a sign to look closer, for example with `fail2ban` or a firewall rule.
- Reading `/var/log/auth.log` needs admin rights, which is why `sudo` is used.
