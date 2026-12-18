// Shared poster renderer (1080x1350).
const FESTIVALS = {
  newyear:   { label: "New Year 2027",  en: ["Happy", "New Year", "2027"], te: ["నూతన సంవత్సర", "శుభాకాంక్షలు", "2027"] },
  sankranti: { label: "Sankranti",      en: ["Happy", "Sankranti", ""],    te: ["సంక్రాంతి", "శుభాకాంక్షలు", ""] },
  christmas: { label: "Christmas",      en: ["Merry", "Christmas", ""],    te: ["క్రిస్మస్", "శుభాకాంక్షలు", ""] },
  republic:  { label: "Republic Day",   en: ["Happy", "Republic Day", ""], te: ["గణతంత్ర దినోత్సవ", "శుభాకాంక్షలు", ""] }
};
const THEMES = {
  maroon: { a: "#6d0f1f", b: "#2a0309", gold: "#f4c35a", text: "#fff6e3" },
  navy:   { a: "#132a5e", b: "#050b1f", gold: "#e9c87a", text: "#eef3ff" },
  green:  { a: "#0d5c46", b: "#032219", gold: "#f1d27b", text: "#f3fff9" }
};
function drawPoster(canvas, d, watermark) {
  const W = 1080, H = 1350, x = canvas.getContext("2d");
  canvas.width = W; canvas.height = H;
  const t = THEMES[d.theme] || THEMES.maroon;
  const f = FESTIVALS[d.festival] || FESTIVALS.newyear;
  const lines = d.lang === "te" ? f.te : f.en;
  const g = x.createRadialGradient(W / 2, H * 0.4, 50, W / 2, H * 0.4, H * 0.8);
  g.addColorStop(0, t.a); g.addColorStop(1, t.b);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // firework bursts
  [[200, 230, 130], [880, 190, 100], [920, 720, 80], [150, 760, 70]].forEach(([cx, cy, r]) => {
    x.strokeStyle = t.gold; x.fillStyle = t.gold; x.lineWidth = 3; x.globalAlpha = 0.45;
    for (let i = 0; i < 18; i++) {
      const a = i * Math.PI / 9;
      x.beginPath();
      x.moveTo(cx + Math.cos(a) * r * 0.35, cy + Math.sin(a) * r * 0.35);
      x.lineTo(cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85);
      x.stroke();
      x.beginPath(); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5, 0, 7); x.fill();
    }
    x.globalAlpha = 1;
  });
  x.strokeStyle = t.gold;
  x.lineWidth = 6; x.strokeRect(36, 36, W - 72, H - 72);
  x.lineWidth = 2; x.strokeRect(54, 54, W - 108, H - 108);
  x.textAlign = "center"; x.textBaseline = "middle";
  const fit = (str, y, size, color, weight, family) => {
    if (!str) return;
    do { x.font = `${weight} ${size}px ${family}`; size -= 2; }
    while (x.measureText(str).width > W - 180 && size > 20);
    x.fillStyle = color; x.fillText(str, W / 2, y);
  };
  const serif = "Georgia, 'Nirmala UI', 'Noto Sans Telugu', serif";
  const sans = "'Segoe UI', 'Nirmala UI', 'Noto Sans Telugu', sans-serif";
  fit(lines[0], 340, d.lang === "te" ? 92 : 100, t.text, "italic", serif);
  fit(lines[1], 490, d.lang === "te" ? 120 : 160, t.gold, "bold", serif);
  fit(lines[2], 650, 150, t.text, "bold", serif);
  fit(d.message, 820, 40, t.text, "normal", sans);
  x.fillStyle = t.gold; x.fillRect(90, 920, W - 180, 3);
  fit(d.lang === "te" ? "మీ శ్రేయోభిలాషులు" : "With best wishes from", 975, 34, t.text, "normal", sans);
  fit(d.shop || "Your Shop Name", 1070, 84, t.gold, "bold", serif);
  fit(d.address, 1160, 36, t.text, "normal", sans);
  fit(d.phone ? "☎ " + d.phone : "", 1230, 44, t.text, "bold", sans);
  if (watermark) {
    x.save(); x.translate(W / 2, H / 2); x.rotate(-Math.PI / 5);
    x.font = `bold 74px ${sans}`; x.fillStyle = "rgba(255,255,255,0.28)";
    for (let y = -800; y <= 800; y += 260) x.fillText("PREVIEW • Nyota Studio • PREVIEW", 0, y);
    x.restore();
  }
}
