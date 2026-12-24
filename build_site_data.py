import html
import json
import os
import re
import sys

SRC_DIR = r"C:\Users\Nakul\Downloads\cyber scuirty knowlegae"
OUT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_HTML = os.path.join(OUT_DIR, "index.html")

sys.path.insert(0, r"C:\Users\Nakul\.gemini\antigravity\scratch\elite-interview-master-pdf")
import part_interview_bank_a1
import part_interview_bank_a2
import part_interview_bank_b
import part_whiteboard_labs


def md_inline(text: str) -> str:
    s = html.escape(text)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", s)
    return s


def md_to_html(md_text: str) -> str:
    lines = md_text.splitlines()
    out = []
    in_code = False
    in_ul = False
    in_ol = False
    in_table = False

    def close_all():
        nonlocal in_ul, in_ol, in_table
        if in_ul:
            out.append("</ul>")
            in_ul = False
        if in_ol:
            out.append("</ol>")
            in_ol = False
        if in_table:
            out.append("</table>")
            in_table = False

    for line in lines:
        st = line.strip()
        if st.startswith("```"):
            close_all()
            if not in_code:
                out.append("<pre><code>")
                in_code = True
            else:
                out.append("</code></pre>")
                in_code = False
            continue
        if in_code:
            out.append(html.escape(line))
            continue
        if not st or st == "---":
            close_all()
            continue
        hm = re.match(r"^(#{1,4})\s+(.*)", st)
        if hm:
            close_all()
            lvl = min(len(hm.group(1)) + 1, 5)
            out.append(f"<h{lvl}>{md_inline(hm.group(2))}</h{lvl}>")
            continue
        if st.startswith("|") and st.endswith("|"):
            cells = [c.strip() for c in st.strip("|").split("|")]
            if all(re.match(r"^[-:]+$", c) for c in cells):
                continue
            if not in_table:
                close_all()
                out.append("<table>")
                in_table = True
                out.append("<tr>" + "".join(f"<th>{md_inline(c)}</th>" for c in cells) + "</tr>")
            else:
                out.append("<tr>" + "".join(f"<td>{md_inline(c)}</td>" for c in cells) + "</tr>")
            continue
        elif in_table:
            close_all()
        um = re.match(r"^[-*]\s+(.*)", st)
        if um:
            if in_ol:
                out.append("</ol>")
                in_ol = False
            if not in_ul:
                out.append("<ul>")
                in_ul = True
            out.append(f"<li>{md_inline(um.group(1))}</li>")
            continue
        om = re.match(r"^\d+\.\s+(.*)", st)
        if om:
            if in_ul:
                out.append("</ul>")
                in_ul = False
            if not in_ol:
                out.append("<ol>")
                in_ol = True
            out.append(f"<li>{md_inline(om.group(1))}</li>")
            continue
        close_all()
        if st.startswith(">"):
            out.append(f"<blockquote>{md_inline(st.lstrip('> ').strip())}</blockquote>")
        else:
            out.append(f"<p>{md_inline(st)}</p>")
    close_all()
    if in_code:
        out.append("</code></pre>")
    return "\n".join(out)


def parse_md_chapters(filepath: str, book_id: str, book_title: str):
    raw = open(filepath, "r", encoding="utf-8").read()
    # Split on ## or ### Chapter / PART / Project headings
    chunks = re.split(r"(?=^##\s+)", raw, flags=re.MULTILINE)
    if len(chunks) <= 2:
        chunks = re.split(r"(?=^###\s+)", raw, flags=re.MULTILINE)
    chapters = []
    for idx, ch in enumerate(chunks):
        ch = ch.strip()
        if not ch:
            continue
        first_line = ch.splitlines()[0].lstrip("# ").strip()
        chapters.append({
            "id": f"{book_id}-c{idx}",
            "bookId": book_id,
            "bookTitle": book_title,
            "title": first_line[:95],
            "html": md_to_html(ch),
        })
    return chapters


def load_networking_book():
    nb_path = r"C:\Users\Nakul\.gemini\antigravity\scratch\networking-for-hackers-2027-notes\Networking_for_Hackers_2027_Knowledge_Book.html"
    if not os.path.exists(nb_path):
        return []
    raw = open(nb_path, "r", encoding="utf-8").read()
    secs = re.findall(r"<section class='chapter' id='(.*?)'>(.*?)</section>", raw, flags=re.DOTALL)
    chapters = []
    for cid, body in secs:
        tm = re.search(r"<h2>(.*?)</h2>", body)
        title = html.unescape(tm.group(1)) if tm else cid
        chapters.append({
            "id": f"net2027-{cid}",
            "bookId": "net2027",
            "bookTitle": "Networking for Hackers 2027 (14-Part Guide)",
            "title": title,
            "html": body,
        })
    return chapters


