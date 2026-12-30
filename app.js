const $ = (id) => document.getElementById(id);
// 能画成图的词才配图,虚词(of、then……)硬配图反而误导。图都在 icons.js
// 名字和图名不一样的写在这里,一样的(ruler、bird……)直接用
const PIC_ALIAS = { hi: "hello", OK: "ok" };
const NOT_PIC = ["crown", "wind", "star", "sun", "plum", "stop", "compare"];
const picOf = (en) => PIC_ALIAS[en] || (ICONS[en] && !NOT_PIC.includes(en) ? en : "");
const HANZI_PICS = {
  口: "mouth", 耳: "ear", 目: "eye", 手: "hand", 日: "sun", 火: "fire", 禾: "rice", 王: "crown", 叶: "leaf", 马: "horse", 牙: "tooth", 鸟: "bird",
  女: "girl", 男: "boy", 云: "cloud", 雨: "rain", 虫: "worm", 山: "mountain", 水: "water", 力: "arm", 木: "tree", 心: "heart", 尺: "ruler",
  刀: "knife", 风: "wind", 门: "door", 厂: "factory", 月: "moon", 爸: "dad", 妈: "mum", 石: "stone", 牛: "cow", 羊: "sheep", 爪: "paw",
};
// 图标 + 文字
function label(el, name, text) {
  el.innerHTML = name ? icon(name) : "";
  el.append(text ?? "");
}
document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));

// 读音一样或太像的词,听音题里不能同时出现
const SOUND_ALIKE = [["to", "too", "two"], ["for", "four"], ["right", "write"], ["I", "eye"], ["Ms", "Miss", "Mrs"], ["its", "it"], ["a", "the"]];

// 拼音长得像、容易混的,打地鼠时优先放一起
const PINYIN_ALIKE = ["b d p q", "m n", "f t", "h n", "n l", "f h", "u ü", "z zh", "c ch", "s sh", "zi zhi", "ci chi", "si shi", "r ri", "j i l", "ai ei ie", "ui iu", "ao ou", "ie üe", "an ang", "en eng", "in ing", "un ün", "ong eng", "y yi i", "w wu u", "yu ü", "ye ie", "yue üe", "yin ying in", "yun yuan ün"].map((g) => g.split(" "));

// 字母长得像或读音像的,打地鼠时优先放一起
const LETTER_ALIKE = ["bdpq", "mnh", "ijl", "uvw", "gjq", "ceo", "ft", "sxz", "aejk", "vy", "r"];
// 合成音里这几个字母名只差开头一点点,孩子听不出来,听音题不同时出现
const LETTER_SOUND = ["bcdegptv", "mn"];

// —— 几本书转成同一种格式,后面的玩法不用管是字、词还是拼音 ——
// id 存进度用;show 牌子和卡片上的字;ph 音标 / 拼音;cn 意思 / 组词;tell 打中后说的话;clips 依次放的录音;words 有组词 / 例词的才有
const BOOKS = [
  {
    key: "g1py", pic: "bookPy", name: "一年级拼音", sub: "统编版 · 一年级上册 · 声母 23、韵母 24、整体认读 16", card: "拼音卡", noun: "音", hint: "点卡片看例词", ask: "分类找",
    units: PINYIN_UNITS.map((u) => u.name),
    words: PINYIN_UNITS.flatMap((u, i) =>
      u.items.map((x) => {
        const url = "audio/py/" + x.id + ".wav";
        return {
          id: x.id, unit: i, show: x.py, en: x.py, ph: x.kind, cn: x.word, pic: x.pic, sound: x.sound, words: [{ w: x.word, py: x.wpy, url: "audio/py/" + x.id + "-w.wav" }],
          tell: " 是" + x.kind + "，例词「" + x.word + "」", clips: [url, url],
        };
      })
    ),
  },
  {
    key: "g1cn", pic: "bookCn", name: "一年级语文", sub: "统编版 · 一年级上册 · 100 个会写字", card: "字卡", noun: "字", hint: "点卡片看拼音", ask: "看拼音选字",
    units: HANZI_UNITS.map((u) => u.name),
    words: HANZI_UNITS.flatMap((u, i) =>
      u.chars.map((x) => ({
        id: x.id, unit: i, show: x.c, en: x.c, ph: x.py, cn: x.words.map((w) => w.w).join("、"), pic: HANZI_PICS[x.c],
        words: x.words.map((w) => ({ w: w.w, py: w.py, url: "audio/g1/" + w.audio + ".wav" })),
        tell: " 读 " + x.py + "，" + x.words[0].w + "的" + x.c,
        clips: (x.single ? [x.id] : []).concat(x.words[0].audio).map((f) => "audio/g1/" + f + ".wav"),
      }))
    ),
  },
  {
    key: "g3en", pic: "bookEn", name: "三年级英语", sub: "广州教科版 · 三年级上册", card: "单词卡片", noun: "词", hint: "点卡片看中文", ask: "看中文",
    // 字母放在最后一个编号,免得孩子存着的单元号错位;按钮排在最前面
    units: UNITS.map((u) => u.name).concat("26 个字母"), first: UNITS.length,
    words: UNITS.flatMap((u, i) =>
      u.words.map((w) => {
        const show = w.en.replace(/ \(.*\)/, "");
        return { id: w.audio, unit: i, show, en: w.en, ph: w.ph, cn: w.cn, pic: picOf(show), words: [], tell: " 是「" + w.cn + "」", clips: ["audio/g3/" + w.audio + ".wav"] };
      })
    ).concat(LETTERS.map((x) => {
      const show = x.c.toUpperCase() + x.c;
      const url = "audio/abc/" + x.c + ".wav";
      const word = "audio/" + x.audio + ".wav";
      return {
        id: "abc-" + x.c, letter: x.c, unit: UNITS.length, show, en: show, ph: x.ph, cn: x.cn, pic: x.pic, words: [{ w: x.word, py: x.cn, url: word }],
        tell: "，例词 " + x.word + "（" + x.cn + "）", clips: [url, url], ask: [url, url, word], // 单念字母太短,听音题带上例词才分得清
      };
    })),
  },
];
const SPEEDS = [["slow", "慢"], ["mid", "中"], ["fast", "快"]];
const SPEED_CFG = { slow: { moles: 3, stay: 8000 }, mid: { moles: 4, stay: 5500 }, fast: { moles: 5, stay: 3500 } };
const ROUND = 12; // 拼音打地鼠一局最多几题;语文、英语是选中的全部考一遍

