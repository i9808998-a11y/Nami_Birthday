/* =====================================================
   BIRTHDAY SURPRISE WEBSITE — SHARED SCRIPT
   ===================================================== */

/* ---- 1. CONFIG — edit her name here, used across all pages ---- */
const CONFIG = {
  name: "Namitha",                 // <-- change to her name
  musicSrc: "musicb.mp3"         // <-- put a soft instrumental file named music.mp3 next to these files
};

document.addEventListener("DOMContentLoaded", () => {
  insertName();
  setupCursorGlow();
  setupParticles();
  setupNavbar();
  setupMusic();
  setupScrollReveal();
  setupGalleryModal();
  setupTypingMessages();
  setupSurprise();
});

/* ---- Insert her name wherever data-name attribute is found ---- */
function insertName(){
  document.querySelectorAll("[data-name]").forEach(el => {
    el.textContent = CONFIG.name;
  });
  document.title = document.title.replace("{name}", CONFIG.name);
}

/* =====================================================
   CUSTOM CURSOR GLOW TRAIL
   ===================================================== */
function setupCursorGlow(){
  const glow = document.getElementById("cursor-glow");
  if (!glow) return;
  let mx = window.innerWidth/2, my = window.innerHeight/2;
  let gx = mx, gy = my;

  window.addEventListener("mousemove", e => {
    mx = e.clientX; my = e.clientY;
    glow.style.opacity = "1";
  });
  window.addEventListener("mouseleave", () => glow.style.opacity = "0");

  function animateGlow(){
    gx += (mx - gx) * 0.18;
    gy += (my - gy) * 0.18;
    glow.style.left = gx + "px";
    glow.style.top = gy + "px";
    requestAnimationFrame(animateGlow);
  }
  animateGlow();

  document.querySelectorAll("a, button, .gallery-item").forEach(el => {
    el.addEventListener("mouseenter", () => { glow.style.width = "50px"; glow.style.height = "50px"; });
    el.addEventListener("mouseleave", () => { glow.style.width = "26px"; glow.style.height = "26px"; });
  });
}

/* =====================================================
   FLOATING HEARTS / PARTICLES BACKGROUND
   ===================================================== */
function setupParticles(){
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w, h, particles;

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const COLORS = ["rgba(255,158,199,0.55)", "rgba(217,200,255,0.55)", "rgba(255,217,138,0.5)", "rgba(255,255,255,0.6)"];

  function makeParticle(){
    return {
      x: Math.random() * w,
      y: h + Math.random() * 100,
      size: 8 + Math.random() * 14,
      speed: 0.4 + Math.random() * 0.9,
      drift: (Math.random() - 0.5) * 0.6,
      color: COLORS[Math.floor(Math.random()*COLORS.length)],
      sway: Math.random() * Math.PI * 2,
      opacity: 0.4 + Math.random()*0.5
    };
  }

  const count = window.innerWidth < 600 ? 18 : 32;
  particles = Array.from({length: count}, makeParticle);

  function drawHeart(p){
    ctx.save();
    ctx.translate(p.x, p.y);
    const s = p.size / 18;
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(0, 0, -8, -3, -8, -8);
    ctx.bezierCurveTo(-8, -13, -2, -13, 0, -7);
    ctx.bezierCurveTo(2, -13, 8, -13, 8, -8);
    ctx.bezierCurveTo(8, -3, 0, 0, 0, 4);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.opacity;
    ctx.fill();
    ctx.restore();
  }

  function loop(){
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.sway += 0.01;
      p.y -= p.speed;
      p.x += Math.sin(p.sway) * 0.4 + p.drift * 0.2;
      drawHeart(p);
      if (p.y < -30){
        Object.assign(p, makeParticle(), { y: h + 20 });
      }
    });
    requestAnimationFrame(loop);
  }
  loop();
}

/* =====================================================
   NAVBAR — mobile toggle + active link highlight
   ===================================================== */
function setupNavbar(){
  const hamburger = document.querySelector(".hamburger");
  const navLinks = document.querySelector(".nav-links");
  if (hamburger && navLinks){
    hamburger.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a").forEach(a =>
      a.addEventListener("click", () => navLinks.classList.remove("open"))
    );
  }
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(a => {
    if (a.getAttribute("href") === current) a.classList.add("active");
  });
}

