/* =============================================
   IVHA SCRAPBOOK v2 — script.js
   GSAP + ScrollTrigger | Enhanced Animations
   ============================================= */
gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────────────────────────────
   0. SPLASH SCREEN & BACKGROUND MUSIC
   ───────────────────────────────────────────── */
const bgMusic = new Audio('lagu.mp3');
bgMusic.loop = true;
bgMusic.volume = 0.4;

document.getElementById('splashBtn').addEventListener('click', () => {
  bgMusic.play().catch(() => {});
  const overlay = document.getElementById('splashOverlay');
  overlay.classList.add('hidden');
  // Remove from DOM after fade transition
  setTimeout(() => overlay.remove(), 700);
});

/* ─────────────────────────────────────────────
   UTIL: Random range
   ───────────────────────────────────────────── */
const rand = (min, max) => Math.random() * (max - min) + min;

/* ─────────────────────────────────────────────
   1. PAGE PROGRESS BAR
   ───────────────────────────────────────────── */
const progressBar = document.getElementById('progress-bar');
window.addEventListener('scroll', () => {
  const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
  progressBar.style.width = pct + '%';
});

/* ─────────────────────────────────────────────
   2. CUSTOM CURSOR
   ───────────────────────────────────────────── */
const cursor = document.getElementById('cursor');
const trail  = document.getElementById('cursorTrail');
let mX = 0, mY = 0, tX = 0, tY = 0;

document.addEventListener('mousemove', e => {
  mX = e.clientX; mY = e.clientY;
  gsap.to(cursor, { x: mX, y: mY, duration: 0.06, ease: 'none' });
});
(function animTrail() {
  tX += (mX - tX) * 0.13;
  tY += (mY - tY) * 0.13;
  gsap.set(trail, { x: tX, y: tY });
  requestAnimationFrame(animTrail);
})();

// Cursor scale on interactive elements
document.querySelectorAll('a,button,.envelope,.gift-box,.rabbit-popup,.polaroid').forEach(el => {
  el.addEventListener('mouseenter', () => gsap.to(cursor, { scale: 2.2, duration: 0.2 }));
  el.addEventListener('mouseleave', () => gsap.to(cursor, { scale: 1, duration: 0.2 }));
});

/* ─────────────────────────────────────────────
   3. MOUSE PARALLAX
   ───────────────────────────────────────────── */
document.addEventListener('mousemove', e => {
  const xF = (e.clientX / window.innerWidth  - 0.5) * 12;
  const yF = (e.clientY / window.innerHeight - 0.5) * 12;
  gsap.to('.floating-decor',  { x: xF, y: yF, duration: 1.8, ease: 'power1.out' });
  gsap.to('.hero-band',       { x: xF * 0.4, y: yF * 0.3, duration: 2, ease: 'power1.out' });
  gsap.to('.notebook-lines',  { x: xF * 0.2, y: yF * 0.2, duration: 2.5, ease: 'power1.out' });
});

/* ─────────────────────────────────────────────
   4. CLICK SPARKLE
   ───────────────────────────────────────────── */
const SPARKS = ['✦','♡','⋆','✿','❀','🌼','⭐','💛'];
document.addEventListener('click', e => {
  const count = Math.floor(rand(3, 7));
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'click-spark';
    el.textContent = SPARKS[Math.floor(Math.random() * SPARKS.length)];
    el.style.left = (e.clientX + rand(-18, 18)) + 'px';
    el.style.top  = (e.clientY + rand(-18, 18)) + 'px';
    el.style.fontSize = rand(14, 24) + 'px';
    el.style.color = ['var(--teal-dk)','var(--coral)','var(--yellow-dk)','var(--ink)'][Math.floor(rand(0,4))];
    el.style.animationDuration = rand(0.5, 0.9) + 's';
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
});

/* ─────────────────────────────────────────────
   5. HERO — SECTION ENTRANCE
   ───────────────────────────────────────────── */
