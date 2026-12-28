#!/usr/bin/env python3
"""生成一年级拼音的数据 pinyin.js 和录音 audio/py/(只能在 Mac 上跑,要装 numpy)。

用法:python3 ~/code/li_desktop/tools/make_pinyin.py
已经有的录音不会重新生成,换成自己录的也不会被盖掉;要重新合成就先删掉那条。

Mac 的声音不会直接念拼音,借同音字来念:b 念「玻」。课本上声母、韵母都念第一声,
优先选第一声的字(用音高核对过);f c t n l r 找不到第一声的字,只能用 佛 呲 特 讷 勒 日,声调不平。
"""
import json
import subprocess
import tempfile
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "audio/py"
SM, YM, ZT = "声母", "韵母", "整体认读"

# 每课:[拼音, 借哪个字念, 例词, 例词拼音, 配图]。例词是自己配的,不是课本原词
LESSONS = [
    ("a o e", YM, [("a", "阿", "阿姨", "ā yí", ""), ("o", "噢", "公鸡喔喔叫", "gōng jī wō wō jiào", ""), ("e", "婀", "大鹅", "dà é", "")]),
    ("i u ü", YM, [("i", "衣", "衣服", "yī fu", ""), ("u", "屋", "乌鸦", "wū yā", ""), ("ü", "迂", "小鱼", "xiǎo yú", "fish")]),
    ("b p m f", SM, [("b", "玻", "爸爸", "bà ba", "dad"), ("p", "坡", "爬山", "pá shān", "mountain"), ("m", "摸", "妈妈", "mā ma", "mum"), ("f", "佛", "飞机", "fēi jī", "")]),
    ("d t n l", SM, [("d", "嘚", "弟弟", "dì di", "boy"), ("t", "特", "太阳", "tài yáng", "sun"), ("n", "讷", "奶牛", "nǎi niú", "cow"), ("l", "勒", "老虎", "lǎo hǔ", "tiger")]),
    ("g k h", SM, [("g", "哥", "哥哥", "gē ge", "boy"), ("k", "科", "开门", "kāi mén", "door"), ("h", "喝", "猴子", "hóu zi", "monkey")]),
    ("j q x", SM, [("j", "基", "鸡蛋", "jī dàn", ""), ("q", "欺", "汽车", "qì chē", ""), ("x", "希", "西瓜", "xī guā", "")]),
    ("z c s", SM, [("z", "资", "足球", "zú qiú", ""), ("c", "呲", "草地", "cǎo dì", ""), ("s", "思", "松树", "sōng shù", "tree"),
                   ("zi", "资", "写字", "xiě zì", "write"), ("ci", "呲", "刺猬", "cì wei", ""), ("si", "思", "四个", "sì gè", "four")]),
    ("zh ch sh r", SM, [("zh", "知", "竹子", "zhú zi", ""), ("ch", "吃", "虫子", "chóng zi", "worm"), ("sh", "诗", "山羊", "shān yáng", "sheep"), ("r", "日", "热水", "rè shuǐ", ""),
                        ("zhi", "知", "蜘蛛", "zhī zhū", ""), ("chi", "吃", "尺子", "chǐ zi", "ruler"), ("shi", "诗", "石头", "shí tou", "stone"), ("ri", "日", "日出", "rì chū", "morning")]),
    ("y w", SM, [("y", "衣", "牙齿", "yá chǐ", "tooth"), ("w", "屋", "娃娃", "wá wa", ""),
                 ("yi", "衣", "椅子", "yǐ zi", ""), ("wu", "屋", "五个", "wǔ gè", "five"), ("yu", "迂", "下雨", "xià yǔ", "rain")]),
    ("ai ei ui", YM, [("ai", "哀", "爱心", "ài xīn", "heart"), ("ei", "诶", "飞鸟", "fēi niǎo", "bird"), ("ui", "威", "喝水", "hē shuǐ", "water")]),
    ("ao ou iu", YM, [("ao", "凹", "书包", "shū bāo", ""), ("ou", "欧", "小狗", "xiǎo gǒu", ""), ("iu", "优", "皮球", "pí qiú", "")]),
    ("ie üe er", YM, [("ie", "耶", "蝴蝶", "hú dié", ""), ("üe", "约", "下雪", "xià xuě", ""), ("er", "儿", "耳朵", "ěr duo", "ear"),
                      ("ye", "耶", "叶子", "yè zi", "leaf"), ("yue", "约", "月亮", "yuè liang", "moon")]),
    ("an en in un ün", YM, [("an", "安", "雨伞", "yǔ sǎn", ""), ("en", "恩", "大门", "dà mén", "door"), ("in", "因", "树林", "shù lín", "tree"), ("un", "温", "春天", "chūn tiān", ""), ("ün", "氲", "裙子", "qún zi", ""),
                            ("yuan", "冤", "公园", "gōng yuán", ""), ("yin", "因", "音乐", "yīn yuè", ""), ("yun", "氲", "白云", "bái yún", "cloud")]),
    ("ang eng ing ong", YM, [("ang", "肮", "螃蟹", "páng xiè", ""), ("eng", "亨", "台灯", "tái dēng", ""), ("ing", "英", "星星", "xīng xing", "star"), ("ong", "轰", "闹钟", "nào zhōng", ""),
                             ("ying", "英", "老鹰", "lǎo yīng", "")]),
]
ZHENGTI = "zhi chi shi ri zi ci si yi wu yu ye yue yuan yin yun ying".split()
CUT_H = ["eng", "ong"]  # 没有单独的字,从 hēng / hōng 里切掉开头的 h


