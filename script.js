// ===== শুধু এই অংশটা নিজের মতো বদলাও =====
const CONFIG = {
  name: "আমার প্রিয়তমা",
  letter: `প্রিয়তমা,

আরেকটা বছর শেষ হচ্ছে, আর আমার সবচেয়ে বড় পাওয়া এখনও তুমি।
আমার ভালো দিনগুলোকে তুমি আরও সুন্দর করো, আর কঠিন দিনগুলোকে সহজ।

২০২৭ সালে তোমার প্রতিটা স্বপ্নের পাশে আমি থাকতে চাই।
শুভ নববর্ষ! ❤️

— তোমার তাহসিন`,
  photos: [
    { file: "photo1.jpg", caption: "আমাদের শুরু" },
    { file: "photo2.jpg", caption: "প্রিয় মুহূর্ত" },
    { file: "photo3.jpg", caption: "সবসময় একসাথে" }
  ],
  promises: [
    ["প্রথম ওয়াদা", "তোমাকে আরও সময় দেবো ⏳"],
    ["দ্বিতীয় ওয়াদা", "রাগ হলেও কথা বন্ধ করবো না 🤝"],
    ["তৃতীয় ওয়াদা", "একসাথে নতুন জায়গায় ঘুরতে যাবো 🌍"]
  ]
};
// ==========================================

const $ = id => document.getElementById(id);
$("name").textContent = CONFIG.name;

CONFIG.photos.forEach(p => {
  const f = document.createElement("figure");
  f.innerHTML = `<img src="${p.file}" alt="${p.caption}"><figcaption>${p.caption}</figcaption>`;
  f.querySelector("img").onerror = e => e.target.remove(); // ছবি না থাকলে শুধু লেখা
  $("photos").append(f);
});

CONFIG.promises.forEach(([title, text]) => {
  const b = document.createElement("button");
  b.textContent = title;
  b.onclick = () => { b.textContent = text; b.classList.add("open"); burst(innerWidth / 2, innerHeight * 0.2); boom(0.3); };
  $("promises").append(b);
});

// স্ক্রিন বদলানো
let typing;
document.querySelectorAll("[data-go]").forEach(btn => btn.onclick = () => {
  document.querySelector(".active").classList.remove("active");
  $(btn.dataset.go).classList.add("active");
  scrollTo(0, 0);
  initSound();
  $("music").play().catch(() => {}); // ট্যাপের পরেই গান চলতে পারে
  textOn = btn.dataset.go === "s2";
  if (textOn) makeText();
  if (btn.dataset.go === "s3") typeLetter();
});

function typeLetter() {
  clearInterval(typing);
  const chars = [...new Intl.Segmenter("bn").segment(CONFIG.letter)].map(s => s.segment);
  let i = 0;
  $("letter").textContent = "";
  typing = setInterval(() => {
    if (i >= chars.length) return clearInterval(typing);
    $("letter").textContent += chars[i++];
  }, 45);
}

// কাউন্টডাউন ও তালা: বাংলাদেশ সময় ৩১ ডিসেম্বর রাত ১২টা
const UNLOCK = new Date("2027-01-01T00:00:00+06:00").getTime();
const preview = new URLSearchParams(location.search).has("preview"); // নিজে পরীক্ষার জন্য
function tick() {
  const left = Math.max(0, UNLOCK - Date.now());
  const s = Math.ceil(left / 1000);
  $("d").textContent = Math.floor(s / 86400);
  $("h").textContent = Math.floor(s / 3600) % 24;
  $("m").textContent = Math.floor(s / 60) % 60;
  $("sec").textContent = s % 60;
  if (left === 0 || preview) {
    $("open").disabled = false;
    $("open").textContent = "উপহার খোলো 🎁";
    $("gift").classList.add("ready");
    $("status").textContent = left === 0 ? "নতুন বছর এসে গেছে! 🎉" : "Preview mode";
  }
}
tick();
setInterval(tick, 250);