// —— 本机存储:每本书各存一份勾的单元、学会的、打错的 ——
const BOOK_KEY = "lastBook";
let book, WORDS, save;
function readStore(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
}
function writeStore(key, v) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {}
  backup((s) => s.put(v, key));
}
// 微信里 localStorage 可能丢,IndexedDB 里另存一份;打开时发现昵称没了就从这里找回来
const MINE = /^(kid\d+:)?(plums|lastBook|g1py|g1cn|g3en)$|^(kids|visited)$/; // 同一个网址下可能还有别的网页,只管自己的
const db = new Promise((resolve) => {
  try {
    const r = indexedDB.open("li_desktop", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => resolve(null);
  } catch (e) { resolve(null); }
});
const backup = (fn) => db.then((d) => d && fn(d.transaction("kv", "readwrite").objectStore("kv"))).catch(() => {});
const readBackup = () => db.then((d) => d && new Promise((resolve) => {
  const all = new Map();
  const r = d.transaction("kv").objectStore("kv").openCursor();
  r.onsuccess = () => {
    const c = r.result;
    if (!c) return resolve(all);
    all.set(c.key, c.value);
    c.continue();
  };
  r.onerror = () => resolve(null);
})).catch(() => null);
async function restore() {
  if (readStore(KIDS_KEY)) {
    Object.keys(localStorage).filter((k) => MINE.test(k)).forEach((k) => { const v = readStore(k); backup((s) => s.put(v, k)); });
    return;
  }
  const all = await Promise.race([readBackup(), wait(1500)]);
  if (!all || !all.has(KIDS_KEY)) return;
  all.forEach((v, k) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} });
  Object.assign(kids, all.get(KIDS_KEY));
  loadPlums();
}
// 每个昵称一套进度,键名前面加编号;没选昵称的是「游客」,用不带编号的老键名
const KIDS_KEY = "kids";
const kids = Object.assign({ now: 0, next: 1, list: [] }, readStore(KIDS_KEY));
if (!kids.list.some((k) => k.id === kids.now)) kids.now = 0;
const keyOf = (key, id = kids.now) => (id ? "kid" + id + ":" : "") + key;
const kidName = () => (kids.list.find((k) => k.id === kids.now) || { name: "游客" }).name;

function openBook(key) {
  book = BOOKS.find((b) => b.key === key) || BOOKS[0];
  WORDS = book.words;
  save = Object.assign({ units: [0], mode: "listen", speed: "slow", known: {}, weak: {} }, readStore(keyOf(book.key)));
  document.body.dataset.book = book.key;
  writeStore(keyOf(BOOK_KEY), book.key);
}
const store = () => writeStore(keyOf(book.key), save);
// 一组里全是字母就叫「字母」,混着就都说
const nounOf = (list) => (!list.length || list.every((w) => !w.letter) ? book.noun : list.every((w) => w.letter) ? "字母" : "词和字母");
const cardOf = (list) => (nounOf(list) === "字母" ? "字母卡片" : book.card);
const isWeak = (w) => save.weak[w.id] > 0;
function markWrong(w) {
  save.weak[w.id] = Math.min(3, (save.weak[w.id] || 0) + 1);
  delete save.known[w.id];
  store();
}
function markRight(w) {
  if (!save.weak[w.id]) return;
  if (--save.weak[w.id] <= 0) delete save.weak[w.id];
  store();
}

// —— 攒小李子:三本书合在一起算,存本机 ——
// 同一关(书 + 玩法 + 勾的单元)每天只发一次,不然挑个最短的单元连点就能刷
const PLUM_KEY = "plums";
const plums = {};
const loadPlums = () => Object.assign(plums, { total: 0, day: "", got: {} }, readStore(keyOf(PLUM_KEY)));
loadPlums();
const DAY_MAX = 10; // 刚好一篮
const dayKey = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
const gotToday = () => (plums.day === dayKey() ? Object.values(plums.got).reduce((a, b) => a + b, 0) : 0);
function award(play, earn, hint) {
  const day = dayKey();
  if (plums.day !== day) Object.assign(plums, { day, got: {} });
  const key = [book.key, play, [...save.units].sort((x, y) => x - y).join("_")].join("|");
  const had = plums.got[key] || 0;
  const add = Math.max(0, Math.min(earn - had, DAY_MAX - gotToday()));
  if (add) {
    plums.got[key] = had + add;
    plums.total += add;
    writeStore(keyOf(PLUM_KEY), plums);
  }
  $("doneGift").className = add ? "gift got" : "gift";
  $("doneGift").innerHTML = icon("plum").repeat(add);
  const full = add && Math.floor(plums.total / 10) > Math.floor((plums.total - add) / 10);
  const dayFull = gotToday() >= DAY_MAX;
  $("doneGift").append(
    dayFull && !add ? "今天的 " + DAY_MAX + " 个小李子攒满了，明天再来攒吧"
      : add ? "奖励 " + add + " 个小李子，一共 " + plums.total + " 个" + (full ? "，又满一篮啦" : "") + (dayFull ? "。今天攒满了，明天再来！" : full ? "！" : "")
      : !earn && !had ? hint
      : play === "mole" && had === 1 ? "今天这一关得过 1 个了，全部一次打中再得 1 个"
      : "今天这一关的小李子得过了，换一关再攒吧"
  );
}
// 树上最多挂 10 个,第 11 个开始前面 10 个装进一篮
const PLUM_SPOTS = [[50, 14], [37, 25], [63, 25], [50, 33], [22, 40], [78, 40], [36, 46], [64, 46], [26, 56], [74, 56]];
function plumTree() {
  const baskets = Math.max(0, Math.floor((plums.total - 1) / 10));
  const fruit = PLUM_SPOTS.slice(0, plums.total - baskets * 10)
    .map(([x, y]) => `<path d="M${x} ${y - 5}q1 -4 5 -4q-1 4 -5 4Z" fill="#23966B"/><circle cx="${x}" cy="${y}" r="5.600" fill="#8F6BD9"/><circle cx="${x - 2}" cy="${y - 2}" r="1.500" fill="#C3ABF3"/>`).join("");
  return { baskets, svg: `<svg class="tree" viewBox="0 0 100 100" aria-hidden="true"><rect x="45" y="56" width="10" height="42" rx="4" fill="#9A7358"/><g fill="#6CC9A1"><circle cx="50" cy="28" r="24"/><circle cx="31" cy="47" r="21"/><circle cx="69" cy="47" r="21"/></g>${fruit}</svg>` };
}
function drawPlums() {
  const { baskets, svg } = plumTree();
  $("treeOpen").innerHTML = svg + '<span class="tag">' + icon("plum") + plums.total + " 个</span>";
  $("treeOpen").setAttribute("aria-label", "我的小李子，" + plums.total + " 个");
  $("plumsTitle").textContent = kids.now ? kidName() + "的小李子" : "我的小李子";
  $("plumTree").innerHTML = svg;
  $("plumBaskets").innerHTML = baskets > 12 ? icon("basket") + "× " + baskets : icon("basket").repeat(baskets);
  $("plumText").textContent = plums.total ? "一共 " + plums.total + " 个" + (baskets ? "，装满了 " + baskets + " 篮" : "") : "树上还没有小李子，去玩一关吧！";
  $("plumToday").textContent = "今天得了 " + gotToday() + " / " + DAY_MAX + " 个";
}