/* =====================================================
   BACKGROUND MUSIC — play/pause, persists across pages
   ===================================================== */
function setupMusic(){
  const btn = document.getElementById("music-toggle");
  if (!btn) return;
  const audio = document.getElementById("bg-music");
  if (audio) audio.src = CONFIG.musicSrc;

  let playing = localStorage.getItem("bday-music-playing") === "true";

  function reflect(){
    btn.textContent = playing ? "♪" : "♫";
    btn.classList.toggle("playing", playing);
  }

  if (audio){
    audio.volume = 0.3;
    if (playing){
      audio.play().catch(() => { playing = false; reflect(); });
    }
  }
  reflect();

  btn.addEventListener("click", () => {
    playing = !playing;
    localStorage.setItem("bday-music-playing", playing);
    if (audio){
      if (playing) audio.play().catch(()=>{});
      else audio.pause();
    }
    reflect();
  });
}

/* gentle volume increase, used by the surprise page */
function swellMusic(targetVolume = 0.8, duration = 2500){
  const audio = document.getElementById("bg-music");
  if (!audio || audio.paused) return;
  const startVol = audio.volume;
  const start = performance.now();
  function step(now){
    const t = Math.min(1, (now - start) / duration);
    audio.volume = startVol + (targetVolume - startVol) * t;
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* =====================================================
   SCROLL REVEAL (timeline items, gallery items, etc.)
   ===================================================== */
function setupScrollReveal(){
  const targets = document.querySelectorAll(".timeline-item, .gallery-item");
  if (!targets.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting){
        setTimeout(() => entry.target.classList.add("in-view"), i * 60);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  targets.forEach(t => observer.observe(t));
}

/* =====================================================
   GALLERY MODAL
   ===================================================== */
function setupGalleryModal(){
  const items = document.querySelectorAll(".gallery-item");
  const overlay = document.getElementById("modal-overlay");
  if (!items.length || !overlay) return;

  const modalBox = document.getElementById("modal-box");
  const modalImg = document.getElementById("modal-img");
  const modalCaption = document.getElementById("modal-caption");
  const modalEnd = document.getElementById("modal-end");
  const closeBtn = document.getElementById("modal-close");
  const prevBtn = document.getElementById("modal-prev");
  const nextBtn = document.getElementById("modal-next");

  const data = Array.from(items).map(item => ({
    src: item.querySelector("img").src,
    caption: item.dataset.caption || ""
  }));
  let index = 0;
  let atEnd = false;

  function renderPhoto(i){
    atEnd = false;
    modalEnd.classList.remove("active");
    modalBox.style.display = "";
    index = i;
    modalImg.src = data[index].src;
    modalCaption.textContent = data[index].caption;
  }

  function renderEnd(){
    atEnd = true;
    modalBox.style.display = "none";
    modalEnd.classList.add("active");
  }

  function open(i){
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
    renderPhoto(i);
  }
  function close(){
    overlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  function goNext(){
    if (atEnd) return; // already at the end card, nothing further
    if (index >= data.length - 1){
      // last photo -> reveal the "message for you" card instantly, no repeating photos
      renderEnd();
    } else {
      renderPhoto(index + 1);
    }
  }
  function goPrev(){
    if (atEnd){
      renderPhoto(data.length - 1);
      return;
    }
    if (index <= 0) return; // first photo, nothing before it
    renderPhoto(index - 1);
  }

  items.forEach((item, i) => item.addEventListener("click", () => open(i)));
  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
  prevBtn.addEventListener("click", goPrev);
  nextBtn.addEventListener("click", goNext);
  document.addEventListener("keydown", e => {
    if (!overlay.classList.contains("active")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") goPrev();
    if (e.key === "ArrowRight") goNext();
  });
}

/* =====================================================
   TYPING / APPEARING MESSAGES (message.html)
   ===================================================== */
function setupTypingMessages(){
  const stream = document.getElementById("message-stream");
  if (!stream) return;

  const messages = [
    `You are someone truly special, ${CONFIG.name} — today and always.`,
    `Your smile makes everything brighter, even on the quietest days.`,
    `Thank you for the warmth, the laughter, and every little memory shared.`,
    `May this new year bring you calm mornings and joyful surprises.`,
    `Wishing you endless happiness, today and in all the days ahead.`
  ];

  let i = 0;
  function nextMessage(){
    if (i >= messages.length){
      const hint = document.getElementById("message-wait-hint");
      if (hint) hint.style.display = "none";
      const final = document.getElementById("message-final");
      if (final) final.classList.add("show");
      return;
    }
    const bubble = document.createElement("div");
    bubble.className = "message-bubble glass-card";
    const dots = document.createElement("span");
    dots.className = "typing-dots";
    dots.innerHTML = "<span></span><span></span><span></span>";
    bubble.appendChild(dots);
    stream.appendChild(bubble);
    requestAnimationFrame(() => bubble.classList.add("show"));

    // a little pause with bouncing dots before the words appear, like she's waiting for it
    setTimeout(() => {
      bubble.removeChild(dots);
      typeText(bubble, messages[i], () => {
        i++;
        setTimeout(nextMessage, 650);
      });
    }, 850);
  }

  function typeText(el, text, done){
    let c = 0;
    const cursorSpan = document.createElement("span");
    cursorSpan.className = "cursor-blink";
    function tick(){
      el.textContent = text.slice(0, c);
      el.appendChild(cursorSpan);
      c++;
      if (c <= text.length){
        setTimeout(tick, 28 + Math.random() * 22);
      } else {
        cursorSpan.remove();
        done();
      }
    }
    tick();
  }

  setTimeout(nextMessage, 500);
}

/* =====================================================
   SURPRISE PAGE — confetti, cake reveal, fireworks
   ===================================================== */
function setupSurprise(){
  const btn = document.getElementById("surprise-btn");
  if (!btn) return;
  const reveal = document.getElementById("surprise-reveal");
  const pre = document.getElementById("surprise-pre");

  btn.addEventListener("click", () => {
    pre.style.transition = "opacity .5s ease";
    pre.style.opacity = "0";
    setTimeout(() => {
      pre.style.display = "none";
      reveal.classList.add("active");
      launchConfetti();
      startFireworks();
      swellMusic(0.85, 3000);
    }, 500);
  });
}

/* ----- confetti (DOM pieces) ----- */
function launchConfetti(){
  const colors = ["#ff9ec7", "#d9c8ff", "#ffd98a", "#ffffff", "#b9a4f5"];
  const total = window.innerWidth < 600 ? 60 : 120;
  for (let i = 0; i < total; i++){
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    const size = 6 + Math.random() * 8;
    piece.style.width = size + "px";
    piece.style.height = size * (Math.random() > 0.5 ? 1 : 2.4) + "px";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.opacity = 0.85 + Math.random() * 0.15;
    document.body.appendChild(piece);

    const duration = 2800 + Math.random() * 2200;
    const rotation = (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540);
    const drift = (Math.random() - 0.5) * 200;

    piece.animate([
      { transform: `translate(0,0) rotate(0deg)`, top: "-20px" },
      { transform: `translate(${drift}px, 100vh) rotate(${rotation}deg)`, top: "100vh" }
    ], { duration, easing: "cubic-bezier(.25,.46,.45,.94)", fill: "forwards" });

    setTimeout(() => piece.remove(), duration + 200);
  }
}

/* ----- fireworks (canvas) ----- */
function startFireworks(){
  const canvas = document.getElementById("fireworks-canvas");
  if (!canvas) return;
  canvas.style.display = "block";
  const ctx = canvas.getContext("2d");
  let w, h;
  function resize(){ w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener("resize", resize);

  const COLORS = ["#ff9ec7", "#d9c8ff", "#ffd98a", "#ffffff", "#7fd8c9"];
  let particles = [];

  function spawnBurst(x, y){
    const count = 36;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < count; i++){
      const angle = (Math.PI * 2 * i) / count;
      const speed = 2 + Math.random() * 3.5;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 60 + Math.random() * 20,
        age: 0,
        color
      });
    }
  }

  function loop(){
    ctx.fillStyle = "rgba(0,0,0,0.08)";
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04; // gravity
      p.age++;
      const alpha = Math.max(0, 1 - p.age / p.life);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    particles = particles.filter(p => p.age < p.life);

    requestAnimationFrame(loop);
  }
  loop();

  let bursts = 0;
  const burstInterval = setInterval(() => {
    spawnBurst(w * (0.2 + Math.random() * 0.6), h * (0.18 + Math.random() * 0.35));
    bursts++;
    if (bursts >= 14) clearInterval(burstInterval);
  }, 550);
}
