#!/usr/bin/env python3
"""从「轻松背词」的数据目录导入单词和录音,生成 words.js 和 audio/g3/。

用法:python3 ~/code/li_desktop/tools/import_words.py [数据目录]
"""
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "code/mp3/examples/vocab/build/tfcard/apps/vocab/data"

# 数据目录里这几条念错了,audio/g3/ 里的已重新合成,不能盖回去:
# i 念成「capital I」(改用 eye),our 念成 are(改用 hour),be 多念了两个 or(改用「be, am, is, are」)
FIXED = {"i", "our", "be_am_is_are"}

units = []
for line in open(DATA / "books/jk-primary-g3-s1.tsv", encoding="utf-8"):
    p = line.rstrip("\n").split("\t")
    if p[0] == "@unit":
        units.append({"name": p[1], "words": []})
        continue
    slug = p[4]
    dst = ROOT / "audio/g3" / f"{slug}.wav"
    if slug not in FIXED or not dst.exists():
        shutil.copyfile(DATA / "audio" / slug[0] / f"{slug}.wav", dst)
    units[-1]["words"].append({"en": p[0], "ph": p[1], "cn": p[2], "audio": slug})

rows = ",\n".join(json.dumps(u, ensure_ascii=False) for u in units)
(ROOT / "words.js").write_text(
    "// 由 tools/import_words.py 生成,不要手改\nconst UNITS = [\n" + rows + "\n];\n", encoding="utf-8")
print([(u["name"], len(u["words"])) for u in units], sum(len(u["words"]) for u in units))
