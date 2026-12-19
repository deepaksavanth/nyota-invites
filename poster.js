// Shared poster renderer (1080x1350).
const FESTIVALS = {
  newyear:   { label: "New Year 2027",  en: ["Happy", "New Year", "2027"], te: ["నూతన సంవత్సర", "శుభాకాంక్షలు", "2027"] },
  sankranti: { label: "Sankranti",      en: ["Happy", "Sankranti", ""],    te: ["సంక్రాంతి", "శుభాకాంక్షలు", ""] },
  christmas: { label: "Christmas",      en: ["Merry", "Christmas", ""],    te: ["క్రిస్మస్", "శుభాకాంక్షలు", ""] },
  republic:  { label: "Republic Day",   en: ["Happy", "Republic Day", ""], te: ["గణతంత్ర దినోత్సవ", "శుభాకాంక్షలు", ""] }
};
const THEMES = {
  maroon: { a: "#8c1630", b: "#2b0410", gold: "#f6c768", text: "#fff5df", panel: "#4a0a19" },
  navy:   { a: "#1d3a7a", b: "#070c24", gold: "#eccb86", text: "#eef3ff", panel: "#0d1a42" },
  green:  { a: "#11705a", b: "#032119", gold: "#f3d583", text: "#f2fff8", panel: "#064031" },
  ivory:  { a: "#fffaf0", b: "#f1e0c2", gold: "#a8701c", text: "#4a1f12", panel: "#fff4dc" },
  plum:   { a: "#6b2467", b: "#1d0622", gold: "#ffc6a0", text: "#fff0f6", panel: "#3a0f3c" }
};
// Web fonts make the poster; system fonts are the fallback.
const SERIF = "'Playfair Display', 'Ramabhadra', 'Nirmala UI', serif";
const SCRIPT = "'Great Vibes', 'Ramaraja', 'Nirmala UI', cursive";
const SANS = "'Poppins', 'Mandali', 'Nirmala UI', sans-serif";

function loadPosterFonts(sample) {
  if (!document.fonts) return Promise.resolve();
  const te = "శుభాకాంక్షలు సంక్రాంతి " + (sample || "");
  return Promise.all([
    ["700 80px 'Playfair Display'", "Happy 2027"], ["80px 'Great Vibes'", "Happy"], ["500 40px 'Poppins'", "wishes"],
    ["80px 'Ramabhadra'", te], ["80px 'Ramaraja'", te], ["40px 'Mandali'", te]
  ].map(([f, t]) => document.fonts.load(f, t).catch(() => {})));
}