// Stagger entrance on load
const heroTlIn = gsap.timeline({ delay: 0.3 });
heroTlIn
  .from('.hero-tape', { scaleX: 0, duration: 0.6, stagger: 0.2, ease: 'back.out(1.7)', transformOrigin: 'left center' })
  .from('.hero-stamp', { opacity: 0, scale: 0.5, rotate: 30, duration: 0.6, ease: 'back.out(2)' }, '-=0.3')
  .from('.corner-doodle', { opacity: 0, scale: 0, duration: 0.5, stagger: 0.2, ease: 'back.out(2)' }, '-=0.4')
  .from('#heroTextFirst', { opacity: 0, y: 60, duration: 0.9, ease: 'back.out(1.5)' }, '-=0.3')
  .from('.scroll-hint', { opacity: 0, y: 20, duration: 0.6, ease: 'power2.out' }, '-=0.2');

// Wavy letter animation on the "Halo Ivha" text
const haloEl = document.getElementById('haloText');
if (haloEl) {
  const letters = haloEl.textContent.split('');
  haloEl.innerHTML = letters.map((l, i) =>
    `<span style="display:inline-block;animation:letterWave 2.8s ease-in-out ${(i*0.06).toFixed(2)}s infinite">${l === ' ' ? '&nbsp;' : l}</span>`
  ).join('');
}

// Inject letter wave keyframes
const waveStyle = document.createElement('style');
waveStyle.textContent = `
@keyframes letterWave {
  0%,100% { transform: translateY(0) rotate(0deg); }
  25%      { transform: translateY(-10px) rotate(-4deg); }
  75%      { transform: translateY(4px) rotate(2deg); }
}`;
document.head.appendChild(waveStyle);

/* ─────────────────────────────────────────────
   6. HERO SCROLL — SMOOTHSTEP CROSSFADE
   Kurva-S (smoothstep): mulai pelan → tengah lancar
   → akhir pelan. Jauh lebih organik dari linear.
   ───────────────────────────────────────────── */
const heroFirst  = document.getElementById('heroTextFirst');
const heroMiddle = document.getElementById('heroTextMiddle');
const heroSecond = document.getElementById('heroTextSecond');
const scrollHint = document.getElementById('scrollHint');

// Fungsi smoothstep: menghasilkan kurva-S antara min dan max
// x = 0 di min, x = 1 di max, dengan easing lembut di kedua ujung
const sStep = (min, max, val) => {
  const x = Math.max(0, Math.min(1, (val - min) / (max - min)));
  return x * x * (3 - 2 * x); // x²(3−2x) = rumus smoothstep standar
};

gsap.set(heroMiddle, { opacity: 0 });
gsap.set(heroSecond, { opacity: 0 });

ScrollTrigger.create({
  trigger: '.section-hero',
  start: 'top top',
  end: '+=900', // lebih panjang untuk 3 teks
  pin: true,
  anticipatePin: 1,
  onUpdate: (self) => {
    const p = self.progress;

    // Scroll hint: hilang cepat di awal
    scrollHint.style.opacity = Math.max(0, 1 - p / 0.08);

    // Fade sequentially using smoothstep
    heroFirst.style.opacity  = 1 - sStep(0.0, 0.2, p);
    heroMiddle.style.opacity = sStep(0.25, 0.4, p) * (1 - sStep(0.6, 0.75, p));
    heroSecond.style.opacity = sStep(0.8, 0.95, p);
  }
});



/* ─────────────────────────────────────────────
   7. TITLE UNDERLINE REVEAL (ScrollTrigger)
   ───────────────────────────────────────────── */
gsap.utils.toArray('.title-underline').forEach(el => {
  gsap.to(el, {
    scaleX: 1, duration: 0.8, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 80%', toggleActions: 'play none none reverse' }
  });
});

/* ─────────────────────────────────────────────
   8. SECTION TITLES — ELASTIC ENTRANCE
   ───────────────────────────────────────────── */
gsap.utils.toArray('.section-title-wrapper').forEach(el => {
  const tl = gsap.timeline({
    scrollTrigger: { trigger: el, start: 'top 82%', toggleActions: 'play none none reverse' }
  });
  tl.from(el.querySelector('.title-tag'), {
      opacity: 0, x: -30, rotate: -8, duration: 0.5, ease: 'back.out(2)'
    })
    .from(el.querySelector('.section-title'), {
      opacity: 0, y: 30, duration: 0.7, ease: 'elastic.out(1, 0.6)'
    }, '-=0.2');
});

/* ─────────────────────────────────────────────
   9. BOOK — 3D PAGE FLIP via GSAP PIN
   The .book-scene pins when it hits top of viewport.
   User scrolls 3000px → pages flip one by one.
   After flip completes, pin releases, scroll continues.
   ───────────────────────────────────────────── */