// —— 谁在玩 ——
function switchKid(id) {
  kids.now = id;
  writeStore(KIDS_KEY, kids);
  loadPlums();
  openBook(readStore(keyOf(BOOK_KEY)));
  goHome();
}
function drawKids() {
  $("kidNow").textContent = kidName();
  $("kidList").replaceChildren(...[{ id: 0, name: "游客" }, ...kids.list].map((k) => {
    const row = document.createElement("div");
    const pick = button("", k.id === kids.now, () => { switchKid(k.id); $("kids").close(); });
    const name = document.createElement("b");
    const n = document.createElement("span");
    row.className = "kid";
    name.textContent = k.name;
    label(n, "plum", (readStore(keyOf(PLUM_KEY, k.id)) || {}).total || 0);
    pick.append(name, n);
    row.append(pick);
    if (k.id) {
      const del = button("删除", false, () => removeKid(k));
      del.className = "kid-del";
      del.removeAttribute("aria-pressed");
      del.setAttribute("aria-label", "删除" + k.name);
      row.append(del);
    }
    return row;
  }));
}
function removeKid(k) {
  if (!confirm("删除「" + k.name + "」？小李子和练习进度会一起删掉，找不回来。")) return;
  [PLUM_KEY, BOOK_KEY, ...BOOKS.map((b) => b.key)].forEach((key) => {
    localStorage.removeItem(keyOf(key, k.id));
    backup((s) => s.delete(keyOf(key, k.id)));
  });
  kids.list = kids.list.filter((x) => x.id !== k.id);
  if (kids.now === k.id) switchKid(0);
  else writeStore(KIDS_KEY, kids);
  drawKids();
}
function addKid(e) {
  e.preventDefault();
  const name = $("kidInput").value.trim();
  const same = name === "游客" || kids.list.some((k) => k.name === name);
  $("kidTip").textContent = !name ? "先写个昵称" : same ? "这个昵称有了，换一个吧" : "";
  if (!name || same) return;
  const id = kids.next++;
  kids.list.push({ id, name });
  $("kidInput").value = "";
  switchKid(id);
  $("kids").close();
}
// first:还没有昵称的人打开网页时问一次,只有「起昵称」和「用游客玩」两条路
function openKids(first) {
  $("kidTip").textContent = "";
  $("kidsTitle").textContent = first ? "给自己起个昵称吧" : "谁在玩？";
  $("kidInput").placeholder = first ? "最多 12 个字" : "加一个昵称";
  $("kidAdd").textContent = first ? "开始玩" : "添加";
  $("kidList").hidden = first;
  $("kidGuest").hidden = !first;
  drawKids();
  $("kids").showModal();
  // 手机上别一打开就弹键盘
  if (matchMedia("(hover: none)").matches) document.activeElement.blur();
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// —— 声音 ——
let stopPlay = null;
let turn = 0; // 每次停掉声音加 1,连着放的几条看到变了就不再放下一条
function stopSound() {
  turn++;
  if (stopPlay) stopPlay();
  stopPlay = null;
}
// 先下好的录音:网上打开时现下现放,第一声要等几秒。双击打开的本地文件 fetch 不了,照旧直接放
const clips = new Map();
const loading = new Map();
function preload(words) {
  const urls = words.flatMap((w) => [...w.clips, ...(w.ask || [])]);
  return Promise.all(urls.map((url) => {
    if (!loading.has(url)) loading.set(url, fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => clips.set(url, URL.createObjectURL(b))).catch(() => loading.delete(url)));
    return loading.get(url);
  }));
}
// 上方的小提示:0.3 秒内能出声就不显示,免得一闪一闪
let bufferTimer = 0;
function buffering(on) {
  clearTimeout(bufferTimer);
  $("buffer").hidden = true;
  if (on) bufferTimer = setTimeout(() => note("声音下载中…", "busy"), 300);
}
function note(text, kind) {
  $("buffer").textContent = text;
  $("buffer").className = "buffer " + kind;
  $("buffer").hidden = false;
  // 放在顶栏下面;打地鼠那里是「再听一次」按钮,就盖在提示文字上
  const bar = document.querySelector("#" + now + " .bar");
  const tipBox = $("moleTip").getBoundingClientRect();
  const top = now === "mole" ? tipBox.top + (tipBox.height - $("buffer").offsetHeight) / 2 : bar ? bar.getBoundingClientRect().bottom + 4 : 8;
  $("buffer").style.top = Math.max(8, top) + "px";
}
function noSound() {
  note("声音没出来，再点一下试试", "bad");
  bufferTimer = setTimeout(() => buffering(false), 3000);
}
// 全程只用这一个播放器:iPhone 要手指点过才准出声,而且是按播放器算的。每条录音新建一个的话,孩子一会儿没点,后面就全没声了
const player = new Audio();
const BLANK = "data:audio/wav;base64,UklGRkwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSgAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA";
// 要在点击里直接调用:放一小段空白,后面倒数完、超时后就都能出声
function unlockPlayer() {
  stopSound();
  player.onplaying = player.onended = player.onerror = null;
  player.src = BLANK;
  player.play().catch(() => {});
}
function playClip(url) {
  return new Promise((resolve) => {
    const a = player;
    let ended = false;
    const end = (ok) => { if (!ended) { ended = true; buffering(false); resolve(ok); } };
    const fail = () => { if (!ended) { end(false); noSound(); } };
    buffering(true);
    a.onplaying = () => { if (!ended) buffering(false); };
    stopPlay = () => { a.pause(); end(false); };
    a.onended = () => end(true);
    a.onerror = fail;
    a.src = clips.get(url) || url;
    a.play().catch(fail);
  });
}
async function playAll(urls) {
  stopSound();
  const t = turn;
  for (let i = 0; i < urls.length; i++) {
    if (i) await wait(250);
    if (t !== turn || !(await playClip(urls[i]))) return false;
  }
  return true;
}
const playUrl = (url) => playAll([url]);
const say = (w) => playAll(w.clips);
const sayAsk = (w) => playAll(w.ask || w.clips);

