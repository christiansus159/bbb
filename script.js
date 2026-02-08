/*
  ============================================
  JAVASCRIPT — Smooth, classy, customizable
  ============================================

  CUSTOMIZE: Names, signature, images, prank intensity, sound, durations.
*/

// -----------------------------
// CUSTOMIZE: constants
// -----------------------------
const NICKNAME = "Paney";          // Change if needed
const SIGNATURE = "[YOUR_NAME]";   // Replace with your name

// CUSTOMIZE: Prank intensity + timing
const PRANK = {
  // Popup "BOO" stays for 0.6–0.9 seconds:
  booDurationMs: 750,      // between 600 and 900
  // Shake lasts ~0.3 seconds:
  shakeDurationMs: 300,
  // Sound via Web Audio (beep/chime), no audio files:
  enableSound: true,
  // Sound settings:
  sound: {
    type: "triangle",      // "sine" | "triangle" | "square" | "sawtooth"
    freqStart: 740,        // Hz
    freqEnd: 1040,         // Hz (little upward chirp)
    durationMs: 140,       // short beep/chime
    volume: 0.06           // keep it gentle
  }
};

// CUSTOMIZE: Particle density
const PARTICLES = {
  petalsCountDesktop: 26,
  petalsCountMobile: 18
};

// -----------------------------
// Reduced motion preference + toggle
// -----------------------------
const motionToggle = document.getElementById("motionToggle");
const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
const rootEl = document.documentElement;

function setReducedMotion(on){
  rootEl.setAttribute("data-reduce-motion", on ? "true" : "false");
  motionToggle.checked = on;
}

// Initialize: respect prefers-reduced-motion
setReducedMotion(!!(prefersReduced && prefersReduced.matches));

// Update if OS setting changes
if (prefersReduced && prefersReduced.addEventListener){
  prefersReduced.addEventListener("change", (e) => setReducedMotion(!!e.matches));
} else if (prefersReduced && prefersReduced.addListener){
  // Safari fallback
  prefersReduced.addListener((e) => setReducedMotion(!!e.matches));
}

// Manual toggle overrides current state
motionToggle.addEventListener("change", () => {
  setReducedMotion(motionToggle.checked);
});

function isReducedMotion(){
  return rootEl.getAttribute("data-reduce-motion") === "true";
}

// -----------------------------
// Inject nickname/signature in multiple places
// -----------------------------
function setText(id, text){
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}
setText("nickKicker", NICKNAME);
setText("nickTitle", NICKNAME);
setText("nickPoem", NICKNAME);
setText("nickIntro", NICKNAME);
setText("sigName", SIGNATURE);

// -----------------------------
// Button: scroll to intro
// -----------------------------
document.querySelectorAll("[data-scroll]").forEach(btn => {
  btn.addEventListener("click", () => {
    const target = btn.getAttribute("data-scroll");
    const el = document.querySelector(target);
    if (el) el.scrollIntoView({ behavior: isReducedMotion() ? "auto" : "smooth", block: "start" });
  });
});