const book      = document.getElementById('book');
const bookCover = document.getElementById('bookCover');
const page1     = document.getElementById('page1');
const page2     = document.getElementById('page2');
const page3     = document.getElementById('page3');

// Start slightly tilted for drama
gsap.set(book, { rotateY: -25, rotateX: 15, z: -40 });

const bookTl = gsap.timeline({
  scrollTrigger: {
    trigger: '.book-scene',  // pin THIS element when it hits top
    start: 'top top',
    end: '+=3000',           // 3000px of pin-scroll space
    scrub: 1.8,
    pin: true,               // scene stays fixed, pages flip with scroll
    anticipatePin: 1,
    onUpdate: self => {
      const d = Math.sin(self.progress * Math.PI) * 28;
      gsap.set(book, {
        filter: `drop-shadow(${-8-d}px ${12+d}px ${35+d}px rgba(42,32,32,0.2))`
      });
    }
  }
});

bookTl
  // Rotate the whole book as pages flip to enhance 3D effect
  .to(book, { rotateY: 15, rotateX: 5, z: 0, duration: 1, ease: 'none' }, 0)
  // Phase 1: Open front cover (8–28%)
  .to(bookCover, { rotateY: -180, duration: 0.28, ease: 'none',
                   transformOrigin: 'left center' }, 0.00)
  // Phase 2: Flip page 1 (28–52%)
  .to(page1,     { rotateY: -180, duration: 0.22, ease: 'none',
                   transformOrigin: 'left center' }, 0.30)
  // Phase 3: Flip page 2 (52–74%)
  .to(page2,     { rotateY: -180, duration: 0.22, ease: 'none',
                   transformOrigin: 'left center' }, 0.54)
  // Phase 4: Flip page 3 (74–96%)
  .to(page3,     { rotateY: -180, duration: 0.20, ease: 'none',
                   transformOrigin: 'left center' }, 0.76);
  // Remaining 4% = hold at end before unpin

/* ─────────────────────────────────────────────
   10. POLAROID — STAGGER REVEAL ON SCROLL
   ───────────────────────────────────────────── */
gsap.utils.toArray('.polaroid').forEach((el, i) => {
  gsap.from(el, {
    opacity: 0,
    scale: 0.7,
    rotate: rand(-15, 15),
    y: 40,
    duration: 0.6,
    ease: 'back.out(2)',
    scrollTrigger: {
      trigger: el,
      start: 'top 88%',
      toggleActions: 'play none none reverse',
    }
  });
});

/* ─────────────────────────────────────────────
   11. LETTER — PAPER SLIDE DARI BAWAH AMPLOP
   ───────────────────────────────────────────── */
// Hide paper above the mask initially
gsap.set('#binderPaper', { yPercent: -100 });

gsap.from('.letter-deco-stamp', {
  opacity: 0, rotate: -40, scale: 0.5, duration: 0.7, ease: 'back.out(2)',
  scrollTrigger: { trigger: '#letterSection', start: 'top 75%', toggleActions: 'play none none reverse' }
});

const letterTl = gsap.timeline({
  scrollTrigger: {
    trigger: '#letterSection',
    start: 'top top',
    end: '+=1200',
    scrub: 1.2,
    pin: true,
    anticipatePin: 1,
    pinSpacing: true,
  }
});

letterTl
  .to('#letterTitleWrap', { opacity: 0, y: -20, duration: 0.10, ease: 'none' }, 0)
  .to('#binderPaper',     { yPercent: 0, duration: 0.60, ease: 'power1.out' }, 0.10)
  .to({}, { duration: 0.30 }, 0.70);
























/* ─────────────────────────────────────────────
   13. GAME — BOX ENTRANCE + INSTRUCTIONS + PULSE BTN
   ───────────────────────────────────────────── */
gsap.from('.game-instructions', {
  opacity: 0, y: 30, scale: 0.92, rotate: -2,
  duration: 0.8, ease: 'back.out(1.8)',
  scrollTrigger: { trigger: '.game-instructions', start: 'top 82%', toggleActions: 'play none none reverse' }
});

gsap.from('.hud-card', {
  opacity: 0, scale: 0.6, rotate: rand(-8,8), y: 30,
  stagger: 0.12, duration: 0.7, ease: 'back.out(2)',
  scrollTrigger: { trigger: '.game-hud', start: 'top 82%', toggleActions: 'play none none reverse' }
});

