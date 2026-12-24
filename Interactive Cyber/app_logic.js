<script>
const DATA = JSON.parse(document.getElementById('app-data').textContent);
const STORAGE_KEY = 'cyber_mastery_hub_v1';
let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"tab":"library","book":"net2027","chId":null,"masteredCh":{},"masteredTools":{},"masteredQs":{},"toolTier":"ALL","qCat":"ALL","fcMode":false,"fcIdx":0}');

function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); updateProgress(); }
function updateProgress() {
  const mC = Object.keys(state.masteredCh).length, mT = Object.keys(state.masteredTools).length, mQ = Object.keys(state.masteredQs).length;
  const total = DATA.chapters.length + DATA.tools.length + DATA.questions.length;
  const pct = total ? Math.round(((mC + mT + mQ) / total) * 100) : 0;
  document.getElementById('prog-text').textContent = pct + '%';
  document.getElementById('prog-fill').style.width = pct + '%';
  document.getElementById('prog-sub').textContent = `${mC}/${DATA.chapters.length} ch · ${mT}/${DATA.tools.length} tools · ${mQ}/${DATA.questions.length} Qs`;
  document.getElementById('b-ch').textContent = DATA.chapters.length;
  document.getElementById('b-tl').textContent = DATA.tools.length;
  document.getElementById('b-qs').textContent = DATA.questions.length;
}
function toggleTheme() { const c = document.documentElement.getAttribute('data-theme'); document.documentElement.setAttribute('data-theme', c === 'dark' ? 'light' : 'dark'); }
function resetProgress() { if (!confirm('Reset all mastered checkboxes?')) return; state.masteredCh = {}; state.masteredTools = {}; state.masteredQs = {}; save(); render(); }
function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll('.nav-btn').forEach((b, i) => b.classList.toggle('active', ['library','tools','interview','quiz','labs','search'][i] === tab));
  save(); render();
}
function onTopSearch(val) { if (val.trim().length >= 2) { state.tab = 'search'; state.searchQuery = val.trim(); render(); } }
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); document.getElementById('global-search-box').focus(); } });
function esc(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function copyText(txt, btn) { navigator.clipboard?.writeText(txt); const o = btn.textContent; btn.textContent = '✓ Copied!'; setTimeout(() => btn.textContent = o, 1200); }

function renderLibrary(el) {
  document.getElementById('view-title').textContent = `Knowledge Library (4 Books · ${DATA.chapters.length} Chapters)`;
  const books = [['net2027','Networking for Hackers 2027'],['redteam','Networking → Security → Red Team'],['trilogy','Cloud, WebApp & Bug Bounty Trilogy'],['guide','Interview & Projects Guide']];
  const bookChs = DATA.chapters.filter(c => c.bookId === state.book);
  if (!state.chId || !bookChs.some(c => c.id === state.chId)) state.chId = bookChs[0]?.id;
  const activeCh = bookChs.find(c => c.id === state.chId) || bookChs[0];
  const isDone = !!state.masteredCh[activeCh.id];
  el.innerHTML = `
    <div class="pill-row">${books.map(([id, label]) => `<button class="pill ${state.book===id?'active':''}" onclick="state.book='${id}';state.chId=null;save();render()">${label}</button>`).join('')}</div>
    <div class="lib-layout">
      <div class="ch-list">${bookChs.map(c => `<div class="ch-item ${c.id===activeCh.id?'active':''}" onclick="state.chId='${c.id}';save();render()"><span>${esc(c.title)}</span><span>${state.masteredCh[c.id]?'✅':''}</span></div>`).join('')}</div>
      <div class="reader">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid var(--border);padding-bottom:12px;margin-bottom:14px;">
          <div><div style="font-size:11px;color:var(--accent);font-weight:700;text-transform:uppercase;">${esc(activeCh.bookTitle)}</div><h2 style="margin:4px 0 0 0;">${esc(activeCh.title)}</h2></div>
          <button class="btn ${isDone?'btn-green':'btn-primary'}" onclick="toggleMasterCh('${activeCh.id}')">${isDone?'✓ Mastered':'Mark Mastered'}</button>
        </div>
        <div>${activeCh.html}</div>
      </div>
    </div>`;
}
function toggleMasterCh(id) { if (state.masteredCh[id]) delete state.masteredCh[id]; else state.masteredCh[id] = true; save(); render(); }

function renderTools(el) {
  document.getElementById('view-title').textContent = 'Interactive Tool Arsenal';
  const tiers = ['ALL', ...new Set(DATA.tools.map(t => t.tier))];
  const q = (state.toolFilter || '').toLowerCase();
  const filtered = DATA.tools.filter(t => (state.toolTier === 'ALL' || t.tier === state.toolTier) && (!q || (t.name+' '+t.why+' '+t.how).toLowerCase().includes(q)));
  el.innerHTML = `
    <div style="display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap;align-items:center;">
      <input class="search-input" style="max-width:320px;" placeholder="Filter tools..." value="${esc(state.toolFilter||'')}" oninput="state.toolFilter=this.value;render()">
      <span style="color:var(--text-muted);font-size:13px;">Showing ${filtered.length} tools</span>
    </div>
    <div class="pill-row">${tiers.map(t => `<button class="pill ${state.toolTier===t?'active':''}" onclick="state.toolTier='${t}';save();render()">${t}</button>`).join('')}</div>
    <div class="grid-2">${filtered.map(t => {
      const done = !!state.masteredTools[t.num];
      return `<div class="card">
        <div style="display:flex;justify-content:space-between;align-items:start;gap:8px;">
          <div><span class="badge">${esc(t.tier)}</span><h3 style="margin:6px 0 4px 0;font-size:16px;">#${t.num} ${esc(t.name)}</h3></div>
          <button class="btn ${done?'btn-green':''}" onclick="toggleTool(${t.num})">${done?'✓':'Master'}</button>
        </div>
        <p style="font-size:13px;margin:6px 0;"><strong>Why:</strong> ${esc(t.why)}</p>
        <p style="font-size:13px;margin:6px 0;"><strong>How:</strong> ${esc(t.how)}</p>
        <p style="font-size:12.5px;color:var(--text-muted);margin:6px 0;"><strong>When:</strong> ${esc(t.when)}</p>
        ${t.cmd ? `<div style="display:flex;gap:6px;align-items:center;margin-top:8px;"><code style="flex:1;padding:5px 8px;background:var(--bg);border:1px solid var(--border);border-radius:5px;font-size:12px;">${esc(t.cmd)}</code><button class="btn" onclick="copyText(${JSON.stringify(t.cmd)}, this)">Copy</button></div>` : ''}
      </div>`;
    }).join('')}</div>`;
}
function toggleTool(num) { if (state.masteredTools[num]) delete state.masteredTools[num]; else state.masteredTools[num] = true; save(); render(); }

function renderInterview(el) {
  document.getElementById('view-title').textContent = `${DATA.questions.length} Interview Questions & Flashcard Arena`;
  const cats = ['ALL', ...new Set(DATA.questions.map(q => q.category))];
  const filtered = DATA.questions.filter(q => state.qCat === 'ALL' || q.category === state.qCat);
  let body = '';
  if (state.fcMode && filtered.length) {
    if (state.fcIdx >= filtered.length) state.fcIdx = 0;
    const cur = filtered[state.fcIdx], done = !!state.masteredQs[cur.id];
    body = `<div class="flashcard"><div>
      <div style="display:flex;justify-content:space-between;align-items:center;"><span class="badge">${esc(cur.source)} · ${esc(cur.category)}</span><span style="font-size:12px;color:var(--text-muted);">Card ${state.fcIdx+1} / ${filtered.length}</span></div>
      <div class="fc-q">${esc(cur.q)}</div>
      <div id="fc-answer" class="fc-a hidden"><p><strong>Pro Answer:</strong> ${esc(cur.a)}</p>${cur.deep?`<p style="color:var(--accent);"><strong>Deep Dive:</strong> ${esc(cur.deep)}</p>`:''}</div>
    </div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px;">
      <button class="btn btn-primary" onclick="document.getElementById('fc-answer').classList.toggle('hidden')">👁️ Reveal / Hide Answer</button>
      <button class="btn ${done?'btn-green':''}" onclick="toggleQ('${cur.id}')">${done?'✓ Known':'Mark Known'}</button>
      <button class="btn" onclick="state.fcIdx=(state.fcIdx-1+${filtered.length})%${filtered.length};render()">← Prev</button>
      <button class="btn" onclick="state.fcIdx=(state.fcIdx+1)%${filtered.length};render()">Next →</button>
    </div></div>`;
  } else {
    body = filtered.slice(0, 80).map(q => {
      const done = !!state.masteredQs[q.id];
      return `<div class="card" style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:start;gap:10px;">
          <div><span class="badge">${esc(q.source)} · ${esc(q.category)}</span><div style="font-weight:700;font-size:14.5px;margin-top:5px;">${esc(q.q)}</div></div>
          <button class="btn ${done?'btn-green':''}" onclick="toggleQ('${q.id}')">${done?'✓ Known':'Master'}</button>
        </div>
        <p style="font-size:13.5px;margin:8px 0 4px 0;">${esc(q.a)}</p>
        ${q.deep?`<p style="font-size:12.5px;color:var(--text-muted);margin:0;"><strong>Pro Tip:</strong> ${esc(q.deep)}</p>`:''}
      </div>`;
    }).join('') + (filtered.length > 80 ? `<p style="color:var(--text-muted)">Showing first 80 of ${filtered.length}. Filter by category or use Flashcard Mode!</p>` : '');
  }
  el.innerHTML = `<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px;flex-wrap:wrap;">
    <button class="btn ${!state.fcMode?'btn-primary':''}" onclick="state.fcMode=false;save();render()">📋 Study List</button>
    <button class="btn ${state.fcMode?'btn-primary':''}" onclick="state.fcMode=true;save();render()">🃏 Flashcard Flip Mode</button>
    <select class="search-input" style="max-width:340px;" onchange="state.qCat=this.value;state.fcIdx=0;save();render()">
      ${cats.map(c => `<option value="${esc(c)}" ${state.qCat===c?'selected':''}>${esc(c)}</option>`).join('')}
    </select></div>${body}`;
}
function toggleQ(id) { if (state.masteredQs[id]) delete state.masteredQs[id]; else state.masteredQs[id] = true; save(); render(); }

const QUIZ = [
  {q:"Which protocol maps an IPv4 address to a MAC address on a local LAN?", opts:["DNS","ARP","ICMP","BGP"], ans:1, exp:"ARP broadcasts 'Who has IP X?' to FF:FF:FF:FF:FF:FF and caches the MAC reply."},
  {q:"What is the default AWS Metadata endpoint used in SSRF attacks?", opts:["127.0.0.1:8080","169.254.169.254","192.168.1.1","10.0.0.1"], ans:1, exp:"169.254.169.254 returns temporary IAM role keys unless IMDSv2 (PUT token) is enforced."},
  {q:"How many usable host IPs are in a /26 subnet?", opts:["64","62","30","126"], ans:1, exp:"2^(32-26) - 2 = 64 - 2 = 62 usable hosts."},
  {q:"Which Nmap scan stops after receiving SYN-ACK by sending RST?", opts:["-sT (Connect)","-sS (SYN Half-Open)","-sU (UDP)","-sn (Ping Sweep)"], ans:1, exp:"-sS never completes the 3-way handshake, making it faster and quieter."},
  {q:"Which cookie flag blocks JavaScript from reading a session cookie?", opts:["Secure","SameSite=Lax","HttpOnly","Domain"], ans:2, exp:"HttpOnly prevents XSS payloads from stealing the cookie via document.cookie."},
  {q:"In Active Directory, what does Kerberoasting target?", opts:["krbtgt account","Service accounts with an SPN","Local Administrator SAM","Guest accounts"], ans:1, exp:"Any domain user can request a TGS for an SPN and crack the service ticket offline."},
  {q:"What HTTP Request Smuggling variant occurs when front-end uses Content-Length and back-end uses Transfer-Encoding?", opts:["TE.CL","CL.TE","TE.TE","H2.H1"], ans:1, exp:"CL.TE = Content-Length front-end, Transfer-Encoding chunked back-end."},
  {q:"Which pivoting tool creates a native TUN network interface on Kali so Nmap works without proxychains?", opts:["Chisel","Socat","Ligolo-ng","Netcat"], ans:2, exp:"Ligolo-ng routes packets natively through a TUN interface."},
  {q:"What is the definitive fix for SQL Injection?", opts:["Blacklisting quotes","WAF rules","Parameterized queries / Prepared statements","Base64 encoding"], ans:2, exp:"Prepared statements separate SQL structure from user data at the driver level."},
  {q:"Which DNS error means the domain exists, but has no record of the requested type?", opts:["NXDOMAIN","SERVFAIL","NODATA","REFUSED"], ans:2, exp:"NXDOMAIN = domain doesn't exist; NODATA = domain exists, requested record type missing."},
];
let quizAnswers = {};
function renderQuiz(el) {
  document.getElementById('view-title').textContent = 'Interactive Mastery Quiz';
  const score = QUIZ.filter((x, i) => quizAnswers[i] === x.ans).length;
  el.innerHTML = `<div class="card" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;"><strong>Live Score: ${score} / ${QUIZ.length}</strong><button class="btn" onclick="quizAnswers={};render()">Reset Quiz</button></div>` +
    QUIZ.map((item, qi) => `<div class="card" style="margin-bottom:12px;"><div style="font-weight:700;margin-bottom:10px;">${qi+1}. ${esc(item.q)}</div>${item.opts.map((opt, oi) => {
      const p = quizAnswers[qi]; let cls = 'quiz-opt';
      if (p !== undefined) { if (oi === item.ans) cls += ' correct'; else if (oi === p) cls += ' wrong'; }
      return `<button class="${cls}" onclick="quizAnswers[${qi}]=${oi};render()">${esc(opt)}</button>`;
    }).join('')}${quizAnswers[qi]!==undefined?`<div style="font-size:13px;color:var(--accent);margin-top:6px;">💡 ${esc(item.exp)}</div>`:''}</div>`).join('');
}

const PORTS = [[21,"TCP","FTP"],[22,"TCP","SSH"],[23,"TCP","Telnet"],[25,"TCP","SMTP"],[53,"UDP/TCP","DNS"],[67,"UDP","DHCP"],[80,"TCP","HTTP"],[88,"TCP/UDP","Kerberos"],[110,"TCP","POP3"],[139,"TCP","NetBIOS"],[143,"TCP","IMAP"],[161,"UDP","SNMP"],[389,"TCP/UDP","LDAP"],[443,"TCP","HTTPS / DoH"],[445,"TCP","SMB"],[853,"TCP","DoT"],[1433,"TCP","MSSQL"],[3306,"TCP","MySQL"],[3389,"TCP","RDP"],[5432,"TCP","PostgreSQL"],[5985,"TCP","WinRM"],[6379,"TCP","Redis"],[8080,"TCP","Alt HTTP / Burp"]];
function calcSubnet(cidr) {
  const m = cidr.trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)\/(\d+)$/);
  if (!m) return '<span style="color:var(--red)">Enter valid IPv4/CIDR like 192.168.1.35/26</span>';
  const oct = [1,2,3,4].map(i=>+m[i]), pre = +m[5];
  if (oct.some(o=>o>255)||pre<0||pre>32) return 'Out of range';
  const ipInt = ((oct[0]<<24)|(oct[1]<<16)|(oct[2]<<8)|oct[3])>>>0, mask = pre===0?0:(0xffffffff<<(32-pre))>>>0;
  const net = (ipInt&mask)>>>0, bcast = (net|(~mask>>>0))>>>0, fmt = n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join('.');
  const total = Math.pow(2, 32-pre), usable = pre>=31?total:total-2;
  return `<table><tr><th>Network ID</th><td><code>${fmt(net)}/${pre}</code></td></tr><tr><th>Mask</th><td><code>${fmt(mask)}</code></td></tr><tr><th>Broadcast</th><td><code>${fmt(bcast)}</code></td></tr><tr><th>Usable</th><td><code>${pre>=31?fmt(net)+' – '+fmt(bcast):fmt(net+1)+' – '+fmt(bcast-1)}</code></td></tr><tr><th>Counts</th><td>${total.toLocaleString()} total / <strong>${usable.toLocaleString()}</strong> usable</td></tr></table>`;
}
function renderLabs(el) {
  document.getElementById('view-title').textContent = 'Interactive Subnetting & Port Labs';
  const curCidr = state.labCidr || '192.168.2.35/29', pf = (state.portFilter || '').toLowerCase();
  el.innerHTML = `<div class="grid-2"><div class="card"><h3>🧮 Live CIDR &amp; Subnet Calculator</h3>
    <div style="display:flex;gap:8px;margin-bottom:10px;"><input class="search-input" value="${esc(curCidr)}" oninput="state.labCidr=this.value;document.getElementById('sub-out').innerHTML=calcSubnet(this.value)"><button class="btn" onclick="state.labCidr='10.0.'+Math.floor(Math.random()*255)+'.'+Math.floor(Math.random()*255)+'/'+(24+Math.floor(Math.random()*6));render()">Random</button></div>
    <div id="sub-out" class="reader" style="padding:0;border:none;max-height:none;">${calcSubnet(curCidr)}</div></div>
    <div class="card"><h3>🔌 Interactive Port Lookup</h3><input class="search-input" style="margin-bottom:10px;width:100%;" placeholder="Search port or service (445, DNS)..." value="${esc(state.portFilter||'')}" oninput="state.portFilter=this.value;render()">
    <div class="reader" style="padding:0;border:none;max-height:340px;"><table><tr><th>Port</th><th>Proto</th><th>Service</th></tr>${PORTS.filter(p=>!pf||(p[0]+' '+p[1]+' '+p[2]).toLowerCase().includes(pf)).map(p=>`<tr><td><code>${p[0]}</code></td><td>${p[1]}</td><td><strong>${p[2]}</strong></td></tr>`).join('')}</table></div></div></div>`;
}