let ac = null;
function audioCtx() {
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === "suspended") ac.resume();
  return ac;
}
function beep(from, to, sec, type) {
  const c = audioCtx();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || "sine";
  o.frequency.setValueAtTime(from, c.currentTime);
  o.frequency.exponentialRampToValueAtTime(to, c.currentTime + sec);
  g.gain.setValueAtTime(0.18, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + sec);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + sec);
}

// —— 换页面 ——
// visit 每次换页加 1:旧页面里还没跑完的定时器和播放,看到号码变了就不再往下走
let visit = 0;
let now = "home";
let lastPlay = "card";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function show(id) {
  visit++;
  now = id;
  document.body.dataset.now = id;
  stopSound();
  buffering(false);
  clearTimeout(game.timer);
  stopRecord(true);
  if (id !== "read") closeMic();
  document.querySelectorAll(".screen").forEach((s) => (s.hidden = s.id !== id));
  window.scrollTo(0, 0);
}

// —— 首页 ——
const pickedWords = () => (save.units[0] === "weak" ? WORDS.filter(isWeak) : WORDS.filter((w) => save.units.includes(w.unit)));

function button(text, on, click) {
  const b = document.createElement("button");
  b.textContent = text;
  b.setAttribute("aria-pressed", on);
  b.onclick = click;
  return b;
}

function goHome() {
  // 在首页点选项也会重画,别把手机上滑到的位置弹回顶部
  const y = now === "home" ? window.scrollY : 0;
  show("home");
  drawPlums();
  drawKids();
  const weakCount = WORDS.filter(isWeak).length;
  if (save.units[0] === "weak" && !weakCount) save.units = [0];
  $("books").replaceChildren(...BOOKS.map((b) => {
    const el = button(b.name, b === book, () => { openBook(b.key); goHome(); });
    label(el, b.pic, b.name);
    return el;
  }));
  $("bookSub").textContent = book.sub;
  const all = save.units.length === book.units.length;
  const pick = (units) => { save.units = units; store(); goHome(); };

  const chips = [button("全部", all, () => pick(all ? [0] : book.units.map((u, i) => i)))];
  book.units.forEach((name, i) => {
    const on = save.units.includes(i);
    chips[i === book.first ? "unshift" : "push"](button(name, on, () => {
      const rest = save.units.filter((x) => x !== "weak" && x !== i);
      pick(on ? (rest.length ? rest : [i]) : rest.concat(i));
    }));
  });
  if (weakCount) chips.push(button("常错的" + nounOf(WORDS.filter(isWeak)) + " " + weakCount, save.units[0] === "weak", () => pick(["weak"])));
  chips.forEach((c) => (c.className = "chip"));
  $("units").replaceChildren(...chips);

  const list = pickedWords();
  $("cardName").textContent = cardOf(list);
  $("picked").textContent = "选了 " + list.length + " 个" + nounOf(list) + "，已经记住 " + list.filter((w) => save.known[w.id]).length + " 个";

  const seg = (id, items, name) => $(id).replaceChildren(...items.map(([k, t]) => button(t, save[name] === k, () => { save[name] = k; store(); goHome(); })));
  const modes = book.key === "g1cn" ? [["listen", "听选字"], ["py", "听选拼音"]] : [["listen", "听声音"]];
  seg("optMode", [...modes, ["cn", nounOf(list) === "字母" ? "大写找小写" : book.ask]], "mode");
  seg("optSpeed", SPEEDS, "speed");
  window.scrollTo(0, y);
}

function start(play) {
  lastPlay = play;
  audioCtx();
  unlockPlayer();
  drawWhere(play);
  ({ card: startCard, read: startRead, mole: startMole })[play]();
}

// 四线三格:各台电脑字体不一样,现量 x 的高度来定格子,字母才正好坐在第三条线上
function fourLines(text) {
  const font = getComputedStyle(document.body).getPropertyValue("--word");
  const c = document.createElement("canvas").getContext("2d");
  c.font = "100px " + font;
  const x = c.measureText("x").actualBoundingBoxAscent;
  const size = (58 / x) * 100;
  c.font = size + "px " + font;
  const w = Math.max(230, c.measureText(text).width + 90);
  const lines = [6, 64, 122, 180].map((y) => `<path d="M0 ${y}H${w}" stroke="${y === 64 || y === 122 ? "#ffc9bb" : "#ff7657"}" stroke-width="3"/>`).join("");
  return `<svg class="lines" viewBox="0 0 ${w} 186" width="${w}" height="186" role="img" aria-label="${text}">${lines}<text x="${w / 2}" y="122" text-anchor="middle" font-size="${size}">${text}</text></svg>`;
}
function setWord(prefix, w) {
  label($(prefix + "Pic"), w.words.length ? "" : w.pic);
  document.body.toggleAttribute("data-words", w.words.length > 0);
  if (book.key === "g1py" || w.letter) $(prefix + "En").innerHTML = fourLines(w.show);
  else $(prefix + "En").textContent = w.en;
  $(prefix + "En").classList.toggle("long", w.en.length > 10);
  $(prefix + "Ph").textContent = w.ph;
}
// 组词 / 例词按钮,点了念这个词(英语没有,留空)
function drawWords(id, w) {
  $(id).replaceChildren(...w.words.map((x) => {
    const b = document.createElement("button");
    const py = document.createElement("small");
    py.textContent = x.py;
    label(b, "sound");
    b.prepend(py, x.w + " ");
    b.onclick = () => {
      if (read.rec || read.busy) return;
      if (now === "read") tip("readTip", x.w);
      playUrl(x.url);
    };
    return b;
  }));
}

function finish(pic, title, text, words, earn, hint) {
  show("done");
  award(lastPlay, earn, hint);
  label($("donePic"), pic);
  $("doneTitle").textContent = title;
  $("doneText").textContent = text;
  $("doneList").replaceChildren(...words.map((w) => {
    const b = document.createElement("button");
    const en = document.createElement("b");
    en.textContent = w.en;
    label(b, "sound");
    b.prepend(en, (w.words.length ? w.ph : w.cn) + " ");
    b.onclick = () => say(w);
    return b;
  }));
}