/* Removed gsap.from('.gift-box') to prevent any floating or overlapping issues */


// Start button: entrance then add pulse class for heartbeat
gsap.from('#startBtn', {
  opacity: 0, scale: 0.5, duration: 0.8, ease: 'elastic.out(1, 0.5)',
  scrollTrigger: {
    trigger: '.game-controls', start: 'top 88%',
    toggleActions: 'play none none none',
    onEnter: () => {
      setTimeout(() => {
        document.getElementById('startBtn').classList.add('btn-pulse');
      }, 900); // add pulse after entrance animation finishes
    }
  }
});

/* ─────────────────────────────────────────────
   14. GIFT BOX — IDLE BOUNCE ANIMATION
   ───────────────────────────────────────────── */
gsap.utils.toArray('.gift-box').forEach((box, i) => {
  gsap.to(box, {
    y: rand(-4, -8),
    duration: rand(1.6, 2.4),
    ease: 'sine.inOut',
    yoyo: true, repeat: -1,
    delay: i * 0.18
  });
});

/* ─────────────────────────────────────────────
   15. WHACK-A-RAB GAME LOGIC
   ───────────────────────────────────────────── */
const TOTAL_BOXES    = 6;
const GAME_DURATION  = 30;

const MESSAGES = [
  { title:'Yeay! 🎉', msg:'Kak Ivha juara! Mukaannya nggak bisa sembunyi~' },
  { title:'Wow! ⭐',  msg:'Jari Kak Ivha super cepat! Luar biasa!' },
  { title:'Hebat! 💛', msg:'Semua mukanya ketangkep! Kak Ivha the best!' },
  { title:'Amazing! 🌿', msg:'Kak Ivha sungguh luar biasa bestie!' },
];

let score = 0, timeLeft = GAME_DURATION;
let gameRunning = false, activeBox = -1, speedMult = 1;
let timerInt = null, popupTmt = null, hideTmt = null;

const scoreDisp  = document.getElementById('scoreDisplay');
const timerDisp  = document.getElementById('timerDisplay');
const levelDisp  = document.getElementById('levelDisplay');
const startBtn   = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const gamePopup  = document.getElementById('gamePopup');
const popupTitle = document.getElementById('popupTitle');
const popupMsg   = document.getElementById('popupMessage');
const popupScore = document.getElementById('popupScore');

const getRabbit = i => document.getElementById(`rabbit${i}`);
const getBox    = i => document.getElementById(`box${i}`);

function showRabbit(index) {
  if (!gameRunning) return;
  if (activeBox >= 0 && activeBox !== index) hideRabbit(activeBox, false);
  activeBox = index;
  getRabbit(index).classList.add('active');

  const vis = Math.max(800, 2100 - (GAME_DURATION - timeLeft) * 50) / speedMult;
  clearTimeout(hideTmt);
  hideTmt = setTimeout(() => { if (activeBox === index) hideRabbit(index, false); }, vis);
}

function hideRabbit(index) {
  getRabbit(index).classList.remove('active', 'hit');
  if (activeBox === index) activeBox = -1;
}

function scheduleNext() {
  if (!gameRunning) return;
  const delay = Math.max(350, 1100 - (GAME_DURATION - timeLeft) * 28) / speedMult;
  popupTmt = setTimeout(() => {
    if (!gameRunning) return;
    const avail = Array.from({ length: TOTAL_BOXES }, (_, i) => i).filter(i => i !== activeBox);
    showRabbit(avail[Math.floor(Math.random() * avail.length)]);
    scheduleNext();
  }, delay);
}

function onRabbitClick(e, index) {
  if (!gameRunning || activeBox !== index) return;
  e.stopPropagation();

  score++;
  scoreDisp.textContent = score;
  speedMult = 1 + score * 0.045;

  // Level update
  if      (score >= 22) levelDisp.textContent = '🔥';
  else if (score >= 14) levelDisp.textContent = '⭐';
  else if (score >= 7)  levelDisp.textContent = '😄';

  // Hit animation
  getRabbit(index).classList.add('hit');
  setTimeout(() => getRabbit(index).classList.remove('hit'), 350);

  // Score float
  const rect = getRabbit(index).getBoundingClientRect();
  showScoreFloat(rect.left + rect.width / 2, rect.top, '+1 🌼');

  // Hit effect emoji
  const hitEl = document.getElementById(`hitEffect${index}`);
  hitEl.textContent = ['💥','✦','⭐','🌟'][Math.floor(rand(0,4))];
  hitEl.classList.add('show');
  setTimeout(() => hitEl.classList.remove('show'), 550);

  // HUD score shake
  gsap.fromTo('#scoreDisplay',
    { scale: 1.7, color: 'var(--coral-dkr)' },
    { scale: 1, color: 'var(--ink)', duration: 0.35, ease: 'elastic.out(1,0.5)' }
  );

  hideRabbit(index);
}

