// 首页的游乐场背景:天空、云、太阳、摩天轮、山坡,画法跟「视频号/头像-游乐场.svg」一致
// 只是装饰,不能点;除了摩天轮中间的小李子都不画脸,免得跟按钮抢眼。窄屏幕上摩天轮由 style.css 收起来。右边的小李子树能点,在 app.js 里画
(() => {
  const put = (cls, body) => `<svg class="${cls}" viewBox="0 0 100 100" stroke-linecap="round">${body}</svg>`;
  const cloud = `<g fill="#FFF"><circle cx="30" cy="56" r="18"/><circle cx="52" cy="42" r="23"/><circle cx="73" cy="56" r="17"/><rect x="18" y="52" width="68" height="22" rx="11"/></g>`;
  const sun = `<circle cx="50" cy="50" r="30" fill="#FFE08A"/>`;
  const colors = [["#FFD25E", "#F2B632"], ["#7CC4F5", "#4FA6E3"], ["#FF9DB8", "#F27A9C"], ["#5CCB9F", "#23966B"]];
  const wheel = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const [f, roof] = colors[i % 4];
    // 外层跟着轮子转,里层反着转,车厢才一直是正的
    return `<g transform="translate(${310 * Math.sin(a)} ${-310 * Math.cos(a)})"><g class="car"><path d="M0 0V40" stroke="#7A5CC7" stroke-width="8"/><circle r="11" fill="#7A5CC7"/><path d="M-62 44Q0 0 62 44Z" fill="${roof}"/><rect x="-54" y="42" width="108" height="76" rx="18" fill="${f}"/></g></g>`;
  }).join("");
  const spokes = [0, 45, 90, 135].map((d) => `<path d="M0 -310V310" transform="rotate(${d})"/>`).join("");
  const scene = document.createElement("div");
  scene.className = "scene";
  scene.setAttribute("aria-hidden", "true");
  scene.innerHTML =
    put("sky sun", sun) + put("sky cloud1", cloud) + put("sky cloud2", cloud) +
    `<svg class="hills" viewBox="0 0 1280 200" preserveAspectRatio="none"><path d="M0 90Q320 -30 700 90T1280 50V200H0Z" fill="#A9E6CF"/><path d="M0 140Q260 60 620 130T1280 110V200H0Z" fill="#8ED9BC"/></svg>` +
    `<svg class="ferris" viewBox="-400 -340 800 860">
      <g class="wheel"><g fill="none" stroke="#C3ABF3" stroke-width="12">${spokes}<circle r="200"/></g><circle r="310" fill="none" stroke="#7A5CC7" stroke-width="20"/>${wheel}</g>
      <path d="M0 0L-170 490M0 0L170 490M-220 490H220" fill="none" stroke="#6A4DB8" stroke-width="30" stroke-linecap="round"/>
      <svg x="-115" y="-125" width="230" height="230" viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round">${ICONS.plum}</svg>
    </svg>`;
  document.body.prepend(scene);
})();
