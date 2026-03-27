/* ─── CURSOR ─────────────────────────────────────────────── */
const cursor = document.getElementById('cursor');
const ring   = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
function animateCursor() {
  cursor.style.left = mx + 'px'; cursor.style.top = my + 'px';
  rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();
document.querySelectorAll('a, button, .tier, .crypto-card, .problem-card, .limit-card, .improve-item, .rq-item, .stat-block').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.width = '20px'; cursor.style.height = '20px';
    ring.style.width = '50px'; ring.style.height = '50px';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.width = '12px'; cursor.style.height = '12px';
    ring.style.width = '36px'; ring.style.height = '36px';
  });
});

/* ─── DOT GRID ───────────────────────────────────────────── */
const canvas = document.getElementById('dot-canvas');
const ctx    = canvas.getContext('2d');
let dots = [];
const DOT_SPACING = 38;
const DOT_R = 1.2;

function buildDots() {
  dots = [];
  const cols = Math.ceil(canvas.width / DOT_SPACING) + 1;
  const rows = Math.ceil(canvas.height / DOT_SPACING) + 1;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      dots.push({ x: c * DOT_SPACING, y: r * DOT_SPACING, base: 0.18 + Math.random() * 0.12 });
    }
  }
}

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  buildDots();
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let animFrame = 0;
function drawDots() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const t = Date.now() * 0.001;
  dots.forEach(d => {
    // Proximity to cursor glow
    const dx = d.x - mx, dy = d.y - my;
    const dist = Math.sqrt(dx*dx + dy*dy);
    const glow = Math.max(0, 1 - dist / 160);
    const pulse = d.base + Math.sin(t * 0.8 + d.x * 0.05 + d.y * 0.05) * 0.06;
    const alpha = pulse + glow * 0.7;
    ctx.beginPath();
    ctx.arc(d.x, d.y, DOT_R + glow * 2.5, 0, Math.PI * 2);
    if (glow > 0.05) {
      ctx.fillStyle = `rgba(0,255,178,${alpha})`;
    } else {
      ctx.fillStyle = `rgba(30,42,69,${alpha})`;
    }
    ctx.fill();
  });
  requestAnimationFrame(drawDots);
}
drawDots();

/* ─── SCROLL REVEAL ──────────────────────────────────────── */
const revealEls = document.querySelectorAll('.reveal, .reveal-left');
const observer  = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), 80);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => observer.observe(el));

/* Stagger children of grids */
document.querySelectorAll('.problem-grid, .limit-grid, .crypto-grid, .stats-row, .rq-list, .improve-list, .tier-stack').forEach(grid => {
  grid.querySelectorAll(':scope > *').forEach((child, i) => {
    child.style.transitionDelay = `${i * 90}ms`;
  });
});

/* ─── COUNTER ANIMATION ──────────────────────────────────── */
function animateCounter(el) {
  const target  = parseFloat(el.dataset.target);
  const suffix  = el.dataset.suffix || '';
  const dur     = 1200;
  const start   = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    const val = target * ease;
    el.textContent = (Number.isInteger(target) ? Math.round(val) : val.toFixed(1)) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

/* ─── ACTIVE NAV HIGHLIGHT ───────────────────────────────── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 200) current = s.id; });
  navLinks.forEach(a => {
    a.style.color = a.getAttribute('href') === '#' + current ? 'var(--neon)' : '';
  });
}, { passive: true });

/* ─── PARALLAX HERO TITLE ────────────────────────────────── */
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const title = document.querySelector('.hero-title');
  if (title) title.style.transform = `translateY(${y * 0.25}px)`;
}, { passive: true });

/* ─── INTERACTIVE ARCHITECTURE TIMELINE ────────────────── */
const timelineNodes = Array.from(document.querySelectorAll('.tl-node'));
const timelineConns = Array.from(document.querySelectorAll('.tl-conn'));
const timelineKicker = document.getElementById('timeline-kicker');
const timelineCopy = document.getElementById('timeline-copy');
const tlPrev = document.getElementById('tl-prev');
const tlNext = document.getElementById('tl-next');
const tlAutoplay = document.getElementById('tl-autoplay');

const timelineSteps = [
  {
    title: 'Step 1 · Issue',
    text: 'A QR payload is created with a unique ID, timestamp, and issuer metadata before entering the trust pipeline.'
  },
  {
    title: 'Step 2 · Sign',
    text: 'The key-management layer signs the payload and binds it to the previous hash, creating tamper-evident linkage.'
  },
  {
    title: 'Step 3 · Verify',
    text: 'The verifier checks signature validity, hash integrity, and revocation status before approving the QR request.'
  },
  {
    title: 'Step 4 · Revoke',
    text: 'If compromise is detected, the QR ID is marked revoked and the ledger is appended with an immutable revocation event.'
  },
  {
    title: 'Step 5 · Propagate',
    text: 'Revocation updates are pushed across verifier nodes so future scans are blocked in near real time.'
  }
];

let timelineIndex = 0;
let timelineAutoTimer = null;

