const $ = (id) => document.getElementById(id), root = document.documentElement.style;
const ink = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 130 ? "#161013" : "#ffffff"; };
function use(b, t, a) {
  for (const [k, v] of Object.entries({ b, t, a })) { root.setProperty("--" + k, v); $(k).value = v; }
  root.setProperty("--o", ink(a));
  for (const x of $("themes").children) x.setAttribute("aria-pressed", String(x.dataset.c === [b, t, a].join(" ")));
}
for (const x of BEXY.themes) {
  const [b, t, a] = x.colors.split(" "), el = document.createElement("button"), h = document.createElement("b"), dot = document.createElement("i"), s = document.createElement("span");
  h.textContent = x.name; dot.style.background = a; h.append(dot); s.textContent = x.description; el.append(h, s);
  el.style.background = b; el.style.color = t; el.dataset.c = x.colors; el.onclick = () => use(b, t, a); $("themes").append(el);
}
for (const x of BEXY.plugins) { const d = document.createElement("div"), t = document.createElement("dt"), p = document.createElement("dd"); t.textContent = x.name; p.textContent = x.description; d.append(t, p); $("plugins").append(d); }
for (const k of ["b", "t", "a"]) $(k).oninput = () => use($("b").value, $("t").value, $("a").value);
$("bgbtn").onclick = (e) => e.target.setAttribute("aria-pressed", String($("demo").classList.toggle("bg")));
use(...BEXY.themes.find((x) => x.name === "Mercan Resifi").colors.split(" "));
