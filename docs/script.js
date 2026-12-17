// Small things only: highlight the current section in the sidebar, and list recently pushed repos.
(() => {
  const links = [...document.querySelectorAll('.toc a')];
  const secs = links.map((a) => document.querySelector(a.getAttribute('href')));
  const spy = () => {
    let cur = 0;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.3) cur = i; });
    links.forEach((a, i) => a.classList.toggle('here', i === cur));
  };
  addEventListener('scroll', spy, { passive: true }); spy();

  const box = document.getElementById('gh-repos');
  const skip = new Set(['yeray142', 'hanai', 'quantum-nerf', 'mqs-molecule-generation', 'QML-QGNN', 'QDraw']);
  const show = (repos) => {
    const list = repos.filter((r) => !r.fork && !skip.has(r.name))
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at)).slice(0, 4);
    if (!list.length) throw new Error('none');
    box.innerHTML = list.map((r) => `<a href="${r.html_url}">${r.name.replace(/[<>&]/g, '')}</a>`).join(', ') + '.';
  };
  (async () => {
    try {
      const c = JSON.parse(sessionStorage.getItem('gh') || 'null');
      if (c && Date.now() - c.t < 36e5) return show(c.d);
      const r = await fetch('https://api.github.com/users/yeray142/repos?per_page=100&sort=pushed');
      if (!r.ok) throw new Error(r.status);
      const d = await r.json(); sessionStorage.setItem('gh', JSON.stringify({ t: Date.now(), d })); show(d);
    } catch { box.innerHTML = 'see <a href="https://github.com/yeray142?tab=repositories">github.com/yeray142</a>.'; }
  })();
})();