// ===== আতশবাজির শব্দ (আলাদা sound file লাগবে না) =====
let audio, noise, muted = false;
function initSound() {
  if (audio) return audio.resume();
  audio = new (window.AudioContext || window.webkitAudioContext)();
  noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function fade(volume, at, length) {
  const g = audio.createGain();
  g.gain.setValueAtTime(volume, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + length);
  g.connect(audio.destination);
  return g;
}
function hiss(type, freq, volume, at, length) {
  const src = audio.createBufferSource(), f = audio.createBiquadFilter();
  src.buffer = noise;
  f.type = type; f.frequency.value = freq;
  src.connect(f).connect(fade(volume, at, length));
  src.start(at, Math.random()); src.stop(at + length);
}
function whistle() {
  if (!audio || muted || audio.state !== "running") return;
  const o = audio.createOscillator(), t = audio.currentTime;
  o.frequency.setValueAtTime(500, t);
  o.frequency.exponentialRampToValueAtTime(1500, t + 0.7);
  o.connect(fade(0.05, t, 0.75));
  o.start(t); o.stop(t + 0.75);
}
function boom(volume = 0.5) {
  if (!audio || muted || audio.state !== "running") return;
  const t = audio.currentTime;
  // গভীর "ধুম": নিচু সুর দ্রুত আরও নিচে নামে
  const o = audio.createOscillator();
  o.frequency.setValueAtTime(110, t);
  o.frequency.exponentialRampToValueAtTime(30, t + 0.6);
  o.connect(fade(volume * 1.4, t, 1.3));
  o.start(t); o.stop(t + 1.3);
  hiss("lowpass", 220, volume * 1.6, t, 1.6);          // গুমগুম প্রতিধ্বনি
  for (let i = 0; i < 10; i++)                          // হালকা চিড়চিড়
    hiss("bandpass", 1800, volume * 0.2, t + 0.2 + Math.random() * 0.8, 0.05);
}
$("mute").onclick = () => {
  muted = !muted;
  $("music").muted = muted;
  $("mute").textContent = muted ? "🔇" : "🔊";
};
$("music").volume = 0.45;

// ===== আকাশ ও আতশবাজি =====
const canvas = $("sky"), ctx = canvas.getContext("2d");
let W, H, sparks = [], textDots = [], rockets = [], textOn = false, textStart = 0;

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
addEventListener("resize", () => { resize(); if (textOn) makeText(); });

const sprites = {}; // প্রতিটা রঙের জ্বলজ্বলে বিন্দু একবার বানিয়ে রাখা
function glow(x, y, r, hue) {
  if (!sprites[hue]) {
    const c = sprites[hue] = document.createElement("canvas");
    c.width = c.height = 32;
    const g = c.getContext("2d"), grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "#fff");
    grad.addColorStop(0.25, `hsl(${hue},100%,65%)`);
    grad.addColorStop(1, `hsla(${hue},100%,50%,0)`);
    g.fillStyle = grad; g.fillRect(0, 0, 32, 32);
  }
  ctx.drawImage(sprites[hue], x - r, y - r, r * 2, r * 2);
}

function burst(x, y, hue = Math.floor(Math.random() * 360), count = 80) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, v = Math.random() * 5 + 1;
    sparks.push({ x, y, dx: Math.cos(a) * v, dy: Math.sin(a) * v, life: 1, hue });
  }
}
addEventListener("pointerdown", e => {
  if (e.target.closest("button")) return;
  initSound(); burst(e.clientX, e.clientY); boom(0.35);
});
setInterval(() => {
  if (document.hidden) return;
  // লেখা থাকলে শুধু দুই পাশে ফুটবে, যাতে লেখা ঢেকে না যায়
  const x = textOn ? (Math.random() < 0.5 ? 0.08 : 0.92) * W : Math.random() * W;
  burst(x, Math.random() * H * 0.5, undefined, textOn ? 40 : 80);
  boom(textOn ? 0.08 : 0.2);
}, 2500);

