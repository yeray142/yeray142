// Small touches: hand-drawn underline, ring and arrows; plus the "recently pushed" repos.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#d9480f';

  function decorate() {
    if (!window.rough) return;
    // wobbly underline under the name
    const name = document.querySelector('.name-u');
    if (name) {
      const s = document.createElementNS(NS, 'svg'); name.appendChild(s);
      const w = name.getBoundingClientRect().width + 8;
      s.setAttribute('viewBox', `0 0 ${w} 16`);
      s.appendChild(rough.svg(s).path(`M2 9 Q ${w * 0.3} 3 ${w * 0.55} 8 T ${w - 2} 6`, { stroke: accent(), strokeWidth: 2.2, roughness: 1.4, seed: 4 }));
    }
    // hand-drawn ring around the DDSA card
    const trust = document.querySelector('.trust');
    if (trust) {
      const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'ring'); trust.prepend(s);
      const r = trust.getBoundingClientRect(); const w = r.width + 20, h = r.height + 12;
      s.setAttribute('viewBox', `0 0 ${w} ${h}`);
      s.appendChild(rough.svg(s).rectangle(4, 4, w - 8, h - 8, { stroke: accent(), strokeWidth: 1.6, roughness: 1.6, bowing: 2, seed: 11 }));
    }
    // little curved arrows in front of the margin notes, pointing back at the buttons
    document.querySelectorAll('.margin-note').forEach((n, i) => {
      const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 46 26'); n.prepend(s);
      const rc = rough.svg(s), o = { stroke: accent(), strokeWidth: 1.6, roughness: 1, seed: 20 + i };
      s.appendChild(rc.path('M44 18 Q 24 24 6 10', o));
      s.appendChild(rc.line(6, 10, 15, 10, o)); s.appendChild(rc.line(6, 10, 9, 19, o));
    });
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(decorate);

  const box = document.getElementById('gh-repos');
  const skip = new Set(['yeray142', 'hanai', 'quantum-nerf', 'mqs-molecule-generation', 'QML-QGNN', 'QDraw']);
  const show = (repos) => {
    const list = repos.filter((r) => !r.fork && !skip.has(r.name))
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at)).slice(0, 4);
    if (!list.length) throw new Error('none');
    box.innerHTML = list.map((r) => `<a href="${r.html_url}">${r.name.replace(/[<>&]/g, '')}</a>`).join(', ');
  };
  (async () => {
    try {
      const c = JSON.parse(sessionStorage.getItem('gh') || 'null');
      if (c && Date.now() - c.t < 36e5) return show(c.d);
      const r = await fetch('https://api.github.com/users/yeray142/repos?per_page=100&sort=pushed');
      if (!r.ok) throw new Error(r.status);
      const d = await r.json(); sessionStorage.setItem('gh', JSON.stringify({ t: Date.now(), d })); show(d);
    } catch { box.innerHTML = '<a href="https://github.com/yeray142?tab=repositories">github.com/yeray142</a>'; }
  })();
})();
