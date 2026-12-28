// 全部图标和单词配图,小李子画风:扁平、圆角、不描边,豆豆眼 + 粉脸蛋 + 波浪嘴
// 小李子本人的形状取自「视频号/头像.svg」;每个图标画在 100×100 的格子里
const ICONS = (() => {
  const P = "#8F6BD9", PD = "#6A4DB8", L = "#C3ABF3", G = "#2FB583", GD = "#23966B", Y = "#FFD25E", YD = "#F2B632", K = "#FF9DB8", KD = "#F27A9C";
  const B = "#7CC4F5", BD = "#4FA6E3", I = "#33244F", W = "#FFF", N = "#B97748", ND = "#8A5A3C", C = "#FBE3C6", O = "#F5A04E", R = "#EF6F62", S = "#FFD9B8", H = "#5B4038", GR = "#B9B2C6";

  const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const el = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
  const r = (x, y, w, h, rx, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
  const p = (d, f) => `<path d="${d}" fill="${f}" stroke="${f}" stroke-width="3"/>`;
  const s = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
  const g = (t, ...x) => `<g transform="${t}">${x.join("")}</g>`;

  // 脸:cx, cy 是两眼中间,gap 是眼睛离中间多远
  const eyes = (cx, cy, gap, k = 1) => [-1, 1].map((d) => el(cx + d * gap, cy, 4.6 * k, 5.3 * k, I) + c(cx + d * gap + 1.5 * k, cy - 1.9 * k, 1.7 * k, W)).join("");
  const blush = (cx, cy, gap, k = 1) => [-1, 1].map((d) => el(cx + d * (gap + 7 * k), cy + 9 * k, 5 * k, 3.2 * k, K)).join("");
  const mouth = (cx, cy, k = 1, col = I) => s(`M${cx - 6 * k} ${cy}q${3 * k} ${5 * k} ${6 * k} 0q${3 * k} ${5 * k} ${6 * k} 0`, col, 2.4 * k);
  const face = (cx, cy, gap, k = 1) => eyes(cx, cy, gap, k) + blush(cx, cy, gap, k) + mouth(cx, cy + 7 * k, k);

  // —— 小李子 ——
  const plumBody = (f = P, hi = L) =>
    `<path d="M512 420C396 344 130 396 130 720C130 960 320 1080 512 1080S894 960 894 720C894 396 628 344 512 420Z" fill="${f}"${f === W ? ` stroke="#CFC6E0" stroke-width="22"` : ""}/>` +
    `<path d="M222 632C236 570 272 530 324 512" fill="none" stroke="${hi}" stroke-width="42"/>` +
    `<path d="M512 434C508 380 514 338 530 304" fill="none" stroke="#7A5444" stroke-width="36"/>` +
    `<path d="M526 354C560 240 670 210 772 256C734 364 630 408 526 354Z" fill="${G}"/>`;
  const at = (...x) => g("translate(-6.3 -21) scale(.11)", ...x);
  const plumFace = face(50, 55, 16.5, 1.15);
  const plum = (f, hi, fc = plumFace) => at(plumBody(f, hi)) + fc;
  const joy = s("M28 57q5 -8 10 0M62 57q5 -8 10 0", I, 3) + blush(50, 55, 16.5, 1.15) + `<path d="M42 62h16q-1 11 -8 11t-8 -11Z" fill="${I}"/>`;
  const small = (x, y, k, ...more) => g(`translate(${x} ${y}) scale(${k})`, ...more);

  const star = (x, y, k, f = Y) => g(`translate(${x} ${y}) scale(${k})`, `<path d="M0 -30L9 -11L30 -9L14 6L19 27L0 16L-19 27L-14 6L-30 -9L-9 -11Z" fill="${f}" stroke="${f}" stroke-width="7"/>`);
  const confetti = c(10, 26, 4, K) + c(90, 20, 4, B) + c(8, 72, 3.5, Y) + c(94, 66, 4, G) + star(20, 9, 0.2) + star(93, 42, 0.18, KD);
  const mic = (a, b) => r(36, 10, 28, 48, 14, a) + s("M43 24h8M43 34h8", W, 4) + s("M24 44v4a26 26 0 0 0 52 0v-4M50 74v15M35 89h30", b, 7);
  const hammer = g("rotate(-35 50 50)", r(44, 34, 12, 60, 6, "#C98F55"), r(18, 12, 64, 32, 10, P), r(18, 12, 14, 32, 7, L), r(68, 12, 14, 32, 7, L));
  const sound = (a, b) => `<path d="M16 40H30L50 24V76L30 60H16Z" fill="${a}" stroke="${a}" stroke-width="8"/>` + s("M65 37q9 13 0 26M78 27q17 23 0 46", b, 7);
  const crown = `<path d="M20 74V32L36 50L50 24L64 50L80 32V74Z" fill="${Y}" stroke="${Y}" stroke-width="8"/>` + r(16, 68, 68, 12, 6, YD) + c(50, 60, 5, KD) + c(32, 62, 4, BD) + c(68, 62, 4, BD);
  const flag = (d) => `<path d="${d}" fill="${G}" stroke="${G}" stroke-width="10"/>`;

  // —— 人 ——
  const head = (hair, front, extra = "") => hair + c(50, 54, 30, S) + front + face(50, 57, 12.5) + extra;
  const fringe = (f) => `<path d="M20 50C20 12 80 12 80 50C68 46 62 40 58 33C48 44 34 48 20 50Z" fill="${f}" stroke="${f}" stroke-width="2"/>`;
  const people = {
    boy: head(c(50, 46, 31, H), fringe(H)),
    girl: head(c(50, 46, 31, H) + el(15, 56, 9, 15, H) + el(85, 56, 9, 15, H), fringe(H), c(21, 42, 5, KD) + c(79, 42, 5, KD)),
    mum: head(`<path d="M18 48C16 6 84 6 82 48V86H18Z" fill="${ND}" stroke="${ND}" stroke-width="4"/>`, fringe(ND), c(20, 70, 3, Y) + c(80, 70, 3, Y)),
    dad: head(c(50, 44, 31, H), `<path d="M21 44C24 12 76 12 79 44C66 34 34 34 21 44Z" fill="${H}"/>`, s("M29.5 57a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0 -17 0M53.500 57a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0 -17 0M46.500 56q3.500 -3 7 0", PD, 2.4)),
  };
  const student = people.boy + `<path d="M50 6L92 20L50 34L8 20Z" fill="${PD}" stroke="${PD}" stroke-width="4"/>` + s("M86 21v16", YD, 3) + c(86, 40, 4, YD);
  const teacher = r(4, 8, 92, 62, 8, GD) + r(9, 13, 82, 52, 4, G) + s("M18 28h16M18 40h12", W, 4) + small(26, 26, 0.72, people.mum);

  // —— 动物 ——
  const bear = c(24, 28, 14, "#A9693F") + c(76, 28, 14, "#A9693F") + c(24, 28, 7, "#F2B79A") + c(76, 28, 7, "#F2B79A") + el(50, 54, 38, 34, N) + el(50, 66, 16, 12, C) + eyes(50, 48, 15) + blush(50, 50, 18) + el(50, 60, 5, 3.600, I) + mouth(50, 67, 0.9);
  const tiger = c(23, 26, 12, O) + c(77, 26, 12, O) + c(23, 26, 6, C) + c(77, 26, 6, C) + el(50, 54, 38, 34, O) + s("M50 23v12M39 25v8M61 25v8M14 50h9M15 61h8M86 50h-9M85 61h-8", H, 4.500) + el(50, 67, 17, 12, W) + eyes(50, 49, 15) + el(50, 61, 5, 3.600, KD) + mouth(50, 68, 0.9);
  const monkey = c(13, 52, 13, ND) + c(87, 52, 13, ND) + c(13, 52, 7, C) + c(87, 52, 7, C) + c(50, 50, 36, ND) + `<path d="M50 34C34 20 18 40 28 56C22 78 40 82 50 82S78 78 72 56C82 40 66 20 50 34Z" fill="${C}"/>` + eyes(50, 48, 12) + blush(50, 54, 12) + mouth(50, 66, 1.3);
  const horse = `<path d="M30 30L26 8L42 20ZM70 30L74 8L58 20Z" fill="${N}" stroke="${N}" stroke-width="5"/>` + `<path d="M26 40C26 14 74 14 74 40L68 76Q66 92 50 92T32 76Z" fill="${N}"/>` + `<path d="M50 6C36 14 38 34 48 44C62 38 64 16 50 6Z" fill="${H}"/>` + el(50, 78, 19, 14, C) + c(43, 76, 2.500, H) + c(57, 76, 2.500, H) + eyes(50, 52, 14) + mouth(50, 83, 0.9);
  const cow = `<path d="M26 26Q14 22 16 8Q24 18 36 20ZM74 26Q86 22 84 8Q76 18 64 20Z" fill="${YD}"/>` + el(12, 40, 12, 7, H) + el(88, 40, 12, 7, H) + `<path d="M22 44C22 14 78 14 78 44V62C78 96 22 96 22 62Z" fill="#FFF" stroke="#DDD3E8" stroke-width="2.500"/>` + `<path d="M57 22C78 20 80 42 76 54C62 58 54 40 57 22Z" fill="${H}"/>` + el(50, 74, 24, 15, K) + c(42, 72, 3, KD) + c(58, 72, 3, KD) + eyes(50, 48, 15) + mouth(50, 79, 0.9);
  const wool = [[50, 18], [30, 23], [70, 23], [17, 40], [83, 40], [17, 60], [83, 60], [30, 77], [70, 77], [50, 82]].map(([x, y]) => c(x, y, 15, "#EDE6F7")).join("");
  const sheep = wool + el(15, 50, 10, 6, C) + el(85, 50, 10, 6, C) + el(50, 54, 25, 27, C) + el(50, 28, 17, 9, "#EDE6F7") + face(50, 52, 11);
  const bird = `<path d="M18 58L2 44L6 66Z" fill="${BD}" stroke="${BD}" stroke-width="4"/>` + c(50, 54, 34, B) + el(54, 68, 22, 18, W) + el(30, 60, 12, 17, BD) + `<path d="M82 46L98 54L82 61Z" fill="${YD}" stroke="${YD}" stroke-width="3"/>` + eyes(62, 45, 11) + el(80, 65, 0, 0, K) + el(46, 55, 5, 3.200, K) + s("M42 88v7M58 88v7", YD, 4) + s("M48 20q-2 -10 6 -13", BD, 5);
  const fish = `<path d="M74 50L96 30V72Z" fill="${KD}" stroke="${KD}" stroke-width="6"/>` + `<path d="M44 22Q58 6 66 30Z" fill="${KD}"/>` + el(44, 52, 38, 28, O) + s("M50 34q9 18 0 36M63 38q7 14 0 28", C, 4) + eyes(26, 46, 9, 0.95) + mouth(24, 57, 0.9) + el(38, 59, 4, 2.600, K);
  const mole = `<circle cx="24" cy="32" r="9" fill="${N}"/><circle cx="76" cy="32" r="9" fill="${N}"/>` + `<path d="M14 88V56a36 36 0 0 1 72 0V88Z" fill="${N}"/>` + el(50, 60, 20, 14, C) + eyes(50, 44, 14) + blush(50, 46, 18) + el(50, 53, 6, 4.500, KD) + mouth(50, 61, 1) + el(50, 90, 46, 9, "#8ED9BC");

  // —— 身体 ——
  const hand = r(24, 26, 12, 44, 6, S) + r(38, 14, 12, 54, 6, S) + r(52, 14, 12, 54, 6, S) + r(66, 24, 12, 44, 6, S) + r(24, 46, 54, 44, 20, S) + g("rotate(-42 22 66)", r(4, 58, 32, 13, 6.500, S)) + s("M38 72q12 9 26 0", "#F2B79A", 3.500);
  // 食指靠边、指向右上,旁边露出另外三根弯着的手指
  const finger = g("rotate(28 50 60)", r(27, 4, 15, 62, 7.500, S), r(27, 46, 52, 42, 16, S), r(43, 40, 12, 26, 6, S), r(56, 41, 12, 25, 6, S), r(68, 44, 11, 22, 5.500, S), s("M43 48v14M55.500 48v14M68 50v12", "#F2B79A", 3), g("rotate(-14 40 72)", r(24, 66, 36, 13, 6.500, "#FFE4CB")), r(30.500, 7, 8, 9, 4, K));
  const eye = `<path d="M6 50Q50 4 94 50Q50 96 6 50Z" fill="#FFF" stroke="${L}" stroke-width="5"/>` + c(50, 50, 20, P) + c(50, 50, 11, I) + c(56, 43, 5, W);
  const mouthPic = `<path d="M8 44Q28 16 50 28Q72 16 92 44Q72 88 50 86Q28 88 8 44Z" fill="${KD}"/>` + `<path d="M18 44Q50 38 82 44Q68 72 50 72Q32 72 18 44Z" fill="${I}"/>` + r(34, 42, 32, 9, 3, W) + el(50, 66, 14, 7, K);
  const ear = `<path d="M30 60C8 24 40 2 62 14C90 30 80 56 66 64C56 72 62 92 44 92C32 92 34 74 30 60Z" fill="${S}"/>` + s("M38 44C34 22 66 20 66 40C66 52 50 50 50 62", "#F2B79A", 6);
  const nose = `<path d="M44 14Q42 46 24 66Q22 86 40 82Q50 92 60 82Q78 86 76 66Q58 46 56 14Z" fill="${S}" stroke="${S}" stroke-width="6"/>` + el(39, 74, 5, 3.500, "#E0A088") + el(61, 74, 5, 3.500, "#E0A088");
  const arm = `<path d="M14 80C10 50 22 26 34 16Q46 8 54 18Q58 30 46 34L42 52Q58 38 76 48Q94 62 82 80Q50 94 14 80Z" fill="${S}"/>` + s("M58 60q12 -5 18 6", "#F2B79A", 4);
  const leg = `<path d="M30 6H64L60 66Q84 70 86 84Q86 92 76 92H36Q28 92 28 82Z" fill="${S}"/>` + `<path d="M29 58L61 58L60 66Q84 70 86 84Q86 92 76 92H36Q28 92 28 82Z" fill="${B}"/>`;
  const foot = el(48, 62, 22, 32, S) + el(28, 22, 9, 11, S) + c(44, 16, 7.500, S) + c(58, 18, 6.500, S) + c(69, 25, 6, S) + c(77, 35, 5, S) + el(46, 72, 12, 14, "#F9C6A0");
  const paw = el(50, 68, 26, 21, ND) + el(18, 46, 10, 13, ND) + el(38, 26, 10, 14, ND) + el(62, 26, 10, 14, ND) + el(82, 46, 10, 13, ND) + el(50, 70, 13, 10, K);
  const heart = `<path d="M50 88C-10 48 18 4 50 30C82 4 110 48 50 88Z" fill="${KD}"/>` + s("M22 40q2 -10 11 -12", "#FFD0DC", 6) + eyes(50, 48, 11, 0.9) + mouth(50, 55, 0.9);
  const tooth = `<path d="M50 20C28 4 8 22 18 50C22 62 24 90 34 90C44 90 40 64 50 64S56 90 66 90C76 90 78 62 82 50C92 22 72 4 50 20Z" fill="#FFF" stroke="#CFC6E0" stroke-width="3"/>` + face(50, 38, 12);

  // —— 自然 ——
  const rays = Array.from({ length: 8 }, (_, i) => g(`rotate(${i * 45} 50 50)`, r(46, 2, 8, 15, 4, YD))).join("");
  const sun = rays + c(50, 50, 28, Y) + face(50, 47, 10.500);
  const morning = `<clipPath id="ICON_ID"><rect width="100" height="68"/></clipPath>` + `<g clip-path="url(#ICON_ID)">${g("translate(0 14)", sun)}</g>` + r(4, 66, 92, 9, 4.500, G) + r(20, 81, 60, 8, 4, "#8ED9BC");
  const cloudShape = (f) => c(30, 56, 18, f) + c(52, 42, 23, f) + c(73, 56, 17, f) + r(18, 52, 68, 22, 11, f);
  const cloud = g("translate(0 4)", cloudShape(B), face(51, 52, 11));
  const rain = g("translate(0 -14)", cloudShape(B), face(51, 52, 11)) + s("M28 70l-4 12M50 70l-4 12M72 70l-4 12M39 85l-3 8M61 85l-3 8", BD, 5.500);
  const water = `<path d="M50 6C66 32 82 46 82 64A32 32 0 0 1 18 64C18 46 34 32 50 6Z" fill="${B}"/>` + s("M28 64q0 -9 6 -16", W, 5) + face(52, 62, 11);
  const fire = `<path d="M52 4C56 26 84 36 84 64A34 31 0 0 1 16 64C16 48 28 42 30 26C40 30 42 36 42 40C50 32 54 20 52 4Z" fill="${O}"/>` + `<path d="M50 44C54 56 70 60 70 74A20 18 0 0 1 30 74C30 62 46 58 50 44Z" fill="${Y}"/>` + eyes(50, 72, 8, 0.75) + mouth(50, 78, 0.8);
  const mountain = `<path d="M4 84L34 34L58 84Z" fill="#8ED9BC" stroke="#8ED9BC" stroke-width="7"/>` + `<path d="M26 84L62 18L96 84Z" fill="${G}" stroke="${G}" stroke-width="7"/>` + `<path d="M62 18L48 43L56 40L62 46L69 40L75 43Z" fill="#FFF" stroke="#FFF" stroke-width="5"/>` + face(61, 62, 10, 0.95);
  const stone = `<path d="M10 74C6 48 28 28 50 28C76 28 96 50 90 74C88 86 14 86 10 74Z" fill="${GR}"/>` + s("M22 56q5 -11 14 -14", "#DAD5E3", 6) + face(52, 58, 12);
  const wind = s("M8 38H62a13 13 0 1 0 -13 -13M8 56H78a13 13 0 1 1 -13 13M20 74H46a9 9 0 1 1 -9 9", BD, 8);
  const moon = `<path d="M62 8A43 43 0 1 0 90 66A36 36 0 0 1 62 8Z" fill="${Y}" stroke="${Y}" stroke-width="4"/>` + eyes(34, 52, 9, 0.9) + mouth(34, 60, 0.9) + star(80, 26, 0.3, YD);
  const tree = r(43, 60, 14, 34, 6, ND) + c(30, 48, 20, G) + c(70, 48, 20, G) + c(50, 32, 25, G) + face(50, 42, 11);
  const leaf = `<path d="M16 86C6 36 40 8 90 10C92 62 64 92 16 86Z" fill="${G}"/>` + s("M10 92L62 38M36 64V44M48 52h18", "#8ED9BC", 5);
  const rice = s("M50 94C50 60 48 40 60 14", GD, 5) + s("M50 80Q30 76 22 60M50 76Q70 72 78 58", G, 7) + [[60, 14, 20], [70, 26, 50], [48, 25, -30], [69, 40, 50], [43, 38, -35], [66, 54, 45], [40, 52, -40]].map(([x, y, a]) => g(`rotate(${a} ${x} ${y})`, el(x, y, 6, 9, YD))).join("");
  const worm = [[84, 70, 13], [68, 60, 14], [50, 68, 15]].map(([x, y, k], i) => c(x, y, k, i % 2 ? G : "#5CCB9F")).join("") + s("M22 34q-4 -12 -12 -14M36 32q2 -12 10 -16", GD, 4) + c(10, 19, 4, Y) + c(47, 15, 4, Y) + c(29, 54, 23, G) + face(28, 51, 9);

  // —— 东西 ——
  const ruler = g("rotate(-30 50 50)", r(4, 34, 92, 32, 7, Y), s("M16 36v12M28 36v8M40 36v12M52 36v8M64 36v12M76 36v8M88 36v12", "#B98246", 3.500));
  const pencil = g("rotate(40 50 50)", r(38, 4, 24, 16, 7, K), r(38, 16, 24, 7, 0, GR), r(38, 22, 24, 46, 0, Y), r(46, 22, 8, 46, 0, YD), `<path d="M38 68H62L50 94Z" fill="${C}"/>`, `<path d="M45.500 84H54.500L50 95Z" fill="${I}"/>`);
  const write = s("M12 88q10 -10 20 0t20 0t20 0", P, 5) + g("translate(18 -10) scale(.9)", pencil);
  const choc = r(20, 6, 60, 60, 7, ND) + [[27, 13], [52, 13], [27, 33], [52, 33]].map(([x, y]) => r(x, y, 21, 16, 4, N)).join("") + `<path d="M16 50L28 56L40 50L52 56L64 50L74 56L84 50V88Q84 94 78 94H22Q16 94 16 88Z" fill="${KD}"/>` + r(16, 70, 68, 9, 0, Y);
  const coffee = s("M38 22q-6 -7 0 -14M54 22q-6 -7 0 -14", GR, 5) + s("M74 46h8a11 11 0 0 1 0 24h-9", P, 8) + `<path d="M16 34H76V62Q76 84 56 84H36Q16 84 16 62Z" fill="${P}"/>` + el(46, 35, 30, 6, ND) + face(46, 56, 11) + r(10, 88, 72, 7, 3.500, L);
  const sofa = r(18, 24, 64, 44, 14, KD) + r(6, 44, 20, 38, 10, K) + r(74, 44, 20, 38, 10, K) + r(22, 56, 56, 26, 8, K) + s("M50 58v22", KD, 3) + s("M20 84v7M80 84v7", ND, 6);
  const burger = `<path d="M10 42C12 8 88 8 90 42Z" fill="${O}" stroke="${O}" stroke-width="6"/>` + [[34, 24], [50, 18], [66, 24]].map(([x, y]) => el(x, y, 3.500, 2.200, C)).join("") + s("M10 52q10 9 20 0t20 0t20 0t20 0", G, 8) + r(10, 60, 80, 12, 6, ND) + `<path d="M12 58H88L70 68Z" fill="${Y}"/>` + `<path d="M10 78H90Q88 92 74 92H26Q12 92 10 78Z" fill="${O}"/>` + eyes(50, 32, 11, 0.85) + mouth(50, 38, 0.8);
  const cookie = c(50, 50, 40, "#E0A35E") + c(30, 28, 5, ND) + c(62, 22, 5, ND) + c(78, 44, 5, ND) + c(24, 68, 5, ND) + c(68, 78, 5, ND) + c(46, 80, 4, ND) + face(50, 50, 12.500);
  const salad = c(28, 40, 15, G) + c(48, 32, 17, "#5CCB9F") + c(70, 40, 15, G) + c(36, 34, 9, R) + c(62, 30, 8, R) + el(78, 32, 8, 5, Y) + `<path d="M8 48H92C92 76 74 90 50 90S8 76 8 48Z" fill="${B}"/>` + face(50, 62, 12);
  const knife = g("rotate(40 50 50)", `<path d="M40 4Q64 18 60 58H40Z" fill="#D5DCEB" stroke="#D5DCEB" stroke-width="4"/>`, r(36, 56, 28, 8, 4, YD), r(41, 62, 18, 34, 8, P));
  const door = r(20, 6, 60, 88, 8, ND) + r(27, 13, 46, 81, 5, N) + r(34, 21, 32, 24, 4, B) + r(34, 54, 32, 30, 4, "#A9693F") + c(66, 50, 4, Y);
  const factory = c(28, 12, 7, GR) + c(39, 8, 5, GR) + r(20, 22, 13, 42, 3, KD) + `<path d="M8 90V52L34 36V52L60 36V52L88 36V90Z" fill="${P}" stroke="${P}" stroke-width="6"/>` + [18, 42, 66].map((x) => r(x, 60, 14, 12, 3, Y)).join("") + r(41, 78, 16, 15, 3, L);
  const palette = `<path d="M50 10C18 10 4 36 8 56C12 80 34 92 50 88C62 84 52 72 60 66C68 60 92 72 92 48C92 26 74 10 50 10Z" fill="${C}"/>` + c(30, 34, 8, R) + c(52, 26, 8, Y) + c(73, 38, 8, G) + c(24, 56, 8, BD) + c(38, 72, 7, P);
  const letters = [["A", 6, K, -8], ["b", 36, Y, 4], ["c", 64, B, 10]].map(([t, x, f, a], i) => g(`rotate(${a} ${x + 15} 50)`, r(x, i % 2 ? 40 : 26, 30, 36, 8, f), `<text x="${x + 15}" y="${(i % 2 ? 40 : 26) + 27}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="27" fill="#FFF">${t}</text>`)).join("");
  const thumb = `<path d="M34 44L48 10Q62 8 60 26L57 40H80Q90 42 88 52L82 80Q80 88 70 88H34Z" fill="${S}" stroke="${S}" stroke-width="4"/>` + s("M66 54h18M64 66h18M64 78h14", "#F2B79A", 3.500) + r(10, 42, 22, 48, 7, P);
  const check = c(50, 50, 42, G) + s("M30 52L45 66L71 36", W, 11);
  const arrow = (a) => g(`rotate(${a} 50 50)`, c(50, 50, 42, BD), s("M28 50H70M54 32L72 50L54 68", W, 11));
  const waves = s("M4 78q12 -10 23 0t23 0t23 0t23 0", BD, 8) + s("M4 92q12 -10 23 0t23 0t23 0t23 0", B, 8);

  // 数字:几个小李子就是几
  const mini = (x, y, k) => small(x - 50 * k, y - 50 * k, k, plum());
  const SPOTS = {
    1: [[50, 50]], 2: [[27, 50], [73, 50]], 3: [[50, 27], [27, 72], [73, 72]], 4: [[28, 28], [72, 28], [28, 73], [72, 73]],
    5: [[20, 24], [80, 24], [50, 50], [20, 77], [80, 77]], 6: [[18, 32], [50, 32], [82, 32], [18, 70], [50, 70], [82, 70]],
    7: [[34, 18], [66, 18], [18, 50], [50, 50], [82, 50], [34, 82], [66, 82]], 9: [18, 50, 82].flatMap((y) => [18, 50, 82].map((x) => [x, y])),
  };
  const count = (n) => SPOTS[n].map(([x, y]) => mini(x, y, n === 1 ? 0.9 : n < 5 ? 0.43 : 0.3)).join("");
  const wave = small(0, 8, 0.9, plum()) + g("rotate(18 88 34)", small(74, 14, 0.26, hand)) + s("M72 12q3 -7 10 -8M98 46q2 6 -2 11", YD, 3.500);

  return {
    // 界面
    plum: plum(), sound: sound(P, P), soundDark: sound(PD, PD), mic: mic(Y, W), stop: r(22, 22, 56, 56, 14, W), hammer, star: star(50, 52, 1.35),
    compare: s("M10 42v16M24 30v40M38 40v20", W, 8) + s("M62 40v20M76 26v48M90 42v16", Y, 8),
    bookPy: r(8, 14, 84, 72, 16, W) + s("M16 32h68M16 68h68", K, 3) + s("M16 44h68M16 56h68", "#FFD9E3", 2) + `<text x="50" y="62" text-anchor="middle" font-family="Chalkboard SE, Comic Sans MS, sans-serif" font-weight="700" font-size="50" fill="${P}">a</text>`,
    bookCn: r(12, 12, 76, 76, 12, W) + s("M50 18v64M18 50h64", "#FFC9BB", 2.500) + `<text x="50" y="70" text-anchor="middle" font-family="Kaiti SC, STKaiti, KaiTi, serif" font-size="60" fill="${KD}">字</text>`,
    bookEn: letters,
    playCard: g("rotate(-12 40 54)", r(12, 18, 50, 70, 10, YD)) + g("rotate(8 60 52)", r(34, 14, 54, 74, 10, W), small(41, 26, 0.4, plum()), s("M48 78h26", L, 5)),
    playRead: small(0, 12, 0.82, plum()) + g("translate(56 36) rotate(18 20 30) scale(.52)", mic(Y, PD)),
    playMole: small(0, 14, 0.86, mole) + g("translate(50 -6) scale(.56)", hammer),
    // 里面几页陪读的小李子
    palCard: small(-4, 4, 0.84, plum()) + g("translate(56 46) rotate(12 18 24)", r(0, 0, 38, 48, 8, W), r(0, 0, 38, 14, 7, Y), s("M9 25h20M9 35h13", L, 5)),
    basket: mini(32, 40, 0.42) + mini(66, 40, 0.42) + mini(49, 34, 0.46) + s("M20 52C20 4 80 4 80 52", "#B97748", 5) + `<path d="M12 50H88L79 88H21Z" fill="#D9A066" stroke="#D9A066" stroke-width="6"/>` + s("M18 62H82M21 75H79M38 52l3 34M62 52l-3 34", "#B97748", 3),
    palJoy: small(6, 6, 0.86, plum(P, L, joy)),
    doneCard: confetti + small(9, 12, 0.82, plum(P, L, joy)),
    doneRead: confetti + small(4, 14, 0.8, plum(P, L, joy)) + g("translate(58 44) rotate(16 20 30) scale(.48)", mic(Y, PD)),
    doneBest: confetti + small(10, 20, 0.8, at(plumBody()) + joy) + small(26, -2, 0.48, crown),
    doneGood: confetti + small(4, 12, 0.8, plum()) + star(76, 74, 0.62),
    // 单词和汉字
    kite: s("M50 70q-16 6 -4 13t-8 12", N, 4) + p("M50 8L80 38L50 72L20 38Z", B) + p("M50 8L80 38H50Z", Y) + p("M20 38H50V72Z", K) + face(50, 38, 11, 0.85),
    orange: c(50, 57, 35, O) + s("M50 24v-9", "#7A5444", 5) + p("M52 18q8 -13 24 -8q-6 13 -24 8Z", G) + face(50, 55, 14, 1.1),
    van: r(6, 26, 62, 46, 8, B) + p("M66 38h13l14 18v16H66Z", BD) + p("M73 44h5l8 11H73Z", W) + face(36, 44, 12, 0.95) + c(27, 74, 10, I) + c(74, 74, 10, I) + c(27, 74, 4, GR) + c(74, 74, 4, GR),
    box: r(16, 38, 68, 48, 5, "#D9A066") + p("M16 38L28 22H72L84 38Z", N) + r(43, 22, 14, 28, 2, C) + face(50, 62, 14, 1),
    zoo: r(12, 30, 12, 58, 4, N) + r(76, 30, 12, 58, 4, N) + s("M18 32Q50 2 82 32", N, 10) + small(24, 36, 0.52, tiger) + s("M8 90H92", G, 7),
    ruler, pencil, write, chocolate: choc, coffee, sofa, hamburger: burger, cookie, salad, letter: letters, colour: palette, crown, knife, door, factory,
    hello: wave, yes: check, ok: small(0, 4, 0.9, plum(P, L, s("M28 57q5 -7 10 0", I, 3) + el(68, 55, 5, 6, I) + c(70, 53, 2, W) + blush(50, 55, 16.5, 1.15) + mouth(50, 63, 1.150))) + small(62, 58, 0.38, check),
    good: thumb, cool: plum(P, L, r(24, 46, 23, 16, 7, I) + r(53, 46, 23, 16, 7, I) + s("M20 49h60", I, 4) + s("M30 51l5 6M59 51l5 6", W, 2.500) + blush(50, 58, 18, 1.050) + mouth(50, 69, 1.150)),
    quiet: plum(P, L, eyes(50, 53, 16.5, 1.15) + blush(50, 55, 16.5, 1.15) + s("M44 65h12", I, 3) + r(46, 58, 8.500, 26, 4.200, S) + r(41, 76, 20, 15, 7, S)),
    face: people.boy.replace(/^<circle[^>]*>/, "") && c(50, 52, 40, S) + face(50, 50, 15, 1.250), look: small(-2, 26, 0.5, eye) + small(52, 26, 0.5, eye),
    red: plum(R, "#FFB9B0"), yellow: plum(Y, "#FFF0C0"), green: plum("#4FC46F", "#B5EBC2"), blue: plum(BD, "#BFE2FA"), white: plum(W, "#EFEAF7"),
    left: arrow(180), right: arrow(0), up: arrow(-90), ...people, student, teacher,
    family: small(-2, 2, 0.56, people.dad) + small(46, 2, 0.56, people.mum) + small(25, 44, 0.52, people.girl), friend: small(-1, 22, 0.55, plum()) + small(47, 26, 0.52, bear),
    hand, finger, eye, mouth: mouthPic, ear, nose, arm, leg, foot, paw, heart, tooth,
    bird, horse, monkey, fish, bear, tiger, cow, sheep, worm, sun, morning, cloud, rain, water, fire, mountain, stone, wind, moon, tree, leaf, rice,
    swim: small(14, 6, 0.72, plum()) + waves, walk: s("M38 78L30 92h-8M62 78l8 12l8 -4", "#7A5444", 6) + small(9, 0, 0.82, plum()),
    one: count(1), two: count(2), three: count(3), four: count(4), five: count(5), six: count(6), seven: count(7), nine: count(9),
  };
})();

let iconNo = 0;
function icon(name) {
  // 同一张图可能同时出现几次,里面的 id 每次换新的,免得互相指错
  const body = (ICONS[name] || "").replaceAll("ICON_ID", "ic" + ++iconNo);
  return `<svg class="ico" viewBox="0 0 100 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
