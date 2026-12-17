(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- theme ---------- */
  document.querySelector('.theme').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
  });

  /* ---------- reveal on scroll (staggered) ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const siblings = [...e.target.parentElement.children].filter((c) => c.classList.contains('reveal'));
      const i = Math.max(0, siblings.indexOf(e.target));
      e.target.style.transitionDelay = `${Math.min(i, 6) * 70}ms`;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  /* ---------- scroll progress + nav state ---------- */
  const bar = document.querySelector('.progress');
  const nav = document.querySelector('.nav');
  const links = [...document.querySelectorAll('.nav nav a[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href')));
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    nav.classList.toggle('scrolled', scrollY > 10);
    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.35) current = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === current));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- rotating role (typewriter) ---------- */
  const roles = ['Quantum Machine Learning', 'Deep Computer Vision', 'Robotic Lab Automation', '3D Vision & NeRFs'];
  const el = document.getElementById('rotate');
  if (!reduced) {
    let r = 0, n = roles[0].length, deleting = true;
    const tick = () => {
      const word = roles[r];
      if (deleting) {
        n--;
        if (n <= 0) { n = 0; deleting = false; r = (r + 1) % roles.length; }
      } else {
        n++;
      }
      el.textContent = roles[r].slice(0, n) || '\u200b';
      let delay = deleting ? 30 : 65;
      if (!deleting && n === roles[r].length) { deleting = true; delay = 2400; }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 2800);
  }

  /* ---------- card spotlight ---------- */
  document.querySelectorAll('.card').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const b = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - b.left}px`);
      c.style.setProperty('--my', `${e.clientY - b.top}px`);
    });
  });

  /* ---------- quantum circuit background ---------- */
  const cv = document.getElementById('circuit');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, wires = [], gates = [], pulses = [], dpr = 1;
  const GATES = ['H', 'X', 'Rʏ', 'Rᴢ', 'U', '●', '●'];
  const css = (v) => getComputedStyle(root).getPropertyValue(v).trim();

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.max(5, Math.min(9, Math.floor(H / 90)));
    const gap = H / (n + 1);
    wires = Array.from({ length: n }, (_, i) => gap * (i + 1));
    gates = [];
    for (let x = 60; x < W + 200; x += 90 + Math.random() * 90) spawnGate(x);
    pulses = wires.map((y, i) => ({ wire: i, x: Math.random() * W, v: 0.4 + Math.random() * 0.8 }));
  }
  function spawnGate(x) {
    const w = Math.floor(Math.random() * wires.length);
    const type = GATES[Math.floor(Math.random() * GATES.length)];
    const g = { x, w, type };
    if (type === '●') { // controlled gate: pick a target wire
      let t = w + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 2));
      g.t = Math.max(0, Math.min(wires.length - 1, t));
      if (g.t === w) g.t = w === 0 ? 1 : w - 1;
    }
    gates.push(g);
  }

  function draw() {
    const line = css('--line'), fg3 = css('--fg-3'), acc = css('--accent'), bg = css('--bg');
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    ctx.strokeStyle = line;
    ctx.font = '12px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    wires.forEach((y, i) => {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      ctx.fillStyle = fg3; ctx.fillText(`|q${i}⟩`, 22, y - 12);
    });
    gates.forEach((g) => {
      const y = wires[g.w];
      if (g.type === '●') {
        const ty = wires[g.t];
        ctx.strokeStyle = fg3;
        ctx.beginPath(); ctx.moveTo(g.x, y); ctx.lineTo(g.x, ty); ctx.stroke();
        ctx.fillStyle = fg3; ctx.beginPath(); ctx.arc(g.x, y, 4, 0, 7); ctx.fill();
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(g.x, ty, 9, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(g.x, ty, 9, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(g.x - 9, ty); ctx.lineTo(g.x + 9, ty); ctx.moveTo(g.x, ty - 9); ctx.lineTo(g.x, ty + 9); ctx.stroke();
      } else {
        const s = 26;
        ctx.fillStyle = bg; ctx.fillRect(g.x - s / 2, y - s / 2, s, s);
        ctx.strokeStyle = fg3; ctx.strokeRect(g.x - s / 2 + .5, y - s / 2 + .5, s, s);
        ctx.fillStyle = fg3; ctx.fillText(g.type, g.x, y + 1);
      }
    });
    pulses.forEach((p) => {
      const y = wires[p.wire];
      const grd = ctx.createLinearGradient(p.x - 80, 0, p.x, 0);
      grd.addColorStop(0, 'transparent'); grd.addColorStop(1, acc);
      ctx.strokeStyle = grd; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(p.x - 80, y); ctx.lineTo(p.x, y); ctx.stroke();
      ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(p.x, y, 2, 0, 7); ctx.fill();
      ctx.lineWidth = 1;
    });
  }

  let last = 0, visible = true;
  function frame(t) {
    const dt = Math.min(50, t - last); last = t;
    if (visible) {
      const speed = 0.012 * dt;
      gates.forEach((g) => { g.x -= speed; });
      if (gates.length && gates[0].x < -30) gates.shift();
      const lastX = gates.length ? gates[gates.length - 1].x : 0;
      if (lastX < W + 100) spawnGate(lastX + 90 + Math.random() * 90);
      pulses.forEach((p) => {
        p.x += p.v * dt * 0.12;
        if (p.x > W + 100) { p.x = -20; p.wire = Math.floor(Math.random() * wires.length); p.v = 0.4 + Math.random() * 0.8; }
      });
      draw();
    }
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
  resize();
  addEventListener('resize', resize);
  if (reduced) draw(); else requestAnimationFrame(frame);
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- live GitHub repositories ---------- */
  const LANG = { Python: '#3572A5', 'Jupyter Notebook': '#DA5B0B', Java: '#b07219', 'C++': '#f34b7d', Rust: '#dea584',
    JavaScript: '#f1e05a', TypeScript: '#3178c6', HTML: '#e34c26', CSS: '#563d7c', Lua: '#000080', TeX: '#3D6117', Kotlin: '#A97BFF', Dart: '#00B4AB' };
  const box = document.getElementById('gh-repos');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ago = (d) => {
    const days = Math.floor((Date.now() - new Date(d)) / 864e5);
    if (days < 1) return 'today';
    if (days < 30) return `${days}d ago`;
    if (days < 365) return `${Math.floor(days / 30)}mo ago`;
    return `${Math.floor(days / 365)}y ago`;
  };
  const CACHE = 'gh-repos-v1';
  const render = (repos) => {
    const featured = new Set(['yeray142', 'hanai', 'quantum-nerf', 'mqs-molecule-generation', 'QML-QGNN', 'QDraw']);
    const list = repos.filter((r) => !r.fork && !featured.has(r.name))
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at)).slice(0, 6);
    if (!list.length) throw new Error('empty');
    box.innerHTML = list.map((r, i) => `
      <a class="repo-item" style="animation-delay:${i * 80}ms" href="${esc(r.html_url)}" target="_blank" rel="noopener">
        <span class="name">${esc(r.name)}</span>
        <p class="desc">${esc(r.description || 'No description')}</p>
        <span class="meta">
          ${r.language ? `<span><i class="lang-dot" style="background:${LANG[r.language] || '#8b949e'}"></i>${esc(r.language)}</span>` : ''}
          ${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ''}
          <span>${ago(r.pushed_at)}</span>
        </span>
      </a>`).join('');
  };
  (async () => {
    try {
      const c = JSON.parse(sessionStorage.getItem(CACHE) || 'null');
      if (c && Date.now() - c.t < 36e5) return render(c.d);
      const res = await fetch('https://api.github.com/users/yeray142/repos?per_page=100&sort=pushed');
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      sessionStorage.setItem(CACHE, JSON.stringify({ t: Date.now(), d: data }));
      render(data);
    } catch {
      box.innerHTML = '<p class="muted mono small">Couldn\'t reach the GitHub API right now — browse everything on <a href="https://github.com/yeray142?tab=repositories" target="_blank" rel="noopener">github.com/yeray142</a>.</p>';
    }
  })();
})();