function showScoreFloat(x, y, text) {
  const el = document.createElement('div');
  el.className = 'score-float';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  document.body.appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

function startGame() {
  score = 0; timeLeft = GAME_DURATION; gameRunning = true;
  activeBox = -1; speedMult = 1;
  scoreDisp.textContent = '0';
  timerDisp.textContent  = GAME_DURATION;
  levelDisp.textContent  = '😊';
  timerDisp.style.color  = '';

  startBtn.classList.add('hidden');
  restartBtn.classList.remove('hidden');

  for(let i=0; i<TOTAL_BOXES; i++) hideRabbit(i);
  scheduleNext();

  clearInterval(timerInt);
  timerInt = setInterval(() => {
    timeLeft--;
    timerDisp.textContent = timeLeft;
    if (timeLeft <= 5) timerDisp.style.color = 'var(--coral-dkr)';

    if (timeLeft <= 0) {
      clearInterval(timerInt);
      gameRunning = false;
      showPopup();
    }
  }, 1000);

  document.getElementById('gameSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function endGame() {
  gameRunning = false;
  clearInterval(timerInt);
  clearTimeout(hideTmt);
  clearTimeout(popupTmt);
  for (let i = 0; i < TOTAL_BOXES; i++) hideRabbit(i);

  let msgObj;
  if      (score >= 18) msgObj = MESSAGES[2];
  else if (score >= 10) msgObj = MESSAGES[1];
  else if (score >= 4)  msgObj = MESSAGES[0];
  else                  msgObj = { title:'Ayo lagi! 🌿', msg:'Kak Ivha pasti bisa lebih kencang~' };

  popupTitle.textContent = msgObj.title;
  popupMsg.textContent   = msgObj.msg;
  popupScore.textContent = score;

  setTimeout(() => gamePopup.classList.add('show'), 450);

  // Confetti burst on popup
  setTimeout(() => {
    for (let i = 0; i < 18; i++) {
      const el = document.createElement('div');
      el.className = 'click-spark';
      el.textContent = SPARKS[Math.floor(Math.random() * SPARKS.length)];
      el.style.left = rand(20, 80) + '%';
      el.style.top  = rand(20, 80) + 'vh';
      el.style.fontSize = rand(16, 32) + 'px';
      el.style.animationDuration = rand(0.6, 1.2) + 's';
      el.style.position = 'fixed';
      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    }
  }, 500);
}

function restartGame() {
  gameRunning = false;
  clearInterval(timerInt);
  clearTimeout(hideTmt);
  clearTimeout(popupTmt);
  for (let i = 0; i < TOTAL_BOXES; i++) hideRabbit(i);

  gamePopup.classList.remove('show');
  timerDisp.style.color = '';
  startBtn.classList.remove('hidden');
  restartBtn.classList.add('hidden');
  score = 0; timeLeft = GAME_DURATION;
  scoreDisp.textContent = '0';
  timerDisp.textContent  = GAME_DURATION;
  levelDisp.textContent  = '😊';
}

// Bind rabbit click
for (let i = 0; i < TOTAL_BOXES; i++) {
  const r = getRabbit(i);
  r.addEventListener('click',      e => onRabbitClick(e, i));
  r.addEventListener('touchstart', e => { e.preventDefault(); onRabbitClick(e, i); }, { passive: false });
}

window.startGame   = startGame;
window.restartGame = restartGame;

/* ─────────────────────────────────────────────
   16. FOOTER ENTRANCE
   ───────────────────────────────────────────── */
gsap.from('.footer-love', {
  opacity: 0, y: 30, duration: 1, ease: 'power2.out',
  scrollTrigger: { trigger: '.footer-love', start: 'top 90%', toggleActions: 'play none none reverse' }
});