function renderTimelineStep(index) {
  if (!timelineNodes.length || !timelineKicker || !timelineCopy) return;
  timelineIndex = Math.max(0, Math.min(index, timelineSteps.length - 1));

  timelineNodes.forEach((node, i) => {
    node.classList.remove('active', 'done');
    if (i < timelineIndex) node.classList.add('done');
    if (i === timelineIndex) node.classList.add('active');
  });

  timelineConns.forEach((conn, i) => {
    conn.classList.remove('done');
    if (i < timelineIndex) conn.classList.add('done');
  });

  timelineKicker.textContent = timelineSteps[timelineIndex].title;
  timelineCopy.textContent = timelineSteps[timelineIndex].text;
}

function stopTimelineAutoplay() {
  if (timelineAutoTimer) {
    window.clearInterval(timelineAutoTimer);
    timelineAutoTimer = null;
  }
  if (tlAutoplay) tlAutoplay.textContent = 'Auto Play';
}

function startTimelineAutoplay() {
  stopTimelineAutoplay();
  if (tlAutoplay) tlAutoplay.textContent = 'Stop';
  timelineAutoTimer = window.setInterval(() => {
    if (timelineIndex >= timelineSteps.length - 1) {
      stopTimelineAutoplay();
      return;
    }
    renderTimelineStep(timelineIndex + 1);
  }, 1200);
}

if (timelineNodes.length && tlPrev && tlNext && tlAutoplay) {
  tlPrev.addEventListener('click', () => {
    stopTimelineAutoplay();
    renderTimelineStep(timelineIndex - 1);
  });

  tlNext.addEventListener('click', () => {
    stopTimelineAutoplay();
    renderTimelineStep(timelineIndex + 1);
  });

  tlAutoplay.addEventListener('click', () => {
    if (timelineAutoTimer) {
      stopTimelineAutoplay();
    } else {
      if (timelineIndex >= timelineSteps.length - 1) renderTimelineStep(0);
      startTimelineAutoplay();
    }
  });

  renderTimelineStep(0);
}

/* ─── LIVE THREAT SIMULATOR ─────────────────────────────── */
const tamperBtn = document.getElementById('tamper-btn');
const resetSimBtn = document.getElementById('reset-sim-btn');
const qrStatus = document.getElementById('qr-status');
const revokeStatus = document.getElementById('revoke-status');
const simLog = document.getElementById('sim-log');
const simChain = document.getElementById('sim-chain');

function setBadgeState(el, label, stateClass) {
  if (!el) return;
  el.textContent = label;
  el.classList.remove('safe', 'idle', 'danger', 'warn');
  el.classList.add(stateClass);
}

function pushSimLog(type, text) {
  if (!simLog) return;
  const line = document.createElement('div');
  line.className = 'sim-log-line';
  line.innerHTML = `<span class="sim-dot ${type}"></span>${text}`;
  simLog.appendChild(line);
  while (simLog.children.length > 7) {
    simLog.removeChild(simLog.firstElementChild);
  }
}

function resetSimulator() {
  if (simChain) {
    simChain.querySelectorAll('.sim-block').forEach((block) => {
      block.classList.remove('breach');
      block.classList.remove('watch');
      block.classList.add('ok');
      if (block.dataset.block === '4') {
        block.classList.remove('ok');
        block.classList.add('watch');
      }
    });
    simChain.querySelectorAll('.sim-link').forEach((link) => {
      link.classList.remove('breach');
      link.classList.add('ok');
    });
  }

  setBadgeState(qrStatus, 'Verified', 'safe');
  setBadgeState(revokeStatus, 'Synced', 'idle');

  if (simLog) {
    simLog.innerHTML = '';
    pushSimLog('safe', 'Chain integrity check: pass');
    pushSimLog('safe', 'Signature validation: pass');
    pushSimLog('info', 'Awaiting tamper event...');
  }
}

function runTamperSimulation() {
  if (!simChain) return;

  const blocks = simChain.querySelectorAll('.sim-block');
  const links = simChain.querySelectorAll('.sim-link');
  blocks.forEach((block) => block.classList.remove('breach'));
  links.forEach((link) => link.classList.remove('breach'));

  pushSimLog('warn', 'Payload mutation detected at block B4');
  setBadgeState(qrStatus, 'Tampered', 'danger');

  window.setTimeout(() => {
    blocks.forEach((block) => {
      if (Number(block.dataset.block) >= 4) {
        block.classList.remove('ok', 'watch');
        block.classList.add('breach');
      }
    });
    links.forEach((link, index) => {
      if (index >= 2) {
        link.classList.remove('ok');
        link.classList.add('breach');
      }
    });
    pushSimLog('danger', 'Hash-chain mismatch: B4 -> B5 link invalid');
    setBadgeState(revokeStatus, 'Propagating', 'warn');
  }, 320);

  window.setTimeout(() => {
    setBadgeState(revokeStatus, 'Revoked', 'danger');
    pushSimLog('danger', 'Revocation list updated and broadcast to verifiers');
    pushSimLog('info', 'Verification response: BLOCKED (HTTP 403)');
  }, 760);
}

if (tamperBtn && resetSimBtn) {
  tamperBtn.addEventListener('click', runTamperSimulation);
  resetSimBtn.addEventListener('click', resetSimulator);
  resetSimulator();
}