def voiced_start(x):
    """第一段有音高的地方(毫秒级),h 是气流声,没有音高"""
    run = 0
    for i in range(0, len(x) - 640, 80):
        w = x[i : i + 640] - x[i : i + 640].mean()
        ok = False
        if np.sqrt((w * w).mean()) > 400:
            a = np.correlate(w, w, "full")[639:]
            ok = a[40:200].max() / a[0] > 0.7
        run = run + 1 if ok else 0
        if run == 3:
            return i - 160 + 320
    raise ValueError("没找到元音")


def make(job):
    name, text, cut = job
    dst = OUT / f"{name}.wav"
    if dst.exists():
        return
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d) / "a.wav"
        subprocess.run(["say", "-v", "Tingting", "-r", "130", "--file-format=WAVE", "--data-format=LEI16@16000", "-o", str(tmp), "--", text], check=True)
        with wave.open(str(tmp)) as w:
            x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float)
    if cut:
        x = x[voiced_start(x) :].copy()
        x[:160] *= np.linspace(0, 1, 160)  # 切口淡入 10 毫秒,免得"啪"一声
    with wave.open(str(dst), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(16000)
        w.writeframes(x.astype("<i2").tobytes())


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    units, jobs = [], []
    for title, kind, rows in LESSONS:
        items = []
        for py, char, word, wpy, pic in rows:
            slug = py.replace("ü", "v")
            jobs += [(slug, char, py in CUT_H), (slug + "-w", word, False)]
            items.append({"py": py, "kind": ZT if py in ZHENGTI else kind, "id": slug, "sound": char, "word": word, "wpy": wpy, "pic": pic})
        units.append({"name": title, "items": items})
    rows = ",\n".join(json.dumps(u, ensure_ascii=False) for u in units)
    (ROOT / "pinyin.js").write_text("// 由 tools/make_pinyin.py 生成,不要手改\nconst PINYIN_UNITS = [\n" + rows + "\n];\n", encoding="utf-8")
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(make, jobs))
    n = [i["kind"] for u in units for i in u["items"]]
    print({k: n.count(k) for k in (SM, YM, ZT)}, len(jobs), "条录音")


if __name__ == "__main__":
    main()
