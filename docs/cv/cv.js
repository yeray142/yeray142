/* CV renderer + owner-only editor.
 * Data: cv.json (same file the LaTeX/PDF build uses).
 * Editing: the owner signs in with a GitHub fine-grained token; saving commits cv.json
 * through the GitHub REST API, which triggers the Pages workflow that rebuilds the PDF.
 */
(() => {
  const OWNER = 'yeray142', REPO = 'yeray142', BRANCH = 'master', FILE = 'docs/cv/cv.json';
  const API = 'https://api.github.com';
  const TOKEN_KEY = 'cv-gh-token', DRAFT_KEY = 'cv-draft';
  const $ = (s) => document.querySelector(s);
  const root = $('#cv');

  let cv = null;          // current (possibly edited) data
  let saved = null;       // last saved/loaded JSON string
  let sha = null;         // blob sha of cv.json on GitHub
  let token = null;
  let user = null;
  let editing = false;

  /* ---------------- text helpers ---------------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // **bold**, *italic*, and bare URLs / domains become links
  function md(s) {
    let h = esc(s);
    h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
    h = h.replace(/(^|[\s(])((?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:com|io|org|dev|me|net|es|dk)(?:\/[^\s<)]*)?)/gi, (m, pre, url) => {
      if (url.includes('@')) return m;
      const href = /^https?:/.test(url) ? url : 'https://' + url;
      return `${pre}<a class="cv-url" href="${href}" target="_blank" rel="noopener">${url}</a>`;
    });
    h = h.replace(/(^|\s)([\w.+-]+@[\w-]+\.[\w.]+)/g, '$1<a class="cv-url" href="mailto:$2">$2</a>');
    return h;
  }
  // one field: formatted in view mode, editable raw text in edit mode
  function f(value, path, ph = '', cls = '') {
    if (!editing) return `<span class="${cls}">${md(value)}</span>`;
    return `<span class="f ${cls}" contenteditable="plaintext-only" spellcheck="true" data-path="${path}" data-ph="${esc(ph)}">${esc(value)}</span>`;
  }
  const ctls = (path, n, i) => editing ? `<span class="ctls">${i > 0 ? `<button class="ctl" data-op="up" data-path="${path}" title="Move up">↑</button>` : ''}${i < n - 1 ? `<button class="ctl" data-op="down" data-path="${path}" title="Move down">↓</button>` : ''}<button class="ctl del" data-op="del" data-path="${path}" title="Remove">✕</button></span>` : '';
  const addBtn = (path, what, label) => `<button class="add" data-op="add" data-path="${path}" data-what="${what}">+ ${label}</button>`;

  /* ---------------- templates ---------------- */
  const T = {
    entry: () => ({ org: 'Organisation', location: 'City, Country', role: 'Role', dates: 'Mon YYYY - Present', bullets: ['Describe what you did.'] }),
    bullet: () => 'New bullet point.',
    row: () => ['Label:', 'Values'],
    para: () => 'New paragraph.',
    project: () => ({ name: 'Project', tech: 'Python', url: '', desc: 'Short description.' }),
    award: () => ({ title: 'Award', org: 'Organisation', desc: 'Description.', date: 'Mon YYYY' }),
    cert: () => ({ org: 'Issuer', date: 'Mon YYYY', name: 'Certificate name' }),
    lang: () => ({ name: 'Language', level: 'Level' }),
    contact: () => 'New contact item',
  };
  const SECTION_T = {
    text: () => ({ type: 'text', title: 'New Section', body: 'Text.' }),
    entries: () => ({ type: 'entries', title: 'New Section', style: 'italic', items: [T.entry()] }),
    table: () => ({ type: 'table', title: 'New Section', rows: [T.row()] }),
    paragraphs: () => ({ type: 'paragraphs', title: 'New Section', items: [T.para()] }),
    projects: () => ({ type: 'projects', title: 'New Section', items: [T.project()] }),
    awards: () => ({ type: 'awards', title: 'New Section', items: [T.award()] }),
    certs: () => ({ type: 'certs', title: 'New Section', items: [T.cert()] }),
    inline: () => ({ type: 'inline', title: 'New Section', items: [T.lang()] }),
  };

  /* ---------------- rendering ---------------- */
  function renderSection(s, si, n) {
    const p = `sections.${si}`;
    const items = s.items || [];
    let body = '';
    switch (s.type) {
      case 'text':
        body = `<p class="cv-text">${f(s.body, `${p}.body`, 'Text', 'block')}</p>`;
        break;
      case 'entries':
        body = items.map((it, i) => {
          const q = `${p}.items.${i}`;
          const bl = (it.bullets || []);
          const bullets = bl.length || editing ? `<ul>${bl.map((b, j) => `<li class="hoverable">${ctls(`${q}.bullets.${j}`, bl.length, j)}${f(b, `${q}.bullets.${j}`, 'Bullet')}</li>`).join('')}</ul>${editing ? addBtn(`${q}.bullets`, 'bullet', 'bullet') : ''}` : '';
          return `<div class="entry hoverable ${s.style === 'plain' ? 'plain' : ''}">${ctls(q, items.length, i)}
            <div class="row"><strong>${f(it.org, `${q}.org`, 'Organisation')}</strong>${f(it.location, `${q}.location`, 'Location')}</div>
            <div class="row">${s.style === 'plain' ? f(it.role, `${q}.role`, 'Role') : `<em>${f(it.role, `${q}.role`, 'Role')}</em>`}${f(it.dates, `${q}.dates`, 'Dates')}</div>
            ${bullets}</div>`;
        }).join('') + (editing ? addBtn(`${p}.items`, 'entry', 'entry') : '');
        break;
      case 'table': {
        const rows = s.rows || [];
        body = `<table class="cv-table"><tbody>${rows.map((r, i) => `<tr><td class="hoverable">${ctls(`${p}.rows.${i}`, rows.length, i)}${f(r[0], `${p}.rows.${i}.0`, 'Label')}</td><td>${f(r[1], `${p}.rows.${i}.1`, 'Values')}</td></tr>`).join('')}</tbody></table>` + (editing ? addBtn(`${p}.rows`, 'row', 'row') : '');
        break;
      }
      case 'paragraphs':
        body = items.map((t, i) => `<p class="para hoverable">${ctls(`${p}.items.${i}`, items.length, i)}${f(t, `${p}.items.${i}`, 'Paragraph', 'block')}</p>`).join('') + (editing ? addBtn(`${p}.items`, 'para', 'paragraph') : '');
        break;
      case 'projects':
        body = items.map((it, i) => {
          const q = `${p}.items.${i}`;
          return `<div class="item hoverable">${ctls(q, items.length, i)}
            <div class="row"><span><strong>${f(it.name, `${q}.name`, 'Name')}</strong> <i>${f(it.tech, `${q}.tech`, 'Tech stack')}</i></span>${editing || it.url ? f(it.url, `${q}.url`, 'URL (optional)') : '<span></span>'}</div>
            <div>${f(it.desc, `${q}.desc`, 'Description')}</div></div>`;
        }).join('') + (editing ? addBtn(`${p}.items`, 'project', 'project') : '');
        break;
      case 'awards':
        body = items.map((it, i) => {
          const q = `${p}.items.${i}`;
          return `<div class="item hoverable">${ctls(q, items.length, i)}
            <div class="row"><strong>${f(it.title, `${q}.title`, 'Title')}</strong>${f(it.org, `${q}.org`, 'Organisation')}</div>
            <div class="row">${f(it.desc, `${q}.desc`, 'Description')}${f(it.date, `${q}.date`, 'Date')}</div></div>`;
        }).join('') + (editing ? addBtn(`${p}.items`, 'award', 'item') : '');
        break;
      case 'certs':
        body = items.map((it, i) => {
          const q = `${p}.items.${i}`;
          return `<div class="item hoverable">${ctls(q, items.length, i)}
            <div class="row"><strong>${f(it.org, `${q}.org`, 'Issuer')}</strong>${f(it.date, `${q}.date`, 'Date')}</div>
            <div>${f(it.name, `${q}.name`, 'Certificate')}</div></div>`;
        }).join('') + (editing ? addBtn(`${p}.items`, 'cert', 'certificate') : '');
        break;
      case 'inline':
        body = `<p class="inline-list">${items.map((it, i) => `<span class="hoverable">${ctls(`${p}.items.${i}`, items.length, i)}<strong>${f(it.name, `${p}.items.${i}.name`, 'Name')}</strong> (${f(it.level, `${p}.items.${i}.level`, 'Level')})</span>`).join(' · ')}</p>` + (editing ? addBtn(`${p}.items`, 'lang', 'item') : '');
        break;
      default:
        body = `<p class="cv-text"><em>Unknown section type "${esc(s.type)}" (edit it in JSON).</em></p>`;
    }
    const tools = editing ? `<div class="sec-tools">
        <span>${esc(s.type)}</span>
        ${s.type === 'entries' ? `<label><input type="checkbox" data-op="style" data-path="${p}" ${s.style === 'plain' ? '' : 'checked'}> italic roles</label>` : ''}
        <label><input type="checkbox" data-op="newpage" data-path="${p}" ${s.newpage ? 'checked' : ''}> page break before</label>
        ${si > 0 ? `<button class="ctl" data-op="up" data-path="${p}">↑ section</button>` : ''}
        ${si < n - 1 ? `<button class="ctl" data-op="down" data-path="${p}">↓ section</button>` : ''}
        <button class="ctl del" data-op="del" data-path="${p}">✕ remove section</button>
      </div>` : '';
    return `${s.newpage ? '<div class="pagebreak"></div>' : ''}<section class="cv-sec" style="animation-delay:${Math.min(si, 10) * 45}ms">
      <h2 class="cv-h">${f(s.title, `${p}.title`, 'Section title')}</h2>${tools}
      <div class="cv-body">${body}</div></section>`;
  }

  function render() {
    if (!cv) return;
    const contact = (cv.contact || []).map((c, i) => `<span class="hoverable">${ctls(`contact.${i}`, cv.contact.length, i)}${f(c, `contact.${i}`, 'Contact')}</span>`).join(' <span class="sep">·</span> ');
    const secs = cv.sections || [];
    root.classList.toggle('editing', editing);
    root.innerHTML = `<h1 class="cv-name">${f(cv.name, 'name', 'Your name')}</h1>
      <p class="cv-contact">${contact}${editing ? ' ' + addBtn('contact', 'contact', 'contact') : ''}</p>
      ${secs.map((s, i) => renderSection(s, i, secs.length)).join('')}
      <div class="add-sec">Add section:
        <select id="new-sec-type">${Object.keys(SECTION_T).map((k) => `<option>${k}</option>`).join('')}</select>
        <button class="add" data-op="addsec">+ add</button></div>`;
    document.title = `CV · ${cv.name || ''}`;
  }

  /* ---------------- data path helpers ---------------- */
  const parts = (path) => path.split('.').map((k) => (/^\d+$/.test(k) ? +k : k));
  function getAt(path) { return parts(path).reduce((o, k) => (o == null ? o : o[k]), cv); }
  function setAt(path, val) {
    const ks = parts(path); const last = ks.pop();
    const parent = ks.reduce((o, k) => o[k], cv); parent[last] = val;
  }
  function parentOf(path) { const ks = parts(path); const i = ks.pop(); return [ks.length ? getAt(ks.join('.')) : cv, i]; }

  /* ---------------- edit interactions ---------------- */
  root.addEventListener('input', (e) => {
    const el = e.target.closest('.f'); if (!el) return;
    setAt(el.dataset.path, el.innerText.replace(/\n+$/, ''));
    changed(false);
  });
  root.addEventListener('keydown', (e) => {
    const el = e.target.closest('.f'); if (!el) return;
    if (e.key === 'Enter' && !el.classList.contains('block')) { e.preventDefault(); el.blur(); }
  });
  root.addEventListener('paste', (e) => {   // plain text only (older browsers ignore plaintext-only)
    const el = e.target.closest('.f'); if (!el) return;
    e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-op]'); if (!b || !editing || b.tagName === 'INPUT') return;
    e.preventDefault();
    const { op, path, what } = b.dataset;
    if (op === 'addsec') {
      const type = $('#new-sec-type').value;
      cv.sections.push(SECTION_T[type]());
    } else if (op === 'add') {
      const arr = getAt(path); arr.push(T[what]());
    } else {
      const [arr, i] = parentOf(path);
      if (op === 'del') {
        const label = path.split('.').length === 2 && path.startsWith('sections') ? `section "${arr[i].title}"` : 'this item';
        if (!confirm(`Remove ${label}?`)) return;
        arr.splice(i, 1);
      }
      if (op === 'up' && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
      if (op === 'down' && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    }
    changed(true);
  });
  root.addEventListener('change', (e) => {
    const b = e.target.closest('input[data-op]'); if (!b) return;
    const s = getAt(b.dataset.path);
    if (b.dataset.op === 'newpage') { if (b.checked) s.newpage = true; else delete s.newpage; }
    if (b.dataset.op === 'style') s.style = b.checked ? 'italic' : 'plain';
    changed(true);
  });

  function changed(rerender) {
    const now = JSON.stringify(cv);
    const dirty = now !== saved;
    if (dirty) localStorage.setItem(DRAFT_KEY, JSON.stringify({ sha, cv }));
    else localStorage.removeItem(DRAFT_KEY);
    setStatus(dirty ? 'Unsaved changes' : 'All changes saved', dirty ? '' : 'ok');
    $('#save-btn').disabled = !dirty;
    if (rerender) render();
  }
  addEventListener('beforeunload', (e) => { if (editing && JSON.stringify(cv) !== saved) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------------- GitHub API ---------------- */
  async function gh(path, opts = {}) {
    const res = await fetch(API + path, {
      ...opts,
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: `Bearer ${token}`, ...(opts.headers || {}) },
    });
    if (!res.ok) {
      let msg = `${res.status} ${res.statusText}`;
      try { const j = await res.json(); if (j.message) msg = `${res.status}: ${j.message}`; } catch {}
      const err = new Error(msg); err.status = res.status; throw err;
    }
    return res.status === 204 ? null : res.json();
  }
  const b64encode = (str) => { const bytes = new TextEncoder().encode(str); let bin = ''; bytes.forEach((b) => { bin += String.fromCharCode(b); }); return btoa(bin); };
  const b64decode = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), (c) => c.charCodeAt(0)));

  async function loadFromGitHub() {
    const j = await gh(`/repos/${OWNER}/${REPO}/contents/${FILE}?ref=${BRANCH}&t=${Date.now()}`);
    sha = j.sha;
    return JSON.parse(b64decode(j.content));
  }

  async function signIn(t, remember) {
    token = t;
    const me = await gh('/user');
    if (me.login.toLowerCase() !== OWNER.toLowerCase()) throw new Error(`Signed in as @${me.login}, but only @${OWNER} can edit this CV.`);
    const repo = await gh(`/repos/${OWNER}/${REPO}`);
    if (!repo.permissions || !repo.permissions.push) throw new Error('This token cannot write to the repository. Give it Contents: Read and write.');
    user = me;
    (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, t);
    await enterEdit();
  }

  async function enterEdit() {
    setStatus('Loading latest version from GitHub…');
    const fresh = await loadFromGitHub();
    cv = fresh; saved = JSON.stringify(fresh);
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
    editing = true;
    $('#editbar').hidden = false;
    $('#login-btn').hidden = true;
    $('#who-avatar').src = user.avatar_url;
    $('#who-name').textContent = '@' + user.login;
    render();
    if (draft && draft.sha === sha && JSON.stringify(draft.cv) !== saved) {
      cv = draft.cv; render(); changed(false);
      setStatus('Restored your unsaved draft');
    } else {
      localStorage.removeItem(DRAFT_KEY);
      changed(false);
      setStatus('Click any text to edit it. Hover an item for ↑ ↓ ✕.');
    }
  }

  function signOut() {
    if (JSON.stringify(cv) !== saved && !confirm('Discard unsaved changes and sign out?')) return;
    localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(DRAFT_KEY);
    token = null; user = null; editing = false; cv = JSON.parse(saved);
    $('#editbar').hidden = true; $('#login-btn').hidden = false;
    render();
  }

  async function save() {
    const btn = $('#save-btn'); btn.disabled = true;
    setStatus('Committing to GitHub…');
    try {
      const content = JSON.stringify(cv, null, 2) + '\n';
      const res = await gh(`/repos/${OWNER}/${REPO}/contents/${FILE}`, {
        method: 'PUT',
        body: JSON.stringify({ message: 'Update CV from the website editor', content: b64encode(content), sha, branch: BRANCH }),
      });
      sha = res.content.sha; saved = JSON.stringify(cv);
      localStorage.removeItem(DRAFT_KEY);
      setStatus('Saved ✓ Rebuilding site and PDF…', 'ok');
      watchBuild(res.commit.sha);
    } catch (err) {
      if (err.status === 409 || err.status === 422) setStatus('Conflict: cv.json changed on GitHub. Copy your edits (JSON), reload, and re-apply.', 'err');
      else setStatus('Save failed: ' + err.message, 'err');
      btn.disabled = false;
    }
  }

  // Follow the Pages workflow for this commit (needs Actions: Read; silently skipped otherwise)
  async function watchBuild(commitSha) {
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 8000));
      if (!editing) return;
      try {
        const j = await gh(`/repos/${OWNER}/${REPO}/actions/runs?head_sha=${commitSha}&per_page=5`);
        const run = j.workflow_runs && j.workflow_runs[0];
        if (!run) continue;
        if (run.status !== 'completed') { setStatus(`Saved ✓ Building (${run.status})…`, 'ok'); continue; }
        if (run.conclusion === 'success') { setStatus('Saved ✓ Live: site and PDF updated', 'ok'); refreshPdfLink(); }
        else setStatus(`Saved ✓ but the build ${run.conclusion}. See the Actions tab on GitHub.`, 'err');
        return;
      } catch { setStatus('Saved ✓ The site and PDF update in about 1 to 2 minutes.', 'ok'); return; }
    }
  }
  function refreshPdfLink() { const a = $('#dl-pdf'); a.href = 'cv.pdf?v=' + Date.now(); }

  function setStatus(msg, cls = '') { const s = $('#status'); s.textContent = msg; s.className = 'status ' + cls; }

  /* ---------------- UI wiring ---------------- */
  const loginDlg = $('#login-dlg');
  const patUrl = new URL('https://github.com/settings/personal-access-tokens/new');
  Object.entries({ name: 'CV editor (yeray142.github.io)', description: 'Edit the CV on my website', target_name: OWNER, expires_in: '90', contents: 'write', actions: 'read' })
    .forEach(([k, v]) => patUrl.searchParams.set(k, v));
  $('#pat-link').href = patUrl.toString();

  $('#login-btn').addEventListener('click', () => { $('#login-err').hidden = true; loginDlg.showModal(); $('#token-input').focus(); });
  $('#login-submit').addEventListener('click', async (e) => {
    e.preventDefault();
    const t = $('#token-input').value.trim(); if (!t) return;
    const b = $('#login-submit'); b.disabled = true; b.textContent = 'Checking…';
    try { await signIn(t, $('#remember').checked); loginDlg.close(); $('#token-input').value = ''; }
    catch (err) {
      token = null;
      const e2 = $('#login-err'); e2.hidden = false;
      e2.textContent = err.status === 401 ? 'GitHub rejected this token (401). Check it was copied completely and has not expired.' : err.message;
    } finally { b.disabled = false; b.textContent = 'Sign in'; }
  });
  $('#save-btn').addEventListener('click', save);
  $('#logout-btn').addEventListener('click', signOut);
  $('#discard-btn').addEventListener('click', () => {
    if (JSON.stringify(cv) === saved || !confirm('Discard all unsaved changes?')) return;
    cv = JSON.parse(saved); localStorage.removeItem(DRAFT_KEY); render(); changed(false);
  });
  const jsonDlg = $('#json-dlg');
  $('#json-btn').addEventListener('click', () => { $('#json-text').value = JSON.stringify(cv, null, 2); $('#json-err').hidden = true; jsonDlg.showModal(); });
  $('#json-apply').addEventListener('click', (e) => {
    e.preventDefault();
    try {
      const v = JSON.parse($('#json-text').value);
      if (!v || !Array.isArray(v.sections)) throw new Error('The JSON must have a "sections" array.');
      cv = v; jsonDlg.close(); changed(true);
    } catch (err) { const x = $('#json-err'); x.hidden = false; x.textContent = err.message; }
  });
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's' && editing) { e.preventDefault(); if (!$('#save-btn').disabled) save(); }
  });

  /* ---------------- boot ---------------- */
  (async () => {
    try {
      const res = await fetch('cv.json', { cache: 'no-cache' });
      cv = await res.json(); saved = JSON.stringify(cv);
      render();
    } catch (err) {
      root.innerHTML = `<p class="loading">Could not load the CV. <a href="cv.pdf">Download the PDF</a> instead.</p>`;
    }
    const t = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    if (t) {
      try { token = t; user = await gh('/user'); if (user.login.toLowerCase() === OWNER.toLowerCase()) await enterEdit(); else signOut(); }
      catch { localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY); token = null; }
    }
  })();
})();