function renderSearch(el) {
  document.getElementById('view-title').textContent = 'Global Search';
  const q = (state.searchQuery || '').toLowerCase();
  if (!q) { el.innerHTML = '<div class="card">Type in the search bar above (<code>Ctrl+K</code>) to search all chapters, tools, and questions.</div>'; return; }
  const chRes = DATA.chapters.filter(c=>(c.title+' '+c.html).toLowerCase().includes(q)).slice(0,15);
  const tlRes = DATA.tools.filter(t=>(t.name+' '+t.why+' '+t.how).toLowerCase().includes(q)).slice(0,15);
  const qRes = DATA.questions.filter(x=>(x.q+' '+x.a+' '+x.deep).toLowerCase().includes(q)).slice(0,20);
  el.innerHTML = `<p style="color:var(--text-muted)">Results for <strong>"${esc(q)}"</strong>: ${chRes.length} chapters · ${tlRes.length} tools · ${qRes.length} Q&As</p>
    <h3>📚 Chapters</h3><div class="grid-3">${chRes.map(c=>`<div class="card" style="cursor:pointer" onclick="state.book='${c.bookId}';state.chId='${c.id}';switchTab('library')"><span class="badge">${esc(c.bookTitle)}</span><div style="font-weight:700;margin-top:6px;">${esc(c.title)}</div></div>`).join('')||'<p>None</p>'}</div>
    <h3>🛠️ Tools</h3><div class="grid-3">${tlRes.map(t=>`<div class="card"><span class="badge">${esc(t.tier)}</span><div style="font-weight:700;margin-top:6px;">#${t.num} ${esc(t.name)}</div><div style="font-size:12.5px;margin-top:4px;">${esc(t.why)}</div></div>`).join('')||'<p>None</p>'}</div>
    <h3>🎯 Interview Q&amp;As</h3>${qRes.map(x=>`<div class="card" style="margin-bottom:8px;"><div style="font-weight:700;">${esc(x.q)}</div><div style="font-size:13px;margin-top:4px;">${esc(x.a)}</div></div>`).join('')||'<p>None</p>'}`;
}

function render() {
  const el = document.getElementById('app-content');
  if (state.tab === 'library') renderLibrary(el);
  else if (state.tab === 'tools') renderTools(el);
  else if (state.tab === 'interview') renderInterview(el);
  else if (state.tab === 'quiz') renderQuiz(el);
  else if (state.tab === 'labs') renderLabs(el);
  else renderSearch(el);
}
updateProgress(); render();
</script>
