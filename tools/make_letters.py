#!/usr/bin/env python3
"""生成 26 个字母的 letters.js 和 audio/abc/ 录音。

用法(只能在 Mac 上跑):python3 ~/code/li_desktop/tools/make_letters.py [数据目录]
已有的录音不会重新生成,自己录的可以直接换进去。
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "code/mp3/examples/vocab/build/tfcard/apps/vocab/data"
OUT = ROOT / "audio/abc"

# 字母、音标、例词、中文、图名。例词先用课本里有的,k o v x z 课本没有合适的,另外配
ROWS = """
a|/eɪ/|arm|手臂|arm
b|/biː/|bird|鸟|bird
c|/siː/|coffee|咖啡|coffee
d|/diː/|dad|爸爸|dad
e|/iː/|ear|耳朵|ear
f|/ef/|fish|鱼|fish
g|/dʒiː/|girl|女孩|girl
h|/eɪtʃ/|hand|手|hand
i|/aɪ/|in|在……里面|
j|/dʒeɪ/|jump|跳|
k|/keɪ/|kite|风筝|kite
l|/el/|leg|腿|leg
m|/em/|mum|妈妈|mum
n|/en/|nose|鼻子|nose
o|/əʊ/|orange|橙子|orange
p|/piː/|pencil|铅笔|pencil
q|/kjuː/|quiet|安静|quiet
r|/ɑː/|ruler|尺子|ruler
s|/es/|sofa|沙发|sofa
t|/tiː/|tiger|老虎|tiger
u|/juː/|up|向上|up
v|/viː/|van|小货车|van
w|/ˈdʌb(ə)ljuː/|white|白色|white
x|/eks/|box|盒子|box
y|/waɪ/|yellow|黄色|yellow
z|/zed/|zoo|动物园|zoo
"""

OUT.mkdir(parents=True, exist_ok=True)
letters = []
for row in ROWS.split():
    c, ph, word, cn, pic = row.split("|")
    dst = OUT / f"{c}.wav"
    if not dst.exists():
        # 要给小写:给大写会念成「capital A」。课本用英式音标,z 要念 zed,直接给字母会念成美式的 zee
        text = "zed" if c == "z" else c
        # 语速 80 是最慢一档:比过 5 种声音、3 种语速,这样 b d v 这些开头差别最大
        subprocess.run(["say", "-v", "Samantha", "-r", "80", "--file-format=WAVE", "--data-format=LEI16@22050", "-o", str(dst), "--", text], check=True)
    audio = f"g3/{word}"
    if not (ROOT / "audio" / f"{audio}.wav").exists():
        audio = f"abc/{word}"
        shutil.copyfile(DATA / "audio" / word[0] / f"{word}.wav", ROOT / "audio" / f"{audio}.wav")
    letters.append({"c": c, "ph": ph, "word": word, "cn": cn, "pic": pic, "audio": audio})

(ROOT / "letters.js").write_text(
    "// 由 tools/make_letters.py 生成,不要手改\nconst LETTERS = [\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in letters) + "\n];\n", encoding="utf-8")
print(len(letters), "个字母", len(list(OUT.glob("*.wav"))), "条录音")