// —— 单词卡片:没记住的排在前面;「还不熟」放回队尾,全部记住才结束 ——
const card = { queue: [], total: 0, open: false, again: new Set() };
// 右上角写清楚现在是哪本书、哪个玩法、哪个单元
function drawWhere(play) {
  const n = save.units.length;
  const unit = save.units[0] === "weak" ? "常错的" + nounOf(pickedWords()) : n === book.units.length ? "全部" : n === 1 ? book.units[save.units[0]] : "选了 " + n + " 组";
  const text = document.createElement("span");
  const small = document.createElement("small");
  const name = document.createElement("span");
  name.className = "where-book";
  name.textContent = book.name + " · ";
  text.append(name, { card: cardOf(pickedWords()), read: "跟读", mole: "打地鼠" }[play]);
  small.textContent = unit;
  text.append(small);
  const el = document.querySelector("#" + play + " .where");
  el.innerHTML = icon(book.pic);
  el.append(text);
}
function startCard() {
  show("card");
  const list = shuffle(pickedWords());
  const fresh = list.filter((w) => !save.known[w.id]);
  card.queue = fresh.length ? fresh : list;
  card.total = card.queue.length;
  card.again = new Set();
  drawCard();
}
function drawCard() {
  const w = card.queue[0];
  card.open = false;
  setWord("card", w);
  $("cardCount").textContent = "还剩 " + card.queue.length + " 个";
  drawCn();
  say(w);
  preload(card.queue.slice(1, 4));
}
// 字卡翻面才出拼音、图和组词;单词卡翻面出中文
function drawCn() {
  const w = card.queue[0];
  const hanzi = w.words.length > 0;
  if (hanzi) $("cardPh").textContent = "";
  label($("cardCn"), card.open && hanzi && w.pic, card.open ? (hanzi ? w.ph : w.cn) : w.letter ? "点卡片看例词" : book.hint);
  $("cardCn").classList.toggle("hint", !card.open);
  drawWords("cardWords", w);
  $("cardWords").style.visibility = card.open ? "visible" : "hidden";
}
function flipCard() {
  card.open = !card.open;
  drawCn();
}
function nextCard(know) {
  const w = card.queue.shift();
  if (know) {
    save.known[w.id] = 1;
    store();
  } else {
    delete save.known[w.id];
    store();
    card.again.add(w);
    card.queue.push(w);
  }
  if (card.queue.length) {
    if (know) cheer();
    return drawCard();
  }
  const again = [...card.again];
  finish("doneCard", card.total + " 个" + nounOf(pickedWords()) + "都记住了", again.length ? "这几个多练了几遍，再听一听：" : "一遍全过！", again, 1);
}

// —— 跟读:听原音 → 录音 → 原音和自己的连着放。录音只在内存里,换词就丢 ——
const read = { list: [], i: 0, url: "", rec: null, stream: null, timer: 0, busy: false, said: new Set() };
const REC_MS = 4000;
function startRead() {
  show("read");
  read.list = pickedWords();
  read.said = new Set();
  read.i = 0;
  drawRead();
}
function tip(id, text, kind) {
  $(id).textContent = text;
  $(id).className = "tip " + (kind || "");
}
function drawRead() {
  const w = read.list[read.i];
  visit++;
  stopRecord(true);
  dropTake();
  setWord("read", w);
  // 汉字的图跟拼音放一行,中文那行留给英语
  if (w.words.length) label($("readPh"), w.pic, w.ph);
  $("readCn").textContent = w.words.length ? "" : w.cn;
  drawWords("readWords", w);
  $("readCount").textContent = read.i + 1 + " / " + read.list.length;
  $("readPrev").disabled = read.i === 0;
  $("readNext").textContent = read.i === read.list.length - 1 ? "读完了" : "下一个";
  recButton("idle");
  tip("readTip", "先听，再点「开始跟读」");
  say(w);
  preload(read.list.slice(read.i + 1, read.i + 4));
}
function dropTake() {
  if (read.url) URL.revokeObjectURL(read.url);
  read.url = "";
  $("readCmp").disabled = true;
}
function recButton(state) {
  read.busy = state === "wait";
  $("readRec").disabled = read.busy;
  $("readPlay").disabled = state !== "idle";
  label($("readRec"), state === "on" ? "stop" : "mic", state === "on" ? "读完了" : read.url ? "再读一次" : "开始跟读");
}
async function record() {
  if (read.rec) return stopRecord(false);
  if (read.busy) return;
  const v = visit;
  recButton("wait");
  dropTake();
  try {
    if (!read.stream) {
      tip("readTip", "请允许使用麦克风");
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      // 等授权时已经离开跟读页,马上关掉麦克风
      if (now !== "read") return s.getTracks().forEach((t) => t.stop());
      read.stream = s;
    }
    if (typeof MediaRecorder === "undefined") throw new Error("no recorder");
  } catch (e) {
    if (v !== visit) return;
    recButton("idle");
    const why = e && e.name === "NotFoundError" ? "没找到麦克风，插上再试" : e && e.name === "NotAllowedError" ? "麦克风没打开，请在浏览器里点「允许」" : !window.isSecureContext ? "网址要用 https 开头的才能录音" : "这个浏览器录不了音，换一个浏览器试试";
    return tip("readTip", why, "bad");
  }
  if (v !== visit) return;
  tip("readTip", "听好了……");
  await say(read.list[read.i]);
  if (v !== visit) return;
  beep(880, 880, 0.12);
  await wait(200); // 等提示音过去,不录进去
  if (v !== visit) return;

  const chunks = [];
  let rec;
  try {
    rec = new MediaRecorder(read.stream);
    rec.start();
  } catch (e) {
    closeMic();
    recButton("idle");
    return tip("readTip", "录音没开始，再点一次试试", "bad");
  }
  read.rec = rec;
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.onstop = () => {
    if (v !== visit) return;
    if (chunks.length) read.url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
    $("readCmp").disabled = !read.url;
    recButton("idle");
    if (!read.url) return tip("readTip", "没录到，再读一次", "bad");
    if (rec.peak >= 0.03) read.said.add(read.i);
    compare(rec.peak);
  };
  recButton("on");
  tip("readTip", "轮到你读！", "good");
  meter(rec);
  read.timer = setTimeout(() => stopRecord(false), REC_MS);
}
function stopRecord(drop) {
  clearTimeout(read.timer);
  const rec = read.rec;
  read.rec = null;
  $("level").style.transform = "scaleX(0)";
  if (!rec || rec.state === "inactive") return;
  if (drop) rec.onstop = null;
  rec.stop();
}
function closeMic() {
  if (read.stream) read.stream.getTracks().forEach((t) => t.stop());
  read.stream = null;
}
function meter(rec) {
  const c = audioCtx();
  const src = c.createMediaStreamSource(read.stream);
  const an = c.createAnalyser();
  const buf = new Uint8Array(an.fftSize);
  src.connect(an);
  rec.peak = 0;
  (function tick() {
    if (read.rec !== rec) return src.disconnect();
    an.getByteTimeDomainData(buf);
    const v = Math.max(...buf.map((x) => Math.abs(x - 128))) / 128;
    rec.peak = Math.max(rec.peak, v);
    $("level").style.transform = "scaleX(" + Math.min(1, v * 2) + ")";
    requestAnimationFrame(tick);
  })();
}
async function compare(peak) {
  const v = visit;
  const url = read.url;
  if (!url) return;
  tip("readTip", "这是原音");
  const heard = await say(read.list[read.i]);
  if (!heard || v !== visit || url !== read.url) return;
  await wait(300);
  if (v !== visit || url !== read.url) return;
  tip("readTip", "这是你读的");
  const ok = await playUrl(url);
  if (v !== visit || url !== read.url || !ok) return;
  if (peak !== undefined && peak < 0.03) return tip("readTip", "声音太小了，靠近一点再读一次", "bad");
  cheer();
  tip("readTip", "像不像？不像就再读一次", "good");
}
function moveRead(d) {
  if (read.i + d >= read.list.length) {
    // 只点「下一个」不开口不算过关
    const need = Math.min(10, Math.ceil(read.list.length / 2));
    return finish("doneRead", "读完 " + read.list.length + " 个" + nounOf(read.list), "读得不顺的，点一下再听听：", read.list, read.said.size >= need ? 1 : 0, "录音跟读 " + need + " 个就能得小李子，这次录了 " + read.said.size + " 个");
  }
  read.i += d;
  drawRead();
}

