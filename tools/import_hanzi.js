#!/usr/bin/env node
// 从小程序的 utils/hanzi.js 导入一年级会写字,生成 hanzi.js,并用 Mac 自带的中文声音合成录音 audio/g1/
// 用法(只能在 Mac 上跑):node ~/code/li_desktop/tools/import_hanzi.js
// 已经有的录音不会重新生成,换成自己录的也不会被盖掉;要重新合成就先删掉那条
const fs = require("fs");
const os = require("os");
const path = require("path");
const { promisify } = require("util");
const run = promisify(require("child_process").execFile);

const ROOT = path.resolve(__dirname, "..");
const SRC = path.resolve(ROOT, "../learning/miniprogram/utils/hanzi.js");
const OUT = path.join(ROOT, "audio/g1");

// hanzi.js 没有导出 UNITS 和 LOOK_ALIKE,在这里补上导出再执行
const m = { exports: {} };
new Function("module", "exports", "require", fs.readFileSync(SRC, "utf8") + "\nmodule.exports.UNITS = UNITS; module.exports.LOOK_ALIKE = LOOK_ALIKE;")(m, m.exports, require);
const { UNITS, LOOK_ALIKE, show } = m.exports;

// 单独念会读成别的音(liǎo / zhǎo),只放组词的录音
const NO_SINGLE = ["了", "爪"];

const jobs = [];
let n = 0;
const units = UNITS.map((u) => ({
  name: u.name,
  chars: u.chars.map(([c, py, words]) => {
    const id = String(++n).padStart(3, "0") + "-" + py.replace("ü", "v");
    const single = !NO_SINGLE.includes(c);
    if (single) jobs.push([id, c]);
    return {
      c,
      py: show(py),
      id,
      single,
      words: words.map(([w, wpy], i) => {
        jobs.push([id + "-w" + (i + 1), w]);
        return { w, py: wpy, audio: id + "-w" + (i + 1) };
      }),
    };
  }),
}));
const all = units.flatMap((u) => u.chars.map((x) => x.c));
const alike = LOOK_ALIKE.map((g) => [...g].filter((c) => all.includes(c)).join("")).filter((g) => g.length > 1);

fs.writeFileSync(
  path.join(ROOT, "hanzi.js"),
  "// 由 tools/import_hanzi.js 生成,不要手改\nconst HANZI_UNITS = [\n" + units.map((u) => JSON.stringify(u)).join(",\n") + "\n];\n// 长得像的字,打地鼠时优先放在一起\nconst HANZI_ALIKE = " + JSON.stringify(alike) + ";\n"
);

async function worker() {
  for (let j; (j = jobs.pop()); ) {
    const file = path.join(OUT, j[0] + ".wav");
    if (fs.existsSync(file)) continue;
    const tmp = path.join(os.tmpdir(), "hz-" + process.pid + "-" + j[0] + ".wav");
    await run("say", ["-v", "Tingting", "-r", "130", "--file-format=WAVE", "--data-format=LEI16@16000", "-o", tmp, "--", j[1]]);
    fs.copyFileSync(tmp, file);
    fs.unlinkSync(tmp);
  }
}
fs.mkdirSync(OUT, { recursive: true });
const total = jobs.length;
Promise.all([1, 2, 3, 4].map(worker)).then(() => console.log(all.length + " 个字," + total + " 条录音"));