function petals(x, cx, cy, n, len, wid, color, alpha, filled) {
  x.save(); x.translate(cx, cy); x.globalAlpha = alpha; x.fillStyle = x.strokeStyle = color; x.lineWidth = 2.5;
  for (let i = 0; i < n; i++) {
    x.rotate(Math.PI * 2 / n);
    x.beginPath(); x.moveTo(0, 0);
    x.quadraticCurveTo(len * 0.5, -wid, len, 0);
    x.quadraticCurveTo(len * 0.5, wid, 0, 0);
    filled ? x.fill() : x.stroke();
  }
  x.restore();
}
function ring(x, cx, cy, r, color, alpha, dots) {
  x.save(); x.globalAlpha = alpha; x.fillStyle = x.strokeStyle = color; x.lineWidth = 2;
  if (!dots) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); }
  else for (let i = 0; i < dots; i++) {
    const a = i * Math.PI * 2 / dots;
    x.beginPath(); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 4, 0, 7); x.fill();
  }
  x.restore();
}
function mandala(x, cx, cy, r, color, alpha) {
  petals(x, cx, cy, 32, r, r * 0.09, color, alpha);
  petals(x, cx, cy, 16, r * 0.72, r * 0.14, color, alpha);
  petals(x, cx, cy, 8, r * 0.42, r * 0.16, color, alpha);
  ring(x, cx, cy, r * 1.06, color, alpha);
  ring(x, cx, cy, r * 1.13, color, alpha * 1.6, 72);
  ring(x, cx, cy, r * 0.76, color, alpha);
}
function toran(x) {
  // marigold garland with mango leaves
  for (let s = 0; s < 4; s++) {
    const x0 = 70 + s * 235, x1 = x0 + 235;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, px = x0 + (x1 - x0) * t, py = 74 + Math.sin(t * Math.PI) * 52;
      petals(x, px, py, 10, 17, 7, i % 2 ? "#ffb52e" : "#ff7a18", 1, true);
      x.fillStyle = "#c95400"; x.beginPath(); x.arc(px, py, 5, 0, 7); x.fill();
    }
  }
  for (let s = 0; s <= 4; s++) {
    const px = 70 + s * 235;
    [-0.5, 0, 0.5].forEach(a => {
      x.save(); x.translate(px, 78); x.rotate(Math.PI / 2 + a);
      petals(x, 0, 0, 1, a ? 62 : 82, 17, a ? "#2f8f3f" : "#3fa84c", 1, true);
      x.restore();
    });
  }
}
function burst(x, cx, cy, r, color) {
  x.save(); x.strokeStyle = x.fillStyle = color; x.lineCap = "round";
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12, far = i % 2 ? 0.72 : 1;
    const g = x.createLinearGradient(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, color);
    x.strokeStyle = g; x.lineWidth = 3;
    x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2);
    x.lineTo(cx + Math.cos(a) * r * far, cy + Math.sin(a) * r * far); x.stroke();
    x.beginPath(); x.arc(cx + Math.cos(a) * r * (far + 0.09), cy + Math.sin(a) * r * (far + 0.09), i % 2 ? 3 : 5, 0, 7); x.fill();
  }
  x.restore();
}
function kite(x, cx, cy, s, c1, c2, tilt) {
  x.save(); x.translate(cx, cy); x.rotate(tilt);
  const tri = (dx, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, -s); x.lineTo(dx, 0); x.lineTo(0, s); x.fill(); };
  tri(-s * 0.75, c1); tri(s * 0.75, c2);
  x.strokeStyle = "#fff5df"; x.lineWidth = 2;
  x.beginPath(); x.moveTo(0, -s); x.lineTo(0, s);
  x.moveTo(-s * 0.75, 0); x.quadraticCurveTo(0, -s * 0.55, s * 0.75, 0);
  x.moveTo(0, s); x.bezierCurveTo(s * 0.7, s * 1.6, -s * 0.6, s * 2, s * 0.2, s * 2.7); x.stroke();
  x.restore();
}
function tree(x, cx, base, s) {
  x.save();
  x.fillStyle = "#6b3f1d"; x.fillRect(cx - s * 0.08, base - s * 0.2, s * 0.16, s * 0.2);
  [[1.0, 0.2], [0.8, 0.55], [0.6, 0.9]].forEach(([w, h]) => {
    x.fillStyle = "#1f8a4c"; x.beginPath();
    x.moveTo(cx - s * w / 2, base - s * h); x.lineTo(cx, base - s * (h + 0.55)); x.lineTo(cx + s * w / 2, base - s * h); x.fill();
  });
  [[-0.2, 0.34], [0.22, 0.42], [0.02, 0.62], [-0.12, 0.92], [0.12, 1.0]].forEach(([dx, dy], i) => {
    x.fillStyle = i % 2 ? "#ffd166" : "#ff4d5e"; x.beginPath(); x.arc(cx + dx * s, base - dy * s, s * 0.035, 0, 7); x.fill();
  });
  petals(x, cx, base - s * 1.47, 5, s * 0.11, s * 0.035, "#ffd166", 1, true);
  x.restore();
}
function motifs(x, fest, t) {
  if (fest === "newyear") {
    burst(x, 190, 250, 125, t.gold); burst(x, 905, 205, 95, "#ff8fa3"); burst(x, 915, 800, 75, t.gold); burst(x, 160, 830, 65, "#8fd3ff");
  } else if (fest === "sankranti") {
    toran(x);
    kite(x, 180, 310, 72, "#ff5d5d", "#ffd166", -0.3); kite(x, 910, 275, 58, "#3ec6e0", "#8b5cf6", 0.35);
    kite(x, 925, 760, 40, "#ff9f1c", "#2ec4b6", 0.2);
  } else if (fest === "christmas") {
    tree(x, 172, 880, 150); tree(x, 908, 880, 150);
    x.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 110; i++) { x.beginPath(); x.arc(70 + (i * 397) % 940, 80 + (i * 211) % 820, 1.5 + i % 4, 0, 7); x.fill(); }
  } else if (fest === "republic") {
    [["#ff9933", 84], ["#ffffff", 108], ["#138808", 132]].forEach(([c, y], i) => {
      x.strokeStyle = c; x.lineWidth = 22; x.beginPath();
      x.moveTo(64, y + 40); x.bezierCurveTo(330, y - 40 + i * 4, 750, y + 100 - i * 4, 1016, y + 10); x.stroke();
    });
    x.save(); x.translate(540, 840); x.strokeStyle = "#3b6fe0"; x.lineWidth = 3;
    x.beginPath(); x.arc(0, 0, 46, 0, 7); x.stroke();
    for (let i = 0; i < 24; i++) { x.rotate(Math.PI / 12); x.beginPath(); x.moveTo(0, 0); x.lineTo(46, 0); x.stroke(); }
    x.restore();
  }
}
function arch(x, inset) {
  const l = inset, r = 1080 - inset, top = inset, b = 1350 - inset, sh = 330;
  x.beginPath();
  x.moveTo(l, b); x.lineTo(l, sh);
  x.bezierCurveTo(l, sh - 150, l + 190, top + 120, 430, top + 70);
  x.quadraticCurveTo(515, top + 45, 540, top);
  x.quadraticCurveTo(565, top + 45, 650, top + 70);
  x.bezierCurveTo(r - 190, top + 120, r, sh - 150, r, sh);
  x.lineTo(r, b); x.closePath(); x.stroke();
}
function drawPoster(canvas, d, watermark) {
  const W = 1080, H = 1350, x = canvas.getContext("2d");
  canvas.width = W; canvas.height = H;
  const t = THEMES[d.theme] || THEMES.maroon;
  const fest = FESTIVALS[d.festival] ? d.festival : "newyear";
  const te = d.lang === "te";
  const lines = te ? FESTIVALS[fest].te : FESTIVALS[fest].en;

  const g = x.createRadialGradient(W / 2, 520, 40, W / 2, 620, 1000);
  g.addColorStop(0, t.a); g.addColorStop(1, t.b);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = t.gold; x.globalAlpha = 0.16;
  for (let i = 0; i < 600; i++) x.fillRect((i * 613) % W, (i * 379) % H, 2.5, 2.5);
  x.globalAlpha = 1;
  mandala(x, W / 2, 520, 380, t.gold, 0.13);

  x.strokeStyle = t.gold;
  x.lineWidth = 5; arch(x, 40);
  x.lineWidth = 1.5; arch(x, 58);
  [[40, 1310], [1040, 1310]].forEach(([cx, cy]) => { mandala(x, cx, cy, 105, t.gold, 0.55); });
  motifs(x, fest, t);

  x.textAlign = "center"; x.textBaseline = "middle";
  const fit = (str, y, size, fill, weight, family, max) => {
    if (!str) return;
    do { x.font = `${weight} ${size}px ${family}`; size -= 2; }
    while (x.measureText(str).width > (max || W - 220) && size > 18);
    x.fillStyle = fill; x.fillText(str, W / 2, y);
  };
  const shine = (y, h) => {
    const s = x.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    const light = t === THEMES.ivory;
    s.addColorStop(0, light ? "#c99326" : "#fff0bd"); s.addColorStop(0.55, t.gold); s.addColorStop(1, light ? "#7a4a0c" : "#c9892b");
    return s;
  };
  x.shadowColor = "rgba(0,0,0,0.35)"; x.shadowBlur = t === THEMES.ivory ? 0 : 14; x.shadowOffsetY = t === THEMES.ivory ? 0 : 5;
  if (te) {
    fit(lines[0], 390, 112, t.text, "400", SCRIPT);
    fit(lines[1], 530, 140, shine(530, 140), "400", SERIF);
  } else {
    fit(lines[0], 370, 140, t.text, "400", SCRIPT);
    fit(lines[1], 520, 138, shine(520, 138), "700", SERIF);
  }
  if (lines[2]) fit(lines[2], 690, 170, shine(690, 170), "700", SERIF);
  x.shadowColor = "transparent"; x.shadowBlur = 0; x.shadowOffsetY = 0;

  // divider with a small flower
  const dy = lines[2] ? 800 : 690;
  x.fillStyle = t.gold; x.fillRect(W / 2 - 250, dy, 200, 2); x.fillRect(W / 2 + 50, dy, 200, 2);
  petals(x, W / 2, dy + 1, 8, 28, 9, t.gold, 1, true);
  if (fest !== "republic") fit(d.message, dy + 65, 40, t.text, "500", SANS, 640);
  else fit(d.message, 930, 36, t.text, "500", SANS, 640);

  // shop panel
  x.save(); x.shadowColor = "rgba(0,0,0,0.3)"; x.shadowBlur = 24; x.shadowOffsetY = 8;
  x.fillStyle = t.panel; x.beginPath();
  if (x.roundRect) x.roundRect(100, 975, 880, 295, 34); else x.rect(100, 975, 880, 295);
  x.fill(); x.restore();
  x.strokeStyle = t.gold; x.lineWidth = 2.5; x.beginPath();
  if (x.roundRect) x.roundRect(114, 989, 852, 267, 24); else x.rect(114, 989, 852, 267);
  x.stroke();
  fit(te ? "మీ శ్రేయోభిలాషులు" : "WITH BEST WISHES FROM", 1032, 28, t.text, "500", SANS, 760);
  fit(d.shop || "Your Shop Name", 1105, 82, shine(1105, 82), "700", SERIF, 790);
  fit(d.address, 1175, 32, t.text, "500", SANS, 790);
  fit(d.phone ? "☎ " + d.phone : "", d.address ? 1224 : 1195, 40, t.text, "600", SANS, 790);

  if (watermark) {
    x.save(); x.translate(W / 2, H / 2); x.rotate(-Math.PI / 5);
    x.font = `700 70px ${SANS}`;
    x.fillStyle = t === THEMES.ivory ? "rgba(90,40,20,0.2)" : "rgba(255,255,255,0.22)";
    for (let y = -780; y <= 780; y += 260) x.fillText("PREVIEW • Nyota Studio • PREVIEW", 0, y);
    x.restore();
  }
}