// —— 打地鼠 ——
// 棕色和脸跟「打卡熊熊」一套,小耳朵、粉鼻子、胡须是地鼠
const MOLE_SVG = `<svg viewBox="0 0 190 172" aria-hidden="true" stroke-linecap="round">
  <circle cx="44" cy="32" r="11" fill="#A9693F"/><circle cx="146" cy="32" r="11" fill="#A9693F"/>
  <path d="M25 172V84a70 70 0 0 1 140 0v88z" fill="#B97748"/>
  <ellipse cx="95" cy="80" rx="34" ry="22" fill="#FBE3C6"/>
  <ellipse cx="66" cy="52" rx="8" ry="9.500" fill="#33244F"/><ellipse cx="124" cy="52" rx="8" ry="9.500" fill="#33244F"/>
  <circle cx="69" cy="48.500" r="3" fill="#fff"/><circle cx="127" cy="48.500" r="3" fill="#fff"/>
  <ellipse cx="47" cy="70" rx="10" ry="6.500" fill="#FF9DB8"/><ellipse cx="143" cy="70" rx="10" ry="6.500" fill="#FF9DB8"/>
  <ellipse cx="95" cy="64" rx="14" ry="10" fill="#F27A9C"/><ellipse cx="91" cy="60" rx="4" ry="2.500" fill="#FFD0DC"/>
  <path d="M58 76l-24 -3M58 83l-23 4M132 76l24 -3M132 83l23 4" fill="none" stroke="#8A5A3C" stroke-width="3"/>
  <path d="M85 79q5 8 10 0q5 8 10 0" fill="none" stroke="#33244F" stroke-width="3.500"/>
</svg>`;
const HOLES = 6;
const game = { queue: [], q: 0, right: 0, missed: new Set(), timer: 0, target: null, lock: true, clean: true };

for (let i = 0; i < HOLES; i++) {
  const h = document.createElement("div");
  h.className = "hole";
  h.innerHTML = `<button class="critter">${MOLE_SVG}<span class="sign"></span></button>`;
  h.firstChild.onpointerdown = (e) => hit(e.currentTarget, e.clientX, e.clientY);
  // 键盘(回车 / 空格)触发的 click,detail 是 0;鼠标点的已经在 pointerdown 处理过
  h.firstChild.onclick = (e) => {
    if (e.detail) return;
    const r = e.currentTarget.getBoundingClientRect();
    hit(e.currentTarget, r.left + r.width / 2, r.top + r.height / 2);
  };
  $("field").append(h);
}
const critters = [...document.querySelectorAll(".critter")];

const hearing = () => save.mode !== "cn";
const tellOf = (w) => (save.mode === "py" ? w.ph + "，" + w.words[0].w + "的" + w.show : w.show + w.tell);
const toneless = (py) => py.normalize("NFD").replace(/[\u0300\u0301\u0304\u030c]/g, "").normalize("NFC");
// 平翘舌、n/l、前后鼻音不分时听着一样的,算同一个
const roughPy = (py) => toneless(py).replace(/^([zcs])h/, "$1").replace(/^l/, "n").replace(/ng$/, "n");
const meanings = (w) => w.cn.split(/[，；]/);
// 两个会不会让孩子分不清该打哪个,分不清的不同时出现
function clash(a, b) {
  if (!a.letter !== !b.letter) return true; // 字母只跟字母比,不然听到 B 分不清是 B 还是 be
  if (a.show.toLowerCase() === b.show.toLowerCase()) return true;
  // 拼音:分类题里同一类的都算对;听音题里 y、i、yi 这种读音一样的分不开
  if (book.key === "g1py") return save.mode === "cn" ? a.ph === b.ph : a.sound === b.sound;
  // 听选拼音:同音同调的,还有组词里别的字的拼音(念「大山」时不能有 dà);只差声调的留着,正好练声调
  if (save.mode === "py") {
    const inWord = (x, y) => toneless(x.ph) !== toneless(y.ph) && toneless(x.words[0].py).split(" ").includes(toneless(y.ph));
    return a.ph === b.ph || inWord(a, b) || inWord(b, a);
  }
  // 汉字:同音同调的;还有录音里组词带到的字(念「山,大山」时不能有「大」)
  if (book.key === "g1cn") return a.ph === b.ph || a.words[0].w.includes(b.show) || b.words[0].w.includes(a.show);
  if (a.letter && save.mode === "listen") return LETTER_SOUND.some((g) => g.includes(a.letter) && g.includes(b.letter));
  if (save.mode === "listen") return SOUND_ALIKE.some((g) => g.includes(a.show) && g.includes(b.show));
  if (a.letter) return false;
  return meanings(a).some((x) => meanings(b).some((y) => x.includes(y) || y.includes(x)));
}
// 长得像的字 / 拼音,最多先放 2 个
function lookAlikes(w) {
  if (w.letter) {
    const like = LETTER_ALIKE.filter((g) => g.includes(w.letter)).join("");
    return shuffle(WORDS.filter((x) => x.letter && !clash(x, w) && like.includes(x.letter))).slice(0, 2);
  }
  if (book.key === "g3en") return [];
  if (save.mode === "py") {
    const near = shuffle(WORDS.filter((x) => roughPy(x.ph) === roughPy(w.ph) && !clash(x, w)));
    return near.filter((x, i) => near.findIndex((y) => y.ph === x.ph) === i).slice(0, 2);
  }
  const chars = (book.key === "g1py" ? PINYIN_ALIKE : HANZI_ALIKE).filter((g) => g.includes(w.show)).flatMap((g) => [...g]);
  return shuffle(WORDS.filter((x) => chars.includes(x.show) && !clash(x, w))).slice(0, 2);
}