function makeText() {
  const off = document.createElement("canvas");
  off.width = W; off.height = H;
  const o = off.getContext("2d", { willReadFrequently: true });
  textDots = []; rockets = [];
  textStart = performance.now();
  let delay = 0;
  // [শব্দ, উপর থেকে অবস্থান, প্রস্থ, সর্বোচ্চ উচ্চতা, রঙ]
  [["HAPPY", 0.17, 0.82, 0.15, 45],
   ["NEW YEAR", 0.33, 0.9, 0.12, 335],
   ["2027", 0.53, 0.9, 0.23, 190]].forEach(([word, pos, wide, tall, hue]) => {
    const font = px => `900 ${px}px "Arial Black", Arial`;
    o.font = font(100);
    const chars = [...word], space = 12;
    const widths = chars.map(c => o.measureText(c).width + space);
    const total = widths.reduce((a, b) => a + b, 0);
    const size = Math.min(100 * Math.min(W * wide, 900) / total, H * tall);
    const k = size / 100, y = H * pos;
    const gap = Math.max(4, Math.round(size / 17));
    let left = (W - total * k) / 2;
    chars.forEach((ch, i) => {
      const cx = left + widths[i] * k / 2;
      left += widths[i] * k;
      if (ch === " ") return;
      o.clearRect(0, 0, W, H);
      o.font = font(size);
      o.textAlign = "center"; o.textBaseline = "middle";
      o.fillText(ch, cx, y);
      const x0 = Math.max(0, Math.floor(cx - size)), y0 = Math.max(0, Math.floor(y - size));
      const img = o.getImageData(x0, y0, Math.ceil(size * 2), Math.ceil(size * 2));
      rockets.push({ x: cx, y, hue, start: delay, up: false, done: false });
      for (let py = 0; py < img.height; py += gap)
        for (let px = 0; px < img.width; px += gap)
          if (img.data[(py * img.width + px) * 4 + 3] >= 128)
            textDots.push({ tx: x0 + px, ty: y0 + py, x: cx, y, hue, r: gap * 0.9, start: delay + 800 });
      delay += 380;
    });
    delay += 800;
  });
}

(function draw() {
  // আগের ফ্রেম আস্তে আস্তে মুছলে আলোর লেজ তৈরি হয়
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "rgba(0,0,0,.3)";
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "lighter";

  sparks = sparks.filter(p => p.life > 0);
  for (const p of sparks) {
    p.x += p.dx; p.y += p.dy; p.dy += 0.04; p.dx *= 0.98; p.life -= 0.014;
    glow(p.x, p.y, 6 * p.life, p.hue);
  }

  if (textOn) {
    const t = performance.now() - textStart;
    for (const k of rockets) {
      const p = (t - k.start) / 800;
      if (p < 0 || k.done) continue;
      if (!k.up) { k.up = true; whistle(); }
      if (p >= 1) { k.done = true; burst(k.x, k.y, k.hue, 35); boom(); continue; }
      glow(k.x, H - (H - k.y) * (1 - (1 - p) ** 2), 9, k.hue);
    }
    for (const d of textDots) {
      if (t < d.start) continue;
      d.x += (d.tx - d.x) * 0.1;
      d.y += (d.ty - d.y) * 0.1;
      glow(d.x, d.y, d.r * (0.85 + Math.random() * 0.3), d.hue);
    }
  }
  requestAnimationFrame(draw);
})();

// ===== touch ছাড়াই চালু করার চেষ্টা =====
initSound(); // browser অনুমতি দিলে সাথে সাথে শব্দ হবে
$("music").play().catch(() => {});
// অনুমতি না দিলে প্রথম যেকোনো ছোঁয়াতেই চালু হবে
["pointerdown", "touchend", "keydown"].forEach(type => addEventListener(type, () => {
  initSound();
  $("music").play().catch(() => {});
}));
// রাত ১২টা বাজলে (বা পরে link খুললে) নিজে থেকেই আতশবাজির page খুলবে
const auto = setInterval(() => {
  if (Date.now() < UNLOCK) return;
  clearInterval(auto);
  if ($("s1").classList.contains("active")) $("open").click();
}, 1000);