def load_100_tools():
    raw = open(os.path.join(SRC_DIR, "htb_noob_to_omniscient_100_tools.md"), "r", encoding="utf-8").read()
    sections = re.split(r"(?=^## TIER \d+)", raw, flags=re.MULTILINE)
    tools = []
    for sec in sections:
        m = re.match(r"^## (TIER \d+) — (.*?)\n(.*)", sec, flags=re.DOTALL)
        if not m:
            continue
        tier, tier_desc, body = m.groups()
        for line in body.splitlines():
            tm = re.match(r"^(\d+)\.\s+\*\*(.*?)\*\*\s+[—-]\s+(.*)", line.strip())
            if not tm:
                continue
            num, name, desc = tm.groups()
            why = re.search(r"Why:\s*(.*?)(?=How:|When:|$)", desc)
            how = re.search(r"How:\s*(.*?)(?=When:|$)", desc)
            when = re.search(r"When:\s*(.*)", desc)
            cmd_m = re.search(r"`([^`]+)`", how.group(1) if how else desc)
            tools.append({
                "num": int(num),
                "tier": tier,
                "tierDesc": tier_desc,
                "name": name,
                "why": why.group(1).strip() if why else desc,
                "how": how.group(1).strip() if how else "",
                "when": when.group(1).strip() if when else "",
                "cmd": cmd_m.group(1) if cmd_m else "",
            })
    return tools


def load_all_questions():
    qs = []
    # 1. Elite 200
    raw = open(os.path.join(SRC_DIR, "Elite_200_Answer_Key.md"), "r", encoding="utf-8").read()
    cur_sec = "Network & Infrastructure Security"
    cur_num, cur_q, cur_a = None, None, []

    def flush():
        if cur_num is not None:
            qs.append({
                "id": f"e-{cur_num}",
                "source": "Elite 200",
                "category": cur_sec,
                "q": f"Q{cur_num}. {cur_q}",
                "a": " ".join(cur_a).strip(),
                "deep": "Explain the underlying protocol/code mechanism, give a concrete real-world example, and state the mitigation.",
            })

    for line in raw.splitlines():
        s = line.strip()
        if s.startswith("### ") and not s.startswith("### Companion"):
            flush()
            cur_num, cur_q, cur_a = None, None, []
            cur_sec = s.lstrip("# ").strip()
            continue
        qm = re.match(r"^\*\*(\d+)\.\s+(.*?)\*\*\s*$", s)
        if qm:
            flush()
            cur_num, cur_q, cur_a = qm.group(1), qm.group(2), []
            continue
        if cur_num is not None and s and s != "---":
            cur_a.append(s)
    flush()

    # 2. Interview questions.txt sections
    for sec_title, items in (
        part_interview_bank_a1.SECTIONS_1_TO_5
        + part_interview_bank_a2.SECTIONS_6_TO_7
        + part_interview_bank_b.SECTIONS_8_TO_19
    ):
        for num, q, ans, deep, edge in items:
            qs.append({
                "id": f"b-{len(qs)+1}",
                "source": "Interview Bank",
                "category": sec_title,
                "q": f"{num} {q}",
                "a": re.sub(r"<[^>]+>", "", ans),
                "deep": re.sub(r"<[^>]+>", "", (deep + " " + edge).strip()),
            })

    # 3. Whiteboard Labs
    for num, q, ans, deep, edge in part_whiteboard_labs.WHITEBOARD_ITEMS:
        qs.append({
            "id": f"w-{num}",
            "source": "Whiteboard Labs",
            "category": "Senior Whiteboard & Triage",
            "q": f"{num} {q}",
            "a": re.sub(r"<[^>]+>", "", ans),
            "deep": re.sub(r"<[^>]+>", "", (deep + " " + edge).strip()),
        })
    return qs


def main():
    chapters = []
    chapters.extend(load_networking_book())
    chapters.extend(parse_md_chapters(os.path.join(SRC_DIR, "networking_security_redteam_book.md"), "redteam", "Networking → Security → Red Team Book"))
    chapters.extend(parse_md_chapters(os.path.join(SRC_DIR, "cloud_webapp_bugbounty_trilogy.md"), "trilogy", "Cloud, WebApp & Bug Bounty Trilogy"))
    chapters.extend(parse_md_chapters(os.path.join(SRC_DIR, "Cybersecurity_Interview_Guide.md"), "guide", "Cybersecurity Interview & Projects Guide"))

    tools = load_100_tools()
    questions = load_all_questions()

    data_json = json.dumps({
        "chapters": chapters,
        "tools": tools,
        "questions": questions,
    }, ensure_ascii=False)
    # Prevent </script> injection in JSON
    data_json = data_json.replace("</", "<\\/")

    print(f"Loaded {len(chapters)} chapters, {len(tools)} tools, {len(questions)} questions.")
    with open(os.path.join(OUT_DIR, "site_data.json"), "w", encoding="utf-8") as f:
        f.write(data_json)


if __name__ == "__main__":
    main()
