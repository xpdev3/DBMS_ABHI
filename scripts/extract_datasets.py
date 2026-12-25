"""Extract the eight SQL seed databases from the supplied content pack."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / "docs/reference/Dbms Universe Implementation Content Pack.md").read_text()
out = ROOT / "public/datasets"
out.mkdir(parents=True, exist_ok=True)
pattern = re.compile(r"### Database (\d+): `([^`]+)`.*?```sql\n(.*?)```", re.S)
count = 0
for number, slug, sql in pattern.findall(source):
    (out / f"{slug}.sql").write_text(sql.strip() + "\n")
    count += 1
    print(f"{number}. {slug}: {len(sql.splitlines())} lines")
if count != 8:
    raise SystemExit(f"Expected 8 databases, found {count}")