function startMole() {
  show("mole");
  allDown(); // 上一局中途退出时,洞外还留着地鼠
  const list = shuffle(pickedWords());
  // 打错过的词先出
  list.sort((a, b) => (save.weak[b.id] || 0) - (save.weak[a.id] || 0));
  Object.assign(game, { queue: shuffle(book.key === "g1py" ? list.slice(0, ROUND) : list), q: 0, right: 0, missed: new Set() });
  countDown();
}
function showCount(text) {
  $("count").textContent = text;
  $("count").classList.toggle("go", text === "开始");
  $("count").classList.toggle("wait", !text);
  $("count").hidden = true;
  void $("count").offsetWidth; // 重新触发动画
  $("count").hidden = false;
}
// 听音题要等录音下好再放地鼠,不然孩子还没听到就开始计时了;最多等 8 秒
async function waitSound(w) {
  const v = visit;
  if (!hearing() || (w.ask || w.clips).every((url) => clips.has(url))) return;
  buffering(true);
  await Promise.race([preload([w]), wait(8000)]);
  if (v === visit) buffering(false);
}
async function countDown() {
  const v = visit;
  preload(game.queue.slice(0, 2));
  $("moleCount").textContent = "共 " + game.queue.length + " 题";
  label($("moleScore"), "star", 0);
  $("ask").textContent = "准备好";
  $("ask").classList.remove("abc");
  tip("moleTip", "地鼠马上出来");
  for (const n of ["3", "2", "1"]) {
    showCount(n);
    beep(520, 520, 0.15);
    await wait(800);
    if (v !== visit) return;
  }
  showCount("");
  await waitSound(game.queue[0]);
  if (v !== visit) return;
  showCount("开始");
  beep(880, 880, 0.25);
  await wait(500);
  if (v !== visit) return;
  $("count").hidden = true;
  ask(true);
}
async function ask(ready) {
  const v = visit;
  const w = game.queue[game.q];
  Object.assign(game, { target: w, clean: true });
  preload(game.queue.slice(game.q, game.q + 3));
  $("moleCount").textContent = "第 " + (game.q + 1) + " / " + game.queue.length + " 题";
  label($("moleScore"), "star", game.right);
  label($("ask"), hearing() && "soundDark", hearing() ? "再听一次" : book.key === "g1py" ? "找" + w.ph : w.letter ? w.letter.toUpperCase() : w.words.length ? w.ph : w.cn);
  $("ask").classList.toggle("abc", !!w.letter && save.mode === "cn");
  tip("moleTip", save.mode === "py" ? "听一听，哪只地鼠举着它的拼音？" : save.mode === "listen" ? "听到哪个" + nounOf([w]) + "，就打哪只" : book.key === "g1py" ? "哪只地鼠举着" + w.ph + "？" : w.letter ? "哪只地鼠举着它的小写？" : "哪只地鼠举着这个" + book.noun + "？");
  if (!ready) await waitSound(w);
  if (v === visit) popUp();
}
function popUp() {
  const cfg = SPEED_CFG[save.speed];
  const w = game.target;
  // 干扰项:先放长得像的字,再从选中的单元里挑,不够再用全书的
  const others = [];
  lookAlikes(w).concat(shuffle(pickedWords()), shuffle(WORDS)).forEach((x) => {
    if (others.length < cfg.moles - 1 && !others.includes(x) && !clash(x, w) && !(save.mode === "py" && others.some((o) => o.ph === x.ph))) others.push(x);
  });
  const spots = shuffle(critters);
  [w, ...others].forEach((x, i) => {
    const c = spots[i];
    const sign = c.querySelector(".sign");
    c.word = x;
    sign.textContent = save.mode === "py" ? x.ph : x.letter && save.mode === "cn" ? x.letter : x.show;
    sign.classList.toggle("abc", !!x.letter || save.mode === "py");
    sign.classList.toggle("long", x.show.length > 7);
    c.className = "critter up";
  });
  game.lock = false;
  if (hearing()) sayAsk(w);
  game.timer = setTimeout(timeUp, stayOf(w));
}
function allDown() {
  game.lock = true;
  clearTimeout(game.timer);
  critters.forEach((c) => { c.className = "critter"; c.word = null; });
}
// 时间到就亮出答案、换下一题。不能同一题换一批地鼠再出:孩子会以为是新题,照新题打就判错
async function timeUp() {
  if (document.hidden) return (game.timer = setTimeout(timeUp, 1000));
  const v = visit;
  const w = game.target;
  game.lock = true;
  miss();
  critters.forEach((c) => { if (c.word === w) c.classList.add("right"); else c.className = "critter"; });
  tip("moleTip", "时间到，答案：" + (w.letter && save.mode === "cn" ? w.letter : tellOf(w)));
  await sayAsk(w);
  await wait(1000);
  if (v !== visit) return;
  allDown();
  await wait(300);
  if (v === visit) nextQ();
}
function miss() {
  if (!game.clean) return;
  game.clean = false;
  game.missed.add(game.target);
  markWrong(game.target);
}
// 带例词的题要多听一会儿
const stayOf = (w) => SPEED_CFG[save.speed].stay + (w.ask && hearing() ? 1200 : 0);
async function hit(c, x, y) {
  if (game.lock || !c.word) return;
  const v = visit;
  const w = c.word;
  const h = document.createElement("span");
  h.className = "hammer";
  label(h, "hammer");
  h.style.left = x + "px";
  h.style.top = y + "px";
  document.body.append(h);
  setTimeout(() => h.remove(), 380);

  if (w !== game.target) {
    beep(220, 110, 0.25, "square");
    miss();
    c.word = null;
    c.classList.add("wrong");
    const t = game.target;
    tip("moleTip", w.letter && save.mode === "cn" ? "这只是 " + w.letter + "，要找的是 " + t.letter.toUpperCase() + " 的小写" : "这只是 " + tellOf(w) + "。再找找", "bad");
    setTimeout(() => { if (v === visit && !c.word) c.className = "critter"; }, 700);
    // 给孩子重新找的时间
    clearTimeout(game.timer);
    game.timer = setTimeout(timeUp, stayOf(game.target) + 700);
    const target = game.target;
    await wait(800);
    if (v === visit && !game.lock && game.target === target && hearing()) sayAsk(target);
    return;
  }

  game.lock = true;
  clearTimeout(game.timer);
  beep(500, 1200, 0.18, "triangle");
  c.classList.add("bonk", "right");
  if (game.clean) {
    game.right++;
    markRight(w);
  }
  label($("moleScore"), "star", game.right);
  tip("moleTip", (game.clean ? "打中了！" : "找到了！") + tellOf(w), "good");
  await wait(250);
  if (v !== visit) return;
  await playAll(w.clips.slice(-1)); // 汉字只念组词,换题快一点
  await wait(700);
  if (v !== visit) return;
  allDown();
  await wait(300);
  if (v === visit) nextQ();
}
function nextQ() {
  game.q++;
  if (game.q < game.queue.length) return ask();
  const n = game.queue.length;
  const pass = Math.ceil(n * 0.6);
  finish(game.right === n ? "doneBest" : "doneGood", "一次打中 " + game.right + " / " + n, game.missed.size ? "这几个要再练练，点一下听：" : "全部一次打中！", [...game.missed], game.right === n ? 2 : game.right >= pass ? 1 : 0, "一次打中 " + pass + " 个就能得小李子，再来一次吧");
}

