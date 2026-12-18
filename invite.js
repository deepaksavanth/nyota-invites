// Shared form + canvas renderer. All artwork is drawn in code (no third-party assets).
const W = 1080, H = 1920, DURATION = 8;

const THEMES = {
  marigold: { name: "Marigold", bg: ["#5c0a14", "#8e1b1f"], ink: "#fff3d6", accent: "#f7b733", petal: "#ff9f1c" },
  midnight: { name: "Midnight", bg: ["#0b1030", "#1d2660"], ink: "#eef0ff", accent: "#d9b65c", petal: "#f4e3a1" },
  rose:     { name: "Rose",     bg: ["#fff7f2", "#f9dcd6"], ink: "#4a1f2a", accent: "#b4536a", petal: "#e98a9d" },
  peacock:  { name: "Peacock",  bg: ["#063b3f", "#0e6b66"], ink: "#f2fff9", accent: "#e8c468", petal: "#7fd8c4" }
};

const OCCASIONS = {
  wedding:      { title: "Wedding Invitation", line: "request the pleasure of your company at the wedding of" },
  engagement:   { title: "Engagement",         line: "invite you to celebrate the engagement of" },
  housewarming: { title: "Griha Pravesh",      line: "invite you to the housewarming of" },
  birthday:     { title: "Birthday Party",     line: "invite you to celebrate the birthday of" }
};

const FIELDS = [
  ["host", "Invitation from", "The Sharma & Iyer families"],
  ["name1", "First name", "Aarav"],
  ["name2", "Second name (leave empty if none)", "Meera"],
  ["date", "Date", "Sunday, 24 January 2027"],
  ["time", "Time", "7:00 PM onwards"],
  ["venue", "Venue", "Lotus Garden, MG Road, Pune"],
  ["note", "Closing line", "Your blessings are our greatest gift"]
];

function buildForm(el, onChange) {
  const add = (label, node) => {
    const l = document.createElement("label");
    l.append(label, node);
    el.append(l);
  };
  const select = (id, map) => {
    const s = document.createElement("select");
    s.id = id;
    for (const [k, v] of Object.entries(map)) s.add(new Option(v.name || v.title, k));
    return s;
  };
  add("Occasion", select("occasion", OCCASIONS));
  add("Design", select("theme", THEMES));
  for (const [id, label, sample] of FIELDS) {
    const i = document.createElement("input");
    i.id = id; i.value = sample; i.maxLength = 80;
    add(label, i);
  }
  el.addEventListener("input", onChange);
}

const FORM_IDS = ["occasion", "theme", ...FIELDS.map(f => f[0])];
const readForm = () => Object.fromEntries(FORM_IDS.map(id => [id, document.getElementById(id).value]));
const writeForm = d => FORM_IDS.forEach(id => { if (typeof d[id] === "string") document.getElementById(id).value = d[id]; });

// UTF-8 safe order code so Hindi, Tamil etc. survive the WhatsApp round trip.
const encodeOrder = d => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d))));
function decodeOrder(text) {
  const m = text.match(/CODE:([A-Za-z0-9+/=]+)/);
  if (!m) throw new Error("No CODE: found in that message");
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0))));
}

const clamp = v => Math.max(0, Math.min(1, v));

function flower(c, x, y, r, color, n = 10) {
  c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    c.beginPath();
    c.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .45, r * .28, a, 0, Math.PI * 2);
    c.fill();
  }
  c.beginPath(); c.arc(x, y, r * .35, 0, Math.PI * 2); c.fill();
}

