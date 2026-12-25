const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const stack = document.querySelector("#stack");
if (stack && stack.children.length) {
  const pics = [...stack.children];
  let n = 0;
  let timer;
  const paint = () => pics.forEach((p, i) => (p.dataset.pos = Math.min((i - n + pics.length) % pics.length, 3)));
  const next = () => {
    const old = pics[n];
    n = (n + 1) % pics.length;
    paint();
    old.classList.add("leave");
    setTimeout(() => old.classList.remove("leave"), 450);
  };
  const play = () => {
    clearInterval(timer);
    if (!still) timer = setInterval(() => { if (!document.hidden) next(); }, 3200);
  };
  paint();
  play();
  stack.onclick = () => { next(); play(); };
  stack.onkeydown = (e) => { if (e.key === "Enter") { next(); play(); } };
}