// —— 按钮和键盘 ——
$("aboutOpen").onclick = () => $("about").showModal();
$("treeOpen").onclick = () => $("plums").showModal();
$("kidOpen").onclick = () => openKids(false);
$("kidGuest").onclick = () => $("kids").close();
$("kidForm").onsubmit = addKid;
["about", "plums", "kids"].forEach((id) => ($(id).onclick = (e) => { if (e.target === $(id)) $(id).close(); })); // 点窗口外面也关掉

// 字卡右上角的小李子:记住了、比一比放完就笑一下,点它也会笑
let cheerTimer = 0;
function cheer() {
  const pal = document.querySelector("#" + now + " .pal");
  if (!pal) return;
  clearTimeout(cheerTimer);
  pal.innerHTML = icon("palJoy");
  pal.classList.remove("hop");
  void pal.offsetWidth;
  pal.classList.add("hop");
  cheerTimer = setTimeout(() => document.querySelectorAll(".pal").forEach((p) => { p.innerHTML = icon(p.dataset.icon); p.classList.remove("hop"); }), 1000);
}
document.querySelectorAll(".pal").forEach((p) => (p.onclick = cheer));

// 点首页的小李子,跳一下、换句话
const HELLOS = ["今天玩哪个？", "跟我一起读！", "你好呀！", "嘿嘿，好痒！", "敲地鼠去咯！", "你真棒！"];
let helloNo = 0;
$("hero").onclick = () => {
  $("bubble").textContent = HELLOS[++helloNo % HELLOS.length];
  $("hero").classList.remove("hop");
  void $("hero").offsetWidth; // 重新触发动画
  $("hero").classList.add("hop");
};
document.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => start(b.dataset.go)));
document.querySelectorAll(".back").forEach((b) => (b.onclick = goHome));
$("flip").onclick = flipCard;
$("cardPlay").onclick = () => say(card.queue[0]);
$("cardAgain").onclick = () => nextCard(false);
$("cardKnow").onclick = () => nextCard(true);
$("readPlay").onclick = () => say(read.list[read.i]);
$("readRec").onclick = record;
$("readCmp").onclick = () => !read.rec && !read.busy && compare();
$("readPrev").onclick = () => moveRead(-1);
$("readNext").onclick = () => moveRead(1);
$("ask").onclick = () => hearing() && !game.lock && sayAsk(game.target);
$("doneHome").onclick = goHome;
$("doneAgain").onclick = () => (pickedWords().length ? start(lastPlay) : goHome());
document.addEventListener("keydown", (e) => {
  if (now !== "card" || e.repeat) return;
  const act = { " ": () => say(card.queue[0]), Enter: flipCard, ArrowLeft: () => nextCard(false), ArrowRight: () => nextCard(true) }[e.key];
  if (!act) return;
  // 焦点在别的按钮上时,空格 / 回车还是按那个按钮
  if ((e.key === " " || e.key === "Enter") && e.target.tagName === "BUTTON" && e.target.id !== "flip" && e.target.offsetParent) return;
  e.preventDefault();
  act();
});

// 访问人数:只在正式网址上记,每台设备只算一次;连不上就不显示,不影响玩
const SITE = "https://lis045441-art.github.io/li_desktop/";
async function countVisit() {
  if (!location.href.startsWith(SITE)) return;
  try {
    const r = await fetch("https://events.vercount.one/api/v2/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      referrerPolicy: "no-referrer",
      body: JSON.stringify({ url: SITE, isNewUv: !readStore("visited") }),
    });
    const n = r.ok && (await r.json()).data.site_uv;
    if (!(n > 0)) return;
    writeStore("visited", 1);
    $("visits").textContent = " · " + n + " 人来过";
  } catch (e) {}
}

restore().then(() => {
  countVisit();
  openBook(readStore(keyOf(BOOK_KEY)));
  goHome();
  // 只有一个昵称、上次也是用它玩的,就直接进;其他情况先问是谁,免得记到别人的树上
  if (kids.list.length !== 1 || !kids.now) openKids(!kids.list.length);
});