function decorate(c, key, th, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]);
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  // arch frame
  c.strokeStyle = th.accent;
  for (const [inset, lw] of [[50, 6], [72, 2]]) {
    c.lineWidth = lw;
    c.beginPath();
    c.moveTo(inset, H - inset);
    c.lineTo(inset, 520);
    c.bezierCurveTo(inset, 200, 330, 230, W / 2, inset);
    c.bezierCurveTo(W - 330, 230, W - inset, 200, W - inset, 520);
    c.lineTo(W - inset, H - inset);
    c.closePath(); c.stroke();
  }

  if (key === "marigold") {
    for (let x = 90; x <= 990; x += 75) {
      const drop = 40 + 55 * Math.abs(Math.sin((x - 90) / 225 * Math.PI));
      flower(c, x, 1760 + drop * .5, 34, x % 150 === 90 ? "#ff9f1c" : "#ffd23f", 12);
    }
  } else if (key === "midnight") {
    c.fillStyle = th.accent;
    for (let i = 0; i < 90; i++) {
      c.globalAlpha = .25 + .5 * Math.abs(Math.sin(i * 7 + t * 2));
      c.beginPath(); c.arc((i * 397) % 940 + 70, (i * 631) % 1780 + 70, 1.5 + i % 3, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
  } else if (key === "rose") {
    for (const [x, y] of [[130, 1760], [230, 1810], [950, 1760], [850, 1810], [120, 1660], [960, 1660]])
      flower(c, x, y, 62, th.petal, 7);
  } else {
    // peacock-inspired feather eyes
    for (let i = -3; i <= 3; i++) {
      c.save(); c.translate(W / 2, 1930); c.rotate(i * .28);
      for (const [rx, ry, col] of [[50, 85, th.accent], [34, 60, "#1f9e89"], [18, 32, "#10245c"]]) {
        c.fillStyle = col; c.beginPath(); c.ellipse(0, -200, rx, ry, 0, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
  }

  // top mandala
  c.save(); c.translate(W / 2, 300); c.rotate(t * .15);
  c.globalAlpha = .9;
  flower(c, 0, 0, 90, th.accent, 16);
  flower(c, 0, 0, 52, th.bg[0], 12);
  flower(c, 0, 0, 28, th.accent, 8);
  c.restore(); c.globalAlpha = 1;
}

// Centered text that wraps and shrinks to fit. Returns the y below the block.
function block(c, text, y, size, color, font, alpha, maxLines = 2) {
  if (!text) return y;
  const maxW = 820, words = text.split(/\s+/);
  let lines;
  for (;; size -= 4) {
    c.font = `${font} ${size}px Georgia, "Nirmala UI", serif`;
    lines = [""];
    for (const w of words) {
      const next = (lines.at(-1) + " " + w).trim();
      if (c.measureText(next).width > maxW && lines.at(-1)) lines.push(w);
      else lines[lines.length - 1] = next;
    }
    if ((lines.length <= maxLines && lines.every(l => c.measureText(l).width <= maxW)) || size <= 24) break;
  }
  c.save();
  c.globalAlpha = alpha; c.fillStyle = color; c.textAlign = "center";
  const rise = (1 - alpha) * 30;
  for (const l of lines) { y += size * 1.3; c.fillText(l, W / 2, y + rise, 900); }
  c.restore();
  return y;
}

function render(canvas, d, { t = DURATION, watermark = false, brand = "" } = {}) {
  const c = canvas.getContext("2d");
  const th = THEMES[d.theme] || THEMES.marigold;
  const oc = OCCASIONS[d.occasion] || OCCASIONS.wedding;
  const a = start => clamp((t - start) / 1);
  decorate(c, d.theme, th, t);

  let y = 420;
  y = block(c, oc.title.toUpperCase(), y, 44, th.accent, "bold", a(.2));
  y = block(c, d.host, y + 40, 46, th.ink, "italic", a(.8));
  y = block(c, oc.line, y + 10, 36, th.ink, "", a(1.3));
  y = block(c, d.name1, y + 40, 130, th.accent, "bold", a(2));
  if (d.name2) {
    y = block(c, "&", y, 70, th.ink, "italic", a(2.5));
    y = block(c, d.name2, y, 130, th.accent, "bold", a(3));
  }
  y = block(c, d.date, y + 90, 54, th.ink, "bold", a(3.8));
  y = block(c, d.time, y + 6, 42, th.ink, "", a(4.2));
  y = block(c, d.venue, y + 40, 44, th.ink, "", a(4.8));
  block(c, d.note, y + 60, 38, th.accent, "italic", a(5.6), 3);

  // falling petals
  c.fillStyle = th.petal;
  for (let i = 0; i < 22; i++) {
    const x = (i * 263) % W + Math.sin(t * 1.5 + i) * 30;
    const py = ((i * 419) % H + t * (90 + i % 5 * 25)) % H;
    c.globalAlpha = .55;
    c.beginPath(); c.ellipse(x, py, 13, 7, t + i, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;

  if (watermark) {
    c.save();
    c.translate(W / 2, H / 2); c.rotate(-.5);
    c.font = "bold 76px sans-serif"; c.textAlign = "center";
    c.fillStyle = "rgba(128,128,128,.5)";
    for (let yy = -1100; yy <= 1100; yy += 300) c.fillText(`PREVIEW · ${brand} · PREVIEW`, 0, yy);
    c.restore();
  }
}

// Loops the animation on screen.
function animate(canvas, options) {
  const start = performance.now();
  const tick = now => {
    render(canvas, readForm(), { ...options, t: ((now - start) / 1000) % (DURATION + 2) });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
