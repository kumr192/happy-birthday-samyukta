// ----- Confetti engine (vanilla, no deps) -----
(function () {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = Math.max(1, window.devicePixelRatio || 1);
  const particles = [];
  const colors = ['#ff5d8f', '#ffb3c8', '#c7a6ff', '#f6c453', '#7ad9c2', '#ffd3a5', '#ffffff'];

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function rand(a, b) { return a + Math.random() * (b - a); }

  function spawnBurst(count, opts = {}) {
    const cx = opts.x ?? W / 2;
    const cy = opts.y ?? H * 0.25;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: cx + rand(-30, 30),
        y: cy + rand(-10, 10),
        vx: rand(-6, 6),
        vy: rand(-9, -2),
        g: 0.18,
        size: rand(6, 11),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.2, 0.2),
        color: colors[(Math.random() * colors.length) | 0],
        life: rand(140, 220),
        shape: Math.random() < 0.5 ? 'rect' : 'circ',
      });
    }
  }

  function spawnRain(count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: rand(0, W),
        y: rand(-H, 0),
        vx: rand(-1.5, 1.5),
        vy: rand(2, 5),
        g: 0.04,
        size: rand(5, 10),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.15, 0.15),
        color: colors[(Math.random() * colors.length) | 0],
        life: rand(280, 420),
        shape: Math.random() < 0.5 ? 'rect' : 'circ',
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 1;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 80));
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (p.life <= 0 || p.y > H + 40) particles.splice(i, 1);
    }
    requestAnimationFrame(tick);
  }
  tick();

  // expose
  window.__confetti = { burst: spawnBurst, rain: spawnRain };

  // welcome celebration
  window.addEventListener('load', () => {
    spawnRain(120);
    setTimeout(() => spawnBurst(80, { x: W * 0.5, y: H * 0.3 }), 250);
    setTimeout(() => spawnBurst(60, { x: W * 0.2, y: H * 0.35 }), 600);
    setTimeout(() => spawnBurst(60, { x: W * 0.8, y: H * 0.35 }), 900);
  });
})();

// ----- Cake interaction -----
(function () {
  const cake = document.getElementById('cake');
  const btn = document.getElementById('blow-btn');
  const hint = document.getElementById('cake-hint');
  if (!cake || !btn) return;

  btn.addEventListener('click', () => {
    cake.classList.add('blown');
    btn.disabled = true;
    btn.textContent = 'Wish made ✨';
    hint.textContent = 'May every wish you made today come true.';
    const rect = cake.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + 20;
    if (window.__confetti) {
      window.__confetti.burst(120, { x: cx, y: cy });
      setTimeout(() => window.__confetti.burst(80, { x: cx - 80, y: cy + 20 }), 200);
      setTimeout(() => window.__confetti.burst(80, { x: cx + 80, y: cy + 20 }), 400);
    }
  });
})();

// ----- "More confetti" footer button -----
(function () {
  const btn = document.getElementById('more-confetti');
  if (!btn || !window.__confetti) return;
  btn.addEventListener('click', () => {
    const W = window.innerWidth, H = window.innerHeight;
    window.__confetti.burst(120, { x: W * 0.5, y: H * 0.3 });
    window.__confetti.rain(60);
  });
})();

