import os
d = os.path.dirname(os.path.abspath(__file__))
tpl = open(os.path.join(d, "site_template.html"), "r", encoding="utf-8").read()
data = open(os.path.join(d, "site_data.json"), "r", encoding="utf-8").read()
js = open(os.path.join(d, "app_logic.js"), "r", encoding="utf-8").read()
out = tpl.replace("__DATA_JSON__", data).replace("__APP_JS__", js)
out_path = os.path.join(d, "index.html")
open(out_path, "w", encoding="utf-8").write(out)
print(f"Built {out_path} ({os.path.getsize(out_path):,} bytes)")