// -----------------------------
// Reveal on scroll (IntersectionObserver)
// -----------------------------
(function setupReveal(){
  const els = Array.from(document.querySelectorAll(".reveal"));
  if (isReducedMotion()){
    els.forEach(el => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries){
      if (e.isIntersecting){
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
})();


// -----------------------------
// Surprise note + heart confetti
// -----------------------------
const surpriseBtn = document.getElementById("surpriseBtn");

// Create surprise note container dynamically
const heroSection = document.getElementById("paney");
const note = document.createElement("div");
note.className = "surprise";
note.setAttribute("role", "region");
note.setAttribute("aria-live", "polite");
note.innerHTML = `
  <p class="note-title">A little secret for you, ${escapeHtml(NICKNAME)} ✨</p>
  <p class="small" style="margin:0;">
    If you ever have a day that feels heavy, you can always chat me and remember this:
    I love you in the big moments, and I love you just as much in the quiet ones.
  </p>
`;
heroSection.insertAdjacentElement("afterend", note);

surpriseBtn.addEventListener("click", async () => {
  note.classList.add("show");
  note.scrollIntoView({ behavior: isReducedMotion() ? "auto" : "smooth", block: "center" });
  fireConfettiHearts(isReducedMotion() ? 1400 : 2600);

  if (!isReducedMotion()){
    note.animate(
      [
        { transform: "translateY(0)", boxShadow: "0 0 0 rgba(0,0,0,0)" },
        { transform: "translateY(-2px)", boxShadow: "0 26px 60px rgba(43,13,27,.14)" },
        { transform: "translateY(0)", boxShadow: "0 0 0 rgba(0,0,0,0)" }
      ],
      { duration: 900, easing: "ease-in-out" }
    );
  }
});

// -----------------------------
// Background floating petals/hearts particles
// -----------------------------
const petalsCanvas = document.getElementById("petals");
const petalsCtx = petalsCanvas.getContext("2d", { alpha: true });

const petals = [];
let petalsRunning = true;

function resizeCanvas(c){
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  c.width = Math.floor(window.innerWidth * dpr);
  c.height = Math.floor(window.innerHeight * dpr);
  c.style.width = window.innerWidth + "px";
  c.style.height = window.innerHeight + "px";
  return dpr;
}

let petalsDpr = resizeCanvas(petalsCanvas);

function rand(min, max){ return Math.random() * (max - min) + min; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

function makePetal(){
  const isHeart = Math.random() < 0.42;
  const size = rand(10, 22);
  const speed = rand(0.25, 0.75) * (isReducedMotion() ? 0.35 : 1);
  const drift = rand(-0.25, 0.25);
  const rot = rand(0, Math.PI * 2);
  const rotSpeed = rand(-0.008, 0.008) * (isReducedMotion() ? 0.35 : 1);
  const x = rand(0, window.innerWidth);
  const y = rand(-window.innerHeight, 0);
  const alpha = rand(0.35, 0.85);
  const huePick = Math.random();
  const color =
    huePick < 0.65 ? `rgba(255, 79, 167, ${alpha})` :
    huePick < 0.90 ? `rgba(255, 158, 203, ${alpha})` :
                     `rgba(216, 179, 95, ${alpha})`;
  return { x, y, size, speed, drift, rot, rotSpeed, isHeart, color, wobble: rand(0, 1000) };
}

function initPetals(){
  petals.length = 0;
  const count = window.innerWidth < 700 ? PARTICLES.petalsCountMobile : PARTICLES.petalsCountDesktop;
  for (let i=0; i<count; i++) petals.push(makePetal());
}

function drawHeart(ctx, x, y, s, rot, color){
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s/18, s/18);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(0, -2, -10, -2, -10, 6);
  ctx.bezierCurveTo(-10, 14, 0, 18, 0, 24);
  ctx.bezierCurveTo(0, 18, 10, 14, 10, 6);
  ctx.bezierCurveTo(10, -2, 0, -2, 0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPetal(ctx, x, y, s, rot, color){
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.55);
  ctx.bezierCurveTo(s*0.55, -s*0.20, s*0.50, s*0.45, 0, s*0.55);
  ctx.bezierCurveTo(-s*0.50, s*0.45, -s*0.55, -s*0.20, 0, -s*0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function animatePetals(){
  if (!petalsRunning) return;
  petalsCtx.clearRect(0, 0, petalsCanvas.width, petalsCanvas.height);

  const t = performance.now();
  const w = window.innerWidth;
  const h = window.innerHeight;

  petalsCtx.save();
  petalsCtx.scale(petalsDpr, petalsDpr);

  for (const p of petals){
    const wob = Math.sin((t * 0.001) + p.wobble) * (isReducedMotion() ? 0.25 : 1);
    p.x += (p.drift + wob * 0.15);
    p.y += p.speed;
    p.rot += p.rotSpeed;

    if (p.y > h + 40){ p.y = -40; p.x = rand(0, w); }
    if (p.x < -40) p.x = w + 40;
    if (p.x > w + 40) p.x = -40;

    if (p.isHeart) drawHeart(petalsCtx, p.x, p.y, p.size, p.rot, p.color);
    else drawPetal(petalsCtx, p.x, p.y, p.size, p.rot, p.color);
  }

  petalsCtx.restore();
  requestAnimationFrame(animatePetals);
}

initPetals();
animatePetals();

window.addEventListener("resize", () => {
  petalsDpr = resizeCanvas(petalsCanvas);
  initPetals();
}, { passive: true });

const reduceObserver = new MutationObserver(() => {
  if (isReducedMotion()){
    petals.forEach(p => { p.speed = clamp(p.speed, 0.08, 0.25); p.rotSpeed *= 0.35; });
  }else{
    initPetals();
  }
});
reduceObserver.observe(rootEl, { attributes: true, attributeFilter: ["data-reduce-motion"] });

// -----------------------------
// Confetti hearts (Canvas)
// -----------------------------
const confettiCanvas = document.getElementById("confetti");
const confettiCtx = confettiCanvas.getContext("2d", { alpha: true });
let confettiDpr = resizeCanvas(confettiCanvas);
let confettiPieces = [];
let confettiRAF = null;

window.addEventListener("resize", () => {
  confettiDpr = resizeCanvas(confettiCanvas);
}, { passive: true });

function makeConfettiPiece(){
  const x = rand(0, window.innerWidth);
  const y = rand(-20, window.innerHeight * 0.25);
  const size = rand(10, 18);
  const vy = rand(1.2, 2.4) * (isReducedMotion() ? 0.6 : 1);
  const vx = rand(-0.8, 0.8) * (isReducedMotion() ? 0.6 : 1);
  const rot = rand(0, Math.PI * 2);
  const vr = rand(-0.06, 0.06) * (isReducedMotion() ? 0.6 : 1);
  const life = rand(900, 1700);
  const colorPick = Math.random();
  const color =
    colorPick < 0.55 ? "rgba(255,79,167,0.85)" :
    colorPick < 0.90 ? "rgba(255,158,203,0.78)" :
                       "rgba(216,179,95,0.70)";
  return { x, y, vx, vy, size, rot, vr, life, born: performance.now(), color };
}

function fireConfettiHearts(durationMs){
  confettiCanvas.classList.add("show");
  confettiPieces = [];
  const count = isReducedMotion() ? 40 : 70;
  for (let i=0; i<count; i++) confettiPieces.push(makeConfettiPiece());

  const start = performance.now();
  const end = start + durationMs;

  cancelAnimationFrame(confettiRAF);
  function frame(now){
    confettiCtx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
    confettiCtx.save();
    confettiCtx.scale(confettiDpr, confettiDpr);

    for (const c of confettiPieces){
      const age = now - c.born;
      const t = clamp(age / c.life, 0, 1);

      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.012;
      c.rot += c.vr;

      const alpha = (1 - t) * 0.95;

      confettiCtx.save();
      confettiCtx.globalAlpha = alpha;
      drawHeart(confettiCtx, c.x, c.y, c.size, c.rot, c.color);
      confettiCtx.restore();

      if (c.y > window.innerHeight + 30 || t >= 1){
        Object.assign(c, makeConfettiPiece());
      }
    }

    confettiCtx.restore();

    if (now < end){
      confettiRAF = requestAnimationFrame(frame);
    } else {
      confettiCtx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
      confettiCanvas.classList.remove("show");
    }
  }
  confettiRAF = requestAnimationFrame(frame);
}

// -----------------------------
// Helpers
// -----------------------------
function wait(ms){ return new Promise(res => setTimeout(res, ms)); }
function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[m]));
}

// -----------------------------
// Accessibility: ensure focus target after nav click
// -----------------------------
document.querySelectorAll(".nav a").forEach(a => {
  a.addEventListener("click", () => {
    const href = a.getAttribute("href");
    const el = href ? document.querySelector(href) : null;
    if (el){
      setTimeout(() => el.focus({ preventScroll: true }), 250);
    }
  });
});
