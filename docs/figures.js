/* Hand-drawn, interactive figures (Rough.js). Fig. 1: multi-agent lab automation. Fig. 2: slide state machine. */
(() => {
  if (!window.rough) return;
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#2b2a27', RED = '#c2412d', BLUE = '#2d5fa8', GREEN = '#3c7a3a';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const animationDelay = (ms) => wait(reduced ? Math.min(ms, 60) : ms);

  /* ---------- tiny sketch kit ---------- */
  function kit(svg) {
    const rc = rough.svg(svg);
    const base = { roughness: 0.32, bowing: 0.4, disableMultiStroke: true, stroke: INK, strokeWidth: 1.4 };
    const o = (x) => Object.assign({}, base, x);
    const g = (cls, parent = svg) => { const e = document.createElementNS(NS, 'g'); if (cls) e.setAttribute('class', cls); parent.appendChild(e); return e; };
    const put = (parent, node) => { parent.appendChild(node); return node; };
    const k = {
      svg, rc, g,
      rect(p, x, y, w, h, opt = {}) {
        const node = document.createElementNS(NS, 'rect');
        const attrs = { x, y, width: w, height: h, rx: Math.min(12, h / 5, w / 5),
          fill: opt.fill || 'none', stroke: opt.stroke || INK, 'stroke-width': opt.strokeWidth || 1.4 };
        if (opt.strokeLineDash) attrs['stroke-dasharray'] = opt.strokeLineDash.join(' ');
        for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
        return put(p, node);
      },
      circle: (p, x, y, d, opt) => put(p, rc.circle(x, y, d, o(opt))),
      ellipse: (p, x, y, w, h, opt) => put(p, rc.ellipse(x, y, w, h, o(opt))),
      line: (p, x1, y1, x2, y2, opt) => put(p, rc.line(x1, y1, x2, y2, o(opt))),
      path: (p, d, opt) => put(p, rc.path(d, o(opt))),
      text(p, x, y, str, { size = 18, anchor = 'start', color = INK, weight = 400, rot = 0, family } = {}) {
        const t = document.createElementNS(NS, 'text');
        t.setAttribute('x', x); t.setAttribute('y', y); t.setAttribute('font-size', size);
        t.setAttribute('text-anchor', anchor); t.setAttribute('fill', color); t.setAttribute('font-weight', weight);
        if (family) t.setAttribute('font-family', family);
        if (rot) t.setAttribute('transform', `rotate(${rot} ${x} ${y})`);
        t.textContent = str; return put(p, t);
      },
      arrow(p, x1, y1, x2, y2, opt = {}) {
        const e = g('', p);
        k.line(e, x1, y1, x2, y2, opt);
        const a = Math.atan2(y2 - y1, x2 - x1), L = 11;
        [-0.45, 0.45].forEach((s) => k.line(e, x2, y2, x2 - L * Math.cos(a + s), y2 - L * Math.sin(a + s), opt));
        return e;
      },
      curve(p, x1, y1, cx, cy, x2, y2, opt = {}) {
        const e = g('', p);
        k.path(e, `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`, opt);
        const a = Math.atan2(y2 - cy, x2 - cx), L = 11;
        [-0.45, 0.45].forEach((s) => k.line(e, x2, y2, x2 - L * Math.cos(a + s), y2 - L * Math.sin(a + s), opt));
        return e;
      },
    };
    return k;
  }

  /* ======================================================================
     Fig. 1: multi-agent system
     ====================================================================== */
  function figAgents() {
    const fig = document.getElementById('fig-agents'); if (!fig) return;
    const svg = fig.querySelector('svg');
    const k = kit(svg);
    const cap = fig.querySelector('.cap-text');
    const part = {};
    const P = (name) => (part[name] = k.g('part'));

    /* operator + speech bubble */
    let e = P('operator');
    k.circle(e, 70, 132, 28, { fill: '#f6e3c8', fillStyle: 'solid' });
    k.line(e, 70, 146, 70, 196); k.line(e, 70, 160, 48, 182); k.line(e, 70, 160, 94, 176);
    k.line(e, 70, 196, 54, 232); k.line(e, 70, 196, 86, 232);
    k.rect(e, 88, 168, 26, 18, { fill: '#dfe7f3', fillStyle: 'solid', roughness: 0.8 }); // laptop
    k.text(e, 70, 255, 'lab scientist', { size: 17, anchor: 'middle', color: '#6b665c' });

    e = P('bubble');
    k.path(e, 'M18 30 Q16 20 30 20 L196 22 Q210 22 208 36 L206 70 Q206 82 192 82 L66 82 L52 104 L54 82 L30 82 Q18 82 18 70 Z', { fill: '#fff', fillStyle: 'solid' });
    k.text(e, 112, 50, '“Kør eksperiment 1”', { size: 22, anchor: 'middle', weight: 600 });
    k.text(e, 112, 72, '(run experiment 1)', { size: 16, anchor: 'middle', color: '#6b665c' });

    /* Agent 1 */
    e = P('agent1');
    k.rect(e, 238, 26, 160, 92, { fill: '#ffe2cd', stroke: '#c95b24' });
    k.text(e, 318, 56, 'Agent 1', { size: 24, anchor: 'middle', weight: 600 });
    k.text(e, 318, 80, 'DFM-Mimir + LoRA', { size: 17, anchor: 'middle' });
    k.text(e, 318, 101, 'Danish foundation model', { size: 15, anchor: 'middle', color: '#6b665c' });
    const a1 = P('a1'); k.curve(a1, 208, 52, 224, 46, 236, 62);

    /* action schema "paper" */
    e = P('schema');
    k.path(e, 'M240 160 L392 160 L408 176 L408 330 L240 330 Z', { fill: '#ffffff', fillStyle: 'solid' });
    k.path(e, 'M392 160 L392 176 L408 176', { roughness: 0.6 });
    k.text(e, 252, 182, 'actions.json', { size: 15, color: '#6b665c' });
    ['1  pick(vial_A)', '2  place(plate, B3)', '3  pick(vial_B)', '4  place(plate, B4)'].forEach((l, i) =>
      k.text(e, 252, 210 + i * 25, l, { size: 13.5, family: 'ui-monospace, Menlo, monospace' }));
    k.text(e, 252, 318, '✓ schema valid', { size: 18, color: GREEN, weight: 600 });
    const a2 = P('a2'); k.arrow(a2, 318, 120, 318, 156);

    /* behaviour tree */
    e = P('bt');
    k.text(e, 517, 346, 'behaviour tree (in progress)', { size: 15, anchor: 'middle', color: '#6b665c' });
    k.rect(e, 478, 178, 68, 30, { fill: '#e7eefb', fillStyle: 'solid' }); k.text(e, 512, 199, '→ seq', { size: 18, anchor: 'middle' });
    k.line(e, 496, 208, 452, 240); k.line(e, 528, 208, 566, 240);
    k.rect(e, 422, 240, 62, 30); k.text(e, 453, 261, 'pick A', { size: 16, anchor: 'middle' });
    k.rect(e, 538, 240, 58, 30, { fill: '#fbe3dc', fillStyle: 'solid' }); k.text(e, 567, 261, '? try', { size: 17, anchor: 'middle' });
    k.line(e, 555, 270, 520, 298); k.line(e, 580, 270, 588, 298);
    k.rect(e, 478, 298, 70, 28); k.text(e, 513, 318, 'place B3', { size: 15.5, anchor: 'middle' });
    k.rect(e, 556, 298, 56, 28, { strokeLineDash: [5, 4] }); k.text(e, 584, 318, 'retry', { size: 16, anchor: 'middle' });
    const a3 = P('a3'); k.arrow(a3, 410, 250, 420, 250);

    /* Agent 2 */
    e = P('agent2');
    k.rect(e, 440, 26, 160, 92, { fill: '#d3eee3', stroke: '#30846a' });
    k.text(e, 520, 56, 'Agent 2', { size: 24, anchor: 'middle', weight: 600 });
    k.text(e, 520, 80, 'robot skills via MCP', { size: 17, anchor: 'middle' });
    k.text(e, 520, 101, 'move_to · grasp · release', { size: 15, anchor: 'middle', color: '#6b665c' });
    const a4 = P('a4'); k.arrow(a4, 512, 176, 516, 122);

    /* simulator pane with the arm (scene drawn in its own coordinates, then scaled up) */
    e = P('sim');
    k.rect(e, 618, 22, 272, 300, { fill: '#eef2f7', fillStyle: 'solid', roughness: 0.7 });
    k.line(e, 618, 46, 890, 46, { roughness: 0.5 });
    [632, 644, 656].forEach((x) => k.circle(e, x, 34, 7, { roughness: 0.4 }));
    k.text(e, 880, 39, 'Isaac Sim · Dobot MG400 twin', { size: 15, anchor: 'end', color: '#6b665c' });
    const scene = k.g('scene', e);
    scene.setAttribute('transform', 'translate(754 290) scale(1.4) translate(-715 -292)');
    k.line(scene, 626, 292, 804, 292, { strokeWidth: 1.4 });                 // table
    k.rect(scene, 652, 256, 46, 36, { fill: '#d7d2c6', fillStyle: 'solid' }); // base
    k.rect(scene, 670, 214, 10, 44, { fill: '#d7d2c6', fillStyle: 'solid' });
    k.rect(scene, 704, 276, 40, 16, { fill: '#e9dfcb', fillStyle: 'solid' }); // rack
    k.text(scene, 724, 308, 'vials', { size: 12, anchor: 'middle', color: '#6b665c' });
    k.rect(scene, 752, 280, 52, 12, { fill: '#cfe3f6', fillStyle: 'solid' }); // plate
    [762, 777, 792].forEach((x) => k.ellipse(scene, x, 280, 9, 4, { roughness: 0.4 }));
    k.text(scene, 778, 308, 'well plate', { size: 12, anchor: 'middle', color: '#6b665c' });
    k.text(scene, 777, 275, 'B3', { size: 10, anchor: 'middle', color: BLUE });
    const a5 = P('a5'); k.arrow(a5, 602, 78, 616, 92);
    const armLayer = k.g('arm', scene);
    const vboxes = P('vboxes'); scene.appendChild(vboxes);
    k.rect(vboxes, 700, 254, 48, 40, { stroke: BLUE, strokeLineDash: [4, 3], roughness: 0.6, strokeWidth: 1 });
    k.text(vboxes, 700, 250, 'vial 0.94', { size: 11, color: BLUE });
    k.rect(vboxes, 749, 270, 58, 26, { stroke: BLUE, strokeLineDash: [4, 3], roughness: 0.6, strokeWidth: 1 });
    k.text(vboxes, 806, 266, 'plate 0.97', { size: 11, color: BLUE, anchor: 'end' });

    /* vision module (real robot) */
    e = P('vision');
    k.rect(e, 760, 384, 46, 30, { fill: '#cfcac0', fillStyle: 'solid' });
    k.circle(e, 783, 399, 18, { fill: '#fff', fillStyle: 'solid' });
    k.line(e, 806, 392, 818, 386); k.line(e, 806, 406, 818, 412);
    k.text(e, 783, 436, 'vision model', { size: 17, anchor: 'middle' });
    k.text(e, 783, 454, '(real robot)', { size: 14, anchor: 'middle', color: '#6b665c' });
    k.curve(e, 800, 380, 830, 352, 836, 328, { strokeLineDash: [6, 5], stroke: BLUE });
    k.text(e, 752, 402, 'finds labware', { size: 15, color: BLUE, anchor: 'end' });

    /* recovery loop */
    e = P('recover');
    k.path(e, 'M262 352 L470 350 L472 420 L262 424 Z', { fill: '#fff8c4', fillStyle: 'solid' });
    k.text(e, 274, 374, 'Agent 2: grasp slipped.', { size: 18, weight: 600 });
    k.text(e, 274, 396, 'Retry 2 mm lower? (off-plan)', { size: 17 });
    k.text(e, 274, 416, '→ waiting for approval', { size: 16, color: RED });
    k.curve(e, 660, 326, 640, 396, 476, 396, { strokeLineDash: [6, 5], stroke: RED });
    k.curve(e, 260, 392, 170, 400, 150, 300, { strokeLineDash: [6, 5], stroke: RED });
    k.path(e, 'M100 284 L196 282 L198 312 L102 314 Z', { fill: '#e2f1df', fillStyle: 'solid' });
    k.text(e, 149, 304, '✓ approve', { size: 19, anchor: 'middle', color: GREEN, weight: 600 });
    const slipMark = k.text(scene, 716, 236, '✗ slipped', { size: 14, color: RED, weight: 600 });
    slipMark.style.opacity = 0;

    /* ---------- the arm (2-link IK, side view) ---------- */
    const S = [675, 214], L1 = 72, L2 = 70, TOOL = 20;
    const arm = { tip: [690, 196], grip: 0, vial: { x: 712, y: 288, held: false } };
    const vialAt = (vx, vy) => ({ x: vx, y: vy });
    function ik(tx, ty) {
      const wx = tx, wy = ty - TOOL;
      const dx = wx - S[0], dy = wy - S[1];
      const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.5);
      const c2 = (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2);
      const q2 = -Math.acos(Math.max(-1, Math.min(1, c2)));            // elbow up
      const q1 = Math.atan2(dy, dx) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
      const E = [S[0] + L1 * Math.cos(q1), S[1] + L1 * Math.sin(q1)];
      return { E, W: [wx, wy] };
    }
    function drawArm() {
      armLayer.innerHTML = '';
      const { E, W } = ik(...arm.tip);
      const sd = { seed: 7, roughness: 0.9 };
      k.line(armLayer, S[0], S[1], E[0], E[1], { ...sd, strokeWidth: 5, stroke: '#4a4741' });
      k.line(armLayer, E[0], E[1], W[0], W[1], { ...sd, strokeWidth: 4, stroke: '#4a4741' });
      k.circle(armLayer, S[0], S[1], 12, { ...sd, fill: '#fff', fillStyle: 'solid' });
      k.circle(armLayer, E[0], E[1], 10, { ...sd, fill: '#fff', fillStyle: 'solid' });
      k.line(armLayer, W[0], W[1], arm.tip[0], arm.tip[1] - 6, { ...sd, strokeWidth: 3 });
      const open = 7 - arm.grip * 3.5;
      k.line(armLayer, arm.tip[0] - open, arm.tip[1] - 6, arm.tip[0] - open, arm.tip[1] + 2, { ...sd, strokeWidth: 2 });
      k.line(armLayer, arm.tip[0] + open, arm.tip[1] - 6, arm.tip[0] + open, arm.tip[1] + 2, { ...sd, strokeWidth: 2 });
      k.line(armLayer, arm.tip[0] - open, arm.tip[1] - 6, arm.tip[0] + open, arm.tip[1] - 6, { ...sd, strokeWidth: 2 });
      // vial: 8 x 26, bottom at vial.y
      const v = arm.vial.held ? vialAt(arm.tip[0], arm.tip[1] + 24) : arm.vial;
      k.rect(armLayer, v.x - 4, v.y - 26, 8, 26, { seed: 3, roughness: 0.6, fill: '#a8d4b9', fillStyle: 'solid' });
      // second vial stays in the rack
      k.rect(armLayer, 732, 262, 8, 26, { seed: 4, roughness: 0.6, fill: '#a8d4b9', fillStyle: 'solid' });
    }
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    // A new step cancels the previous motion, including a grip that's mid-animation.
    let motion = new AbortController();
    async function moveTo(x, y, ms = 700) {
      const { signal } = motion;
      const [x0, y0] = arm.tip; const t0 = performance.now(); ms = reduced ? 1 : ms;
      await new Promise((done) => {
        const step = (now) => {
          if (signal.aborted) return done();
          const t = Math.min(1, (now - t0) / ms), e2 = ease(t);
          arm.tip = [x0 + (x - x0) * e2, y0 + (y - y0) * e2]; drawArm();
          if (t < 1) requestAnimationFrame(step); else done();
        };
        requestAnimationFrame(step);
      });
      signal.throwIfAborted();
    }
    async function setGrip(v) {
      const { signal } = motion;
      arm.grip = v; drawArm(); await animationDelay(250);
      signal.throwIfAborted();
    }
    function resetArm() { arm.tip = [690, 196]; arm.grip = 0; arm.vial = { x: 712, y: 288, held: false }; slipMark.style.opacity = 0; drawArm(); }

    async function pickAndPlace() {
      await moveTo(712, 222);
      await moveTo(712, 266, 500); await setGrip(1); arm.vial.held = true;
      await moveTo(712, 214, 500);
      await moveTo(777, 214, 900);
      await moveTo(777, 260, 500); arm.vial.held = false; arm.vial = { x: 777, y: 290 }; await setGrip(0);
      await moveTo(777, 206, 450); await moveTo(690, 196, 700);
    }
    function focusCanvas(fraction) {
      const canvas = svg.parentElement;
      canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) * fraction;
    }
    async function failThenRecover(signal) {
      await moveTo(712, 222); await moveTo(712, 262, 500); await setGrip(1);
      await moveTo(712, 226, 400);                       // lifts... vial was never held: it slipped
      slipMark.style.opacity = 1; await animationDelay(900); signal.throwIfAborted();
      light(['sim', 'agent2', 'recover', 'operator']);
      focusCanvas(.35);
      await animationDelay(1600); signal.throwIfAborted();
      focusCanvas(1);
      slipMark.style.opacity = 0; await setGrip(0);
      await moveTo(712, 268, 600); await setGrip(1); arm.vial.held = true;
      await moveTo(712, 214, 500); await moveTo(777, 214, 900);
      await moveTo(777, 260, 500); arm.vial.held = false; arm.vial = { x: 777, y: 290 }; await setGrip(0);
      await moveTo(777, 206, 450); await moveTo(690, 196, 700);
    }

    /* ---------- steps ---------- */
    const STEPS = [
      { lit: ['operator', 'bubble', 'a1', 'agent1'], cap: 'A scientist writes the protocol in plain language, here in Danish: “Kør eksperiment 1” (run experiment 1).' },
      { lit: ['agent1', 'a2', 'schema'], cap: 'Agent 1, a LoRA fine-tuned Danish foundation model (DFM-Mimir), compiles it into a structured action schema. The schema is validated before anything moves.' },
      { lit: ['schema', 'a3', 'bt', 'a4', 'agent2'], cap: 'The actions become a plan. I\u2019m extending Agent 1 to emit behaviour trees, so retries and fallbacks are part of the plan itself.' },
      { lit: ['agent2', 'a5', 'sim', 'vision', 'vboxes'], cap: 'Agent 2 calls robot skills through an MCP server and runs them in Isaac Sim on a digital twin of the Dobot MG400. On the real robot, a vision model finds the plate and the vials.', run: pickAndPlace },
      { lit: ['agent2', 'sim'], cap: 'Grasps fail sometimes. Agent 2 proposes a fix by itself, but anything outside the plan waits until an operator approves it.', run: failThenRecover },
    ];
    const OVERVIEW = 'The whole system at a glance. Click a step above, or press play.';
    function light(names) {
      Object.entries(part).forEach(([n, el]) => {
        if (!el.classList) return;
        el.classList.toggle('muted-g', !!names && !names.includes(n));
        el.classList.toggle('lit', !names || names.includes(n));
      });
    }
    const buttons = [...fig.querySelectorAll('[data-step]')];
    async function go(i) {
      motion.abort();
      motion = new AbortController();
      const { signal } = motion;
      buttons.forEach((b, j) => {
        b.classList.toggle('on', j === i);
        b.setAttribute('aria-pressed', j === i);
      });
      focusCanvas([0, .35, .55, 1, 1][i]);
      resetArm();
      const s = STEPS[i]; light(s.lit); cap.textContent = s.cap;
      try {
        if (s.run) await s.run(signal);
      } catch (error) {
        if (error !== signal.reason) throw error;
      }
      return signal;
    }
    buttons.forEach((b) => b.addEventListener('click', () => go(+b.dataset.step)));
    fig.querySelector('.play').addEventListener('click', async () => {
      for (let i = 0; i < STEPS.length; i++) {
        const signal = await go(i);
        if (signal.aborted) return;
        // Leave time to read each caption even when motion is reduced.
        await wait(STEPS[i].run && !reduced ? 900 : 2600);
        if (signal.aborted) return;
      }
    });
    light(null); cap.textContent = OVERVIEW; drawArm();
  }

  /* ======================================================================
     Fig. 2: slide state machine
     ====================================================================== */
  function figSlides() {
    const fig = document.getElementById('fig-slides'); if (!fig) return;
    const svg = fig.querySelector('svg');
    const k = kit(svg);
    const cap = fig.querySelector('.cap-text');
    const MONO = 'ui-monospace, Menlo, monospace';

    // order sources -> queue
    const src = k.g();
    [['website', 40], ['robot GUI', 88], ['API', 136]].forEach(([n, y]) => {
      k.rect(src, 12, y - 18, 84, 32, { fill: '#fff', fillStyle: 'solid' });
      k.text(src, 54, y + 4, n, { size: 17, anchor: 'middle' });
      k.arrow(src, 98, y - 2, 128, 88 + (y - 88) * 0.25);
    });
    [0, 1, 2].forEach((i) => k.rect(src, 132 + i * 4, 66 - i * 4, 56, 40, { fill: '#fdf3d0', fillStyle: 'solid', seed: i + 1 }));
    k.text(src, 168, 128, 'priority', { size: 15, anchor: 'middle', color: '#6b665c' });
    k.text(src, 168, 143, 'queue', { size: 15, anchor: 'middle', color: '#6b665c' });
    k.arrow(src, 196, 82, 226, 92);

    // states
    const ST = [
      ['planned', 266, 96], ['in', 366, 96, 'cassette'], ['picked', 466, 96], ['processing', 566, 96], ['processed', 666, 96], ['in', 766, 96, 'output'],
    ].map(([a, x, y, b]) => ({ name: b ? `${a} ${b}` : a, l1: a, l2: b, x, y }));
    const ERR = [{ name: 'quarantined', x: 520, y: 238 }, { name: 'lost', x: 680, y: 238 }];
    const states = k.g();
    ST.forEach((s, i) => {
      k.circle(states, s.x, s.y, 72, { fill: i === ST.length - 1 ? '#e2f1df' : '#fff', fillStyle: 'solid' });
      if (i === ST.length - 1) k.circle(states, s.x, s.y, 60);
      if (s.l2) { k.text(states, s.x, s.y - 2, s.l1, { size: 17, anchor: 'middle' }); k.text(states, s.x, s.y + 16, s.l2, { size: 17, anchor: 'middle' }); }
      else k.text(states, s.x, s.y + 6, s.l1, { size: s.l1.length > 8 ? 16 : 18, anchor: 'middle' });
      if (i < ST.length - 1) k.arrow(states, s.x + 37, s.y, ST[i + 1].x - 38, s.y);
    });
    ERR.forEach((s) => {
      k.circle(states, s.x, s.y, 76, { fill: '#fbe3dc', fillStyle: 'hachure', hachureGap: 6 });
      k.text(states, s.x, s.y + 6, s.name, { size: 15, anchor: 'middle', color: RED, weight: 600 });
    });
    k.path(states, 'M466 132 L466 176 L700 176', { strokeLineDash: [6, 5], stroke: RED });
    [566, 666].forEach((x) => k.line(states, x, 132, x, 176, { strokeLineDash: [6, 5], stroke: RED }));
    k.arrow(states, 520, 176, 520, 198, { stroke: RED }); k.arrow(states, 680, 176, 680, 198, { stroke: RED });
    k.text(states, 596, 170, 'error event', { size: 15, anchor: 'middle', color: RED });
    k.text(states, 266, 160, 'start', { size: 15, anchor: 'middle', color: '#6b665c' });

    // API log
    const logG = k.g();
    k.rect(logG, 12, 210, 400, 138, { fill: '#2b2a27', fillStyle: 'solid', stroke: '#2b2a27', roughness: 0.7 });
    k.text(logG, 26, 232, 'api log', { size: 15, color: '#cfc8b8' });
    const lines = [];
    function log(str, color = '#e8e2d3') {
      lines.push([str, color]); if (lines.length > 5) lines.shift();
      logText.innerHTML = '';
      lines.forEach(([s, c], i) => k.text(logText, 26, 256 + i * 19, s, { size: 12.5, family: MONO, color: c }));
    }
    const logText = k.g();

    // the slide token (glass slide with a QR label)
    const tokenG = k.g();
    let pos = { x: ST[0].x, y: ST[0].y - 50 };
    function drawToken(bad) {
      tokenG.innerHTML = '';
      k.rect(tokenG, pos.x - 22, pos.y - 8, 44, 16, { seed: 9, roughness: 0.6, fill: bad ? '#f6c9bd' : '#dbeefa', fillStyle: 'solid' });
      k.rect(tokenG, pos.x + 8, pos.y - 6, 11, 11, { seed: 10, roughness: 0.4, fill: INK, fillStyle: 'cross-hatch', hachureGap: 2.5 });
    }
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    function glide(x, y, ms = 650, bad) {
      const canvas = svg.parentElement;
      canvas.scrollLeft = x * svg.clientWidth / 820 - canvas.clientWidth / 2;
      const x0 = pos.x, y0 = pos.y, t0 = performance.now(); ms = reduced ? 1 : ms;
      return new Promise((done) => {
        const f = (now) => {
          const t = Math.min(1, (now - t0) / ms), e = ease(t);
          pos = { x: x0 + (x - x0) * e, y: y0 + (y - y0) * e - Math.sin(Math.PI * t) * 16 };
          drawToken(bad); if (t < 1) requestAnimationFrame(f); else done();
        };
        requestAnimationFrame(f);
      });
    }
    const above = (s) => [s.x, s.y - 50];
    const xMark = k.g(); 
    let busy = false, at = 0;
    async function to(i, ms) { await glide(...above(ST[i]), ms); at = i; }

    async function run() {
      if (at !== 0) await reset(true);
      for (let i = 1; i < ST.length; i++) {
        await animationDelay(250); await to(i);
        log(`PATCH /slides/7 {status: "${ST[i].name.replace(' ', '_')}"}  200`, '#b9e0b3');
      }
      cap.textContent = 'Slide 7 made it to the output magazine. Each step was a separate request, and each one was checked against the allowed transitions.';
    }
    async function illegal() {
      await reset(true); await to(1, 400); await to(2, 400);
      log('PATCH /slides/7 {status: "picked"}  200', '#b9e0b3');
      await animationDelay(300);
      const t = ST[5];
      await glide(t.x - 120, t.y - 70, 700);
      xMark.innerHTML = '';
      k.line(xMark, t.x - 140, t.y - 84, t.x - 104, t.y - 50, { stroke: RED, strokeWidth: 3 });
      k.line(xMark, t.x - 104, t.y - 84, t.x - 140, t.y - 50, { stroke: RED, strokeWidth: 3 });
      log('PATCH /slides/7 {status: "in_output"}  409', '#ffb4a2');
      log('  conflict: picked -> in_output is not allowed', '#ffb4a2');
      await animationDelay(700); await glide(...above(ST[2]), 600);
      cap.textContent = 'Skipping processing is rejected with a 409. The state machine lives in the backend, so no client (website, GUI or script) can push a slide into a state it shouldn’t be in.';
    }
    async function error() {
      await reset(true); for (let i = 1; i <= 3; i++) { await to(i, 380); }
      log('PATCH /slides/7 {status: "processing"}  200', '#b9e0b3');
      await animationDelay(300);
      log('POST /error-events {slide: 7, severity: "high"}  201', '#ffd38a');
      await glide(ERR[0].x, ERR[0].y - 52, 800, true);
      log('slide 7 -> quarantined', '#ffd38a');
      cap.textContent = 'When something goes wrong, an error event is logged and the slide is quarantined (or marked lost) instead of silently continuing.';
    }
    async function reset(quiet) {
      svg.parentElement.scrollLeft = 0;
      xMark.innerHTML = '';
      pos = { x: ST[0].x, y: ST[0].y - 50 }; at = 0; drawToken();
      if (!quiet) { lines.length = 0; logText.innerHTML = ''; log('ready. slide 7 is planned.', '#cfc8b8'); cap.textContent = 'The life of one slide. Every arrow is a transition the API accepts; anything else gets a 409.'; }
    }
    const acts = { run, illegal, error, reset: () => reset(false) };
    fig.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', async () => {
      if (busy) return; busy = true;
      fig.querySelectorAll('[data-act]').forEach((x) => x.classList.toggle('on', x === b && b.dataset.act !== 'reset'));
      try { await acts[b.dataset.act](); } finally { busy = false; }
    }));
    reset(false);
  }

  /* ======================================================================
     Publication thumbnails
     ====================================================================== */
  function thumbs() {
    document.querySelectorAll('svg[data-thumb]').forEach((svg) => {
      const k = kit(svg); const g = k.g();
      if (svg.dataset.thumb === 'nerf') {
        // a little object seen by three cameras, with rays
        k.ellipse(g, 92, 62, 46, 40, { fill: '#f2c68f', fillStyle: 'hachure', hachureGap: 4 });
        k.ellipse(g, 92, 84, 60, 12, { fill: '#e8e2d3', fillStyle: 'solid', roughness: 0.6 });
        [[20, 22], [18, 92], [150, 26]].forEach(([x, y], i) => {
          k.path(g, `M${x} ${y - 8} L${x + 14} ${y} L${x} ${y + 8} Z`, { fill: '#cfe0f5', fillStyle: 'solid', seed: i + 2 });
          k.line(g, x + 14, y, 92, 62, { strokeLineDash: [3, 4], stroke: BLUE, roughness: 0.6 });
        });
        k.text(g, 130, 100, '|ψ⟩', { size: 19, color: BLUE });
      } else {
        // a doodled cat made of strokes -> a qubit
        k.circle(g, 46, 60, 46);
        k.path(g, 'M28 44 L30 22 L42 38 M52 38 L64 22 L66 44');
        k.line(g, 22, 64, 36, 62); k.line(g, 22, 70, 36, 68); k.line(g, 56, 62, 70, 64); k.line(g, 56, 68, 70, 70);
        [[28, 44], [30, 22], [42, 38], [52, 38], [64, 22], [66, 44]].forEach(([x, y]) => k.circle(g, x, y, 4, { fill: RED, fillStyle: 'solid', roughness: 0.3, stroke: RED }));
        k.arrow(g, 82, 60, 110, 60);
        k.circle(g, 132, 60, 34);
        k.text(g, 132, 66, '|ψ⟩', { size: 19, anchor: 'middle', color: BLUE });
      }
    });
  }

  // wait for the hand-written font so text measures right, then draw
  const start = () => { figAgents(); figSlides(); thumbs(); };
  (document.fonts && document.fonts.load ? document.fonts.load('600 20px Caveat').catch(() => {}) : Promise.resolve()).then(start);
})();
