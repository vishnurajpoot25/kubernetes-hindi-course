"""Har YAML key KEYWORDS.md mein samjhayi gayi hai ya nahi, check karo.
    python3 tools/check_keywords.py
"""
import glob, re, sys
from pathlib import Path
import yaml

ROOT = Path(__file__).resolve().parent.parent
# Hamare apne data/label naam (Kubernetes keyword nahi)
OWN = {"DB_HOST", "DB_PORT", "DB_NAME", "REDIS_HOST", "REDIS_PORT", "CACHE_TTL_SECONDS", "APP_MODE",
       "app.properties", "DB_PASSWORD", "app", "color", "track", "role", "disktype", "gpu"}

glossary = (ROOT / "KEYWORDS.md").read_text()
documented = set(re.findall(r"`([^`]+)`", glossary))
documented |= {w for d in list(documented) for w in re.split(r"[ .:\[\]()=,/+]+", d) if w}
for line in glossary.splitlines():          # table ka pehla column (DaemonSet, Role... plain text mein)
    if line.startswith("| ") and not line.startswith("| Keyword") and not line.startswith("|---"):
        first = line.split("|")[1]
        documented |= set(re.findall(r"[A-Za-z][A-Za-z.]+", first))

keys = {}
def walk(o, f):
    if isinstance(o, dict):
        for k, v in o.items():
            keys.setdefault(str(k), set()).add(f); walk(v, f)
    elif isinstance(o, list):
        for x in o: walk(x, f)

for f in sorted(glob.glob(str(ROOT / "k8s/**/*.yaml"), recursive=True)):
    for d in yaml.safe_load_all(open(f)):
        if d: walk(d, Path(f).relative_to(ROOT).as_posix())

missing = {k: v for k, v in keys.items() if k not in OWN and k not in documented}
print(f"{len(keys)} keys, {len(missing)} missing")
for k, fs in sorted(missing.items()):
    print(f"  {k:35s} {', '.join(sorted(fs))}")
sys.exit(1 if missing else 0)
