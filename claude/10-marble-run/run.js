/* The marble run. Every machine is 600 by 640 units and lives inside its .rig box, so the physics is the same on
   any screen. Glass tubes carry marbles from one machine to the next. */
function makeRun(canvas, I) {
  const x = canvas.getContext('2d'), GREEN = '#07382a', RAD = 13, G = 1150, DT = 1 / 120
  const COLORS = [['#ff4a1c', '#ffd84a'], ['#1d5bff', '#ffffff'], ['#ffd84a', '#ff7aa2'], ['#12a06a', '#f4ffd0'], ['#ffffff', '#ff4a1c']]
  const L = (...p) => { const s = []; for (let i = 0; i + 3 < p.length; i += 2) s.push([p[i], p[i + 1], p[i + 2], p[i + 3]]); return s }
  const pegs = []; [2, 3, 2, 3, 2, 2].forEach((n, r) => { for (let i = 0; i < n; i++) pegs.push([300 + (i - (n - 1) / 2) * 104, 104 + r * 53, 12, 0]) })
  const pins = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 5 + r % 2; i++) pins.push([300 + (i - (4 + r % 2) / 2) * 88, 100 + r * 58, 9, 0])
  const RIGS = {
    hopper: { out: [525, 640], seg: [...L(34, 96, 34, 130, 470, 212), ...L(584, 200, 584, 296), ...L(570, 312, 130, 388), ...L(24, 330, 24, 476, 430, 552, 504, 632), ...L(592, 470, 592, 570, 547, 632)] },
    code: { in: [300, 0], out: [300, 640], pegs: pins, seg: [...L(50, 70, 50, 500), ...L(550, 70, 550, 500), ...[150, 250, 350, 450].flatMap(a => L(a, 404, a, 486)), ...L(28, 530, 276, 606, 276, 640), ...L(572, 530, 324, 606, 324, 640)], bins: ['Website', 'API', 'Database', 'Photos', 'Emails'].map((t, i) => ({ t, x: 100 + i * 100, on: 0 })) },
    plan: { in: [300, 0], out: [300, 640], seg: [...L(278, 0, 278, 96), ...L(322, 0, 322, 96), ...L(70, 530, 276, 606, 276, 640), ...L(560, 480, 540, 540, 324, 606, 324, 640)], wheel: { x: 300, y: 330, r: 178, a: 0, hold: Array(8).fill(null) } },
    cost: { in: [80, 0], out: [280, 640], seg: [...L(34, 40, 34, 168, 500, 246), ...L(580, 190, 580, 340), ...L(570, 372, 100, 450), ...L(24, 380, 24, 530, 255, 604, 255, 640), ...L(330, 560, 305, 604, 305, 640)], flags: I.launch.map((p, i) => ({ id: p.id, c: p.cost, x: i < 4 ? 128 + i * 102 : 470 - (i - 4) * 100, y: i < 4 ? 118 + i * 17 : 318 + (i - 4) * 16.6, s: 0, v: 0 })), total: 0, own: null },
    safety: { in: [300, 0], out: [190, 640], pegs, seg: [...L(134, 60, 134, 410, 258, 452), ...L(466, 60, 466, 410, 342, 452), ...L(52, 540, 164, 606, 164, 640), ...L(262, 560, 216, 606, 216, 640), ...L(352, 552, 352, 626, 576, 626, 576, 530)], good: L(366, 482, 240, 540), bad: L(234, 482, 360, 540), tilt: -1 },
    gate: { in: [300, 0], out: [300, 640], seg: [...L(56, 120, 56, 330, 258, 486, 258, 640), ...L(544, 120, 544, 330, 342, 486, 342, 640)], door: 0, open: 0 },
    release: { in: [70, 0], out: [540, 640], seg: [...L(592, 420, 592, 570, 562, 632), ...L(420, 560, 518, 632)], track: null, bell: { s: 0, v: 0 }, lit: 0 },
  }
  { const p = []; for (let i = 0; i <= 20; i++) { const f = i / 20, m = 1 - f; p.push([m * m * m * 70 + 3 * m * m * f * 70 + 3 * m * f * f * 150 + f * f * f * 300, m * m * m * 0 + 3 * m * m * f * 330 + 3 * m * f * f * 500 + f * f * f * 500]) } for (let i = 1; i <= 46; i++) { const a = Math.PI / 2 - i / 46 * Math.PI * 2; p.push([300 + 146 * Math.cos(a) + i / 46 * 34, 354 + 146 * Math.sin(a)]) } p.push([400, 500], [480, 496]); RIGS.release.track = p }
  const icons = Object.fromEntries(I.ITEMS.map(i => { const m = new Image(); m.src = 'data:image/svg+xml,' + encodeURIComponent(I.icon(i.id, 48).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace('currentColor', GREEN)); return [i.id, m] }))
  const names = Object.keys(RIGS), rigs = names.map(n => ({ ...RIGS[n], n })), tubes = [], balls = []
  let W, H, D = 1, next = 0, made = 0, passed = 0, follow = null, on = { gate() { }, live() { } }

  /* Marble faces, drawn once. The shine is separate so it stays put while the marble turns. */
  const S = 200, face = (a, b, bad) => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = 36; g.scale(S / 72, S / 72); g.beginPath(); g.arc(r, r, r - .4, 0, 7); g.clip(); g.fillStyle = a; g.fillRect(0, 0, 72, 72); g.strokeStyle = b; g.lineCap = 'round'; if (bad) { g.lineWidth = 4; g.beginPath(); g.moveTo(18, 6); g.lineTo(34, 30); g.lineTo(26, 44); g.lineTo(46, 68); g.stroke() } else { g.lineWidth = 15; g.beginPath(); g.moveTo(-4, 50); g.bezierCurveTo(26, 66, 40, 6, 78, 24); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(-4, 30); g.bezierCurveTo(26, 46, 34, -6, 70, 4); g.stroke() } return c }
  const faces = COLORS.map(c => face(...c)), dud = face('#17191c', '#ff4a1c', 1), gold = face('#ffd84a', '#07382a')
  const shine = (() => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = S / 2; let q = g.createRadialGradient(r * .8, r * .65, r * .2, r, r, r); q.addColorStop(0, '#fff0'); q.addColorStop(.72, '#0000000d'); q.addColorStop(1, '#0000006b'); g.fillStyle = q; g.beginPath(); g.arc(r, r, r, 0, 7); g.fill(); q = g.createRadialGradient(r * .62, r * .5, 0, r * .62, r * .5, r * .42); q.addColorStop(0, '#fff'); q.addColorStop(.35, '#ffffffb0'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, S, S); return c })()

  function size() {
    W = document.documentElement.clientWidth; H = canvas.clientHeight; D = Math.min(2, devicePixelRatio); canvas.width = W * D; canvas.height = H * D
    document.querySelectorAll('[data-rig]').forEach((s, i) => { const b = s.querySelector('.rig').getBoundingClientRect(), r = rigs[i]; r.L = b.left; r.T = b.top + scrollY; r.s = b.width / 600 })
    for (let i = 0; i < rigs.length - 1; i++) { const a = rigs[i], b = rigs[i + 1], p0 = [a.L + a.out[0] * a.s, a.T + 634 * a.s], p1 = [b.L + b.in[0] * b.s, b.T + 6 * b.s], d = Math.max(70, (p1[1] - p0[1]) * .62), pts = []; let len = 0; for (let k = 0; k <= 48; k++) { const f = k / 48, m = 1 - f, q = [m * m * m * p0[0] + 3 * m * m * f * p0[0] + 3 * m * f * f * p1[0] + f * f * f * p1[0], m * m * m * p0[1] + 3 * m * m * f * (p0[1] + d) + 3 * m * f * f * (p1[1] - d) + f * f * f * p1[1]]; if (k) len += Math.hypot(q[0] - pts[k - 1][0], q[1] - pts[k - 1][1]); pts.push(q) } tubes[i] = { pts, len, s: (a.s + b.s) / 2 } }
  }
  function spawn(mine) { made++; const b = { r: 0, x: 60 + Math.random() * 30, y: -24, vx: 90, vy: 0, a: 0, mode: 'free', k: made % 5, bad: !mine && made % 6 === 4, still: 0, mine }; if (balls.length > 74) return null; balls.push(b); return b }
  const enter = (b, r) => { if (r > 4 && b.bad) r = 4; /* a broken rule always goes back to the first peg */ const g = rigs[r]; b.r = r; b.still = 0; if (g.track) { b.mode = 'track'; b.u = 0; return } b.mode = 'free'; b.x = g.in[0]; b.y = 6; b.vx = (Math.random() - .5) * 40; b.vy = 160 }
  function hit(b, s, t = 4) {
    const dx = s[2] - s[0], dy = s[3] - s[1], l = dx * dx + dy * dy; let u = ((b.x - s[0]) * dx + (b.y - s[1]) * dy) / l; u = u < 0 ? 0 : u > 1 ? 1 : u
    return push(b, s[0] + dx * u, s[1] + dy * u, RAD + t, .32)
  }
  function push(b, px, py, R, e) { const nx = b.x - px, ny = b.y - py, d2 = nx * nx + ny * ny; if (d2 >= R * R || !d2) return 0; const d = Math.sqrt(d2), n = nx / d, m = ny / d, v = b.vx * n + b.vy * m; b.x += n * (R - d); b.y += m * (R - d); if (v < 0) { b.vx -= (1 + (v < -60 ? e : 0)) * v * n; b.vy -= (1 + (v < -60 ? e : 0)) * v * m } return -v }
  const spring = (o, dt, k = 90, c = 3.2) => { o.v += (-k * o.s - c * o.v) * dt; o.s += o.v * dt }
  const waiting = () => balls.filter(b => b.r === 5 && b.mode === 'free' && b.y < 500).length

  function step(dt) {
    next -= dt; const wait = waiting(); if (next <= 0) { next = 1.25; if (wait < 22 && balls.length < 66) spawn() }
    const w = rigs[2].wheel, a0 = w.a; w.a += dt * .85; const g = rigs[5]; g.open = Math.max(0, g.open - dt); g.door += ((g.open > 0 ? 1 : 0) - g.door) * Math.min(1, dt * 14)
    rigs[3].flags.forEach(f => spring(f, dt)); spring(rigs[6].bell, dt, 60, 1.1); rigs[6].lit = Math.max(0, rigs[6].lit - dt); rigs[1].bins.forEach(b => { b.on = Math.max(0, b.on - dt * 1.6) }); for (const r of [rigs[1], rigs[4]]) r.pegs.forEach(p => { p[3] = Math.max(0, p[3] - dt * 2.4) })
    // A bucket passing the top takes the marble waiting in the chute.
    for (let i = 0; i < 8; i++) { const t = a => Math.floor((a + i * Math.PI / 4) / (Math.PI * 2)), b = balls.find(b => b.r === 2 && b.mode === 'free' && b.y > 60 && b.y < 112); if (t(w.a) !== t(a0) && b && !w.hold[i]) { w.hold[i] = b; b.mode = 'wheel'; b.i = i } }
    for (let n = balls.length - 1; n >= 0; n--) {
      const b = balls[n], r = rigs[b.r]
      if (b.mode === 'tube') { const t = tubes[b.r]; b.u += dt * (430 + 260 * b.u) * t.s / t.len; b.a += dt * 9; if (b.u >= 1) enter(b, b.r + 1); continue }
      if (b.mode === 'wheel') { const th = w.a + b.i * Math.PI / 4 - Math.PI / 2, tt = ((w.a + b.i * Math.PI / 4) % (Math.PI * 2)); b.x = w.x + Math.cos(th) * w.r; b.y = w.y + Math.sin(th) * w.r - 6; if (tt > 2.5 && tt < 3.6) { w.hold[b.i] = null; b.mode = 'free'; b.vx = -40; b.vy = 60 } continue }
      if (b.mode === 'track') { const p = r.track, i = Math.min(p.length - 2, Math.floor(b.u)), q = p[i], z = p[i + 1], f = b.u - i, l = Math.hypot(z[0] - q[0], z[1] - q[1]); b.x = q[0] + (z[0] - q[0]) * f; b.y = q[1] + (z[1] - q[1]) * f; const v = Math.sqrt(2 * 760 * Math.max(8, b.y + 26)); b.u += v * dt / l; b.a += v * dt / RAD; if (b.u >= p.length - 1) { b.mode = 'free'; b.vx = 420; b.vy = -60; b.y -= 4 } continue }
      if (b.mode === 'done') { b.t -= dt; if (b.t <= 0) balls.splice(n, 1); continue }
      b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / RAD
      for (const s of r.seg) hit(b, s)
      if (r.pegs) for (const p of r.pegs) if (push(b, p[0], p[1], RAD + p[2], .45) > 20) { p[3] = 1; b.vx += (Math.random() - .5) * 50 }
      if (b.r === 1) { if (b.y > 430 && b.y < 470) { const k = r.bins[Math.max(0, Math.min(4, Math.floor((b.x - 50) / 100)))]; k.on = 1 } }
      if (b.r === 2 && b.y < 130) { hit(b, [270, 110, 330, 110]) }
      if (b.r === 3) for (let i = 0; i < 8; i++) { const f = r.flags[i]; if (Math.abs(b.x - f.x) < 9 && b.y > f.y && b.y < f.y + 80 && b.flag !== i) { b.flag = i; f.v += (i < 4 ? -1 : 1) * 13; if (i === 0 && (!r.own || r.own.flag > 2 || !balls.includes(r.own))) r.own = b; if (r.own === b) r.total = r.flags.slice(0, i + 1).reduce((s, q) => s + q.c, 0) } }
      if (b.r === 4) { if (b.y > 380) { hit(b, b.bad ? r.bad[0] : r.good[0]); if (b.y < 500) r.tilt += ((b.bad ? 1 : -1) - r.tilt) * Math.min(1, dt * 18) } if (b.bad && b.y > 560 && b.x > 350) { b.tray = (b.tray || 0) + dt; if (b.tray > 5) { b.bad = false; b.tray = 0; b.x = 300; b.y = 6; b.vx = 0; b.vy = 0 } } }
      if (b.r === 5 && r.door < .5) { hit(b, [258, 490, 342, 490], 5) }
      if (b.r === 6 && b.x > 548 && b.y < 520 && !b.rang) { b.rang = true; r.bell.v += 9; r.lit = 2.2; passed++; on.live(passed) }
      if (b.y > 634 && !(b.r === 4 && b.bad)) { if (b.r === 6) { b.mode = 'done'; b.t = .01 } else { b.mode = 'tube'; b.u = 0 } continue }
      if (b.x < -60 || b.x > 660 || b.y > 760) { b.mode = 'tube'; b.u = 0; if (b.r === 6) balls.splice(n, 1); continue }
      // Nudge anything that gets stuck, except marbles that are meant to wait.
      if (b.r !== 5 && !(b.bad && b.y > 560)) { b.still = Math.abs(b.vx) + Math.abs(b.vy) < 26 ? b.still + dt : 0; if (b.still > 1.5) { b.vx += (Math.random() - .5) * 260; b.vy -= 160; b.still = .6; b.stuck = (b.stuck || 0) + 1; if (b.stuck > 6) { b.stuck = 0; b.mode = 'tube'; b.u = 0 } } } else { b.vx *= .996 }
    }
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { const a = balls[i], b = balls[j]; if (a.r !== b.r || a.mode !== 'free' || b.mode !== 'free') continue; const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 < 4 * RAD * RAD && d2 > 0) { const d = Math.sqrt(d2), n = dx / d, m = dy / d, o = (2 * RAD - d) / 2, v = (b.vx - a.vx) * n + (b.vy - a.vy) * m; a.x -= n * o; a.y -= m * o; b.x += n * o; b.y += m * o; if (v < 0) { const k = v * .62; a.vx += k * n; a.vy += k * m; b.vx -= k * n; b.vy -= k * m } } }
  }

  const line = (p, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke() }
  const rails = (seg, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (const s of seg) { x.moveTo(s[0], s[1]); x.lineTo(s[2], s[3]) } x.stroke() }
  const disc = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() }, card = (a, b, w, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill() }
  const text = (s, a, b, z, c, f = 'Onest', w = 650) => { x.font = `${w} ${z}px ${f}, Arial`; x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, a, b) }
  function ball(b, X, Y, R) { x.drawImage(shadow, X - R * 1.2, Y - R * .8, R * 3.2, R * 3.2); x.save(); x.translate(X, Y); x.save(); x.rotate(b.a); x.drawImage(b.bad ? dud : b.mine ? gold : faces[b.k], -R, -R, R * 2, R * 2); x.restore(); x.drawImage(shine, -R, -R, R * 2, R * 2); x.restore() }
  const shadow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 30); q.addColorStop(0, '#8d1f4299'); q.addColorStop(1, '#8d1f4200'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return c })()

  function behind(r) {
    if (r.n === 'code') { r.bins.forEach((b, i) => { card(56 + i * 100, 412, 88, 78, 10, b.on ? '#ffd84a' : '#ffe3ea') }) }
    if (r.n === 'cost') { for (const s of [[96, 70, 470, 132], [504, 290, 130, 352]]) line([[s[0], s[1]], [s[2], s[3]]], 3, GREEN); card(346, 486, 236, 116, 22, GREEN); text('EGP a month', 464, 512, 18, '#ffc4d3', 'Onest', 600); text(I.nf(r.total), 464, 560, 54, '#fff', 'Unbounded', 600) }
    if (r.n === 'safety') card(352, 552, 224, 74, 6, '#ffa3b8')
    if (r.n === 'release') { const l = r.lit > 0; if (l) { const q = x.createRadialGradient(316, 354, 10, 316, 354, 146); q.addColorStop(0, '#fff6b8'); q.addColorStop(1, '#fff6b800'); x.fillStyle = q; x.fillRect(166, 204, 300, 300) } card(236, 316, 160, 78, 39, l ? '#ffd84a' : '#f3a0b6'); text('LIVE', 316, 357, 34, GREEN, 'Unbounded', 650) }
  }
  function machine(r) {
    x.lineCap = x.lineJoin = 'round'; const all = r.track ? [...r.seg] : r.seg
    x.save(); x.translate(8, 13); rails(all, 10, '#8d1f4238'); if (r.track) line(r.track.map(p => [p[0], p[1] + 17]), 9, '#8d1f4238'); x.restore()
    rails(all, 10, GREEN); x.save(); x.translate(-1, -2.5); rails(all, 2.4, '#5fa58c'); x.restore()
    if (r.track) { const c = [300, 354]; const o = r.track.map((p, i) => { const q = r.track[Math.min(r.track.length - 1, i + 1)], a = r.track[Math.max(0, i - 1)], dx = q[0] - a[0], dy = q[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * 18, p[1] + dx / l * 18] }); line(o, 9, GREEN); x.save(); x.translate(-1, -2); line(o, 2.2, '#5fa58c'); x.restore(); const b = r.bell; x.save(); x.translate(566, 404); x.rotate(b.s * .5); x.fillStyle = '#ffd84a'; x.beginPath(); x.moveTo(-5, 0); x.bezierCurveTo(-26, 6, -20, 44, -34, 56); x.lineTo(34, 56); x.bezierCurveTo(20, 44, 26, 6, 5, 0); x.fill(); disc(0, 62, 9, '#c98f00'); x.fillStyle = '#fff8'; x.beginPath(); x.ellipse(-12, 26, 4, 15, .25, 0, 7); x.fill(); x.restore() }
    if (r.pegs) for (const p of r.pegs) { disc(p[0] + 5, p[1] + 8, p[2] + 2, '#8d1f4238'); disc(p[0], p[1], p[2] + 1.5, GREEN); disc(p[0], p[1], p[2] - 2.5, p[3] > .05 ? '#ffd84a' : r.n === 'safety' ? '#fff' : '#ffc4d3') }
    if (r.bins) r.bins.forEach(b => text(b.t, b.x, 454, 18.5, GREEN))
    if (r.wheel) { const w = r.wheel; x.save(); x.translate(w.x, w.y); x.rotate(w.a); x.strokeStyle = GREEN; x.lineWidth = 9; for (const q of [w.r - 34, 52]) { x.beginPath(); x.arc(0, 0, q, 0, 7); x.stroke() } x.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(Math.cos(a) * 52, Math.sin(a) * 52); x.lineTo(Math.cos(a) * (w.r - 34), Math.sin(a) * (w.r - 34)); x.stroke() } x.restore(); disc(w.x, w.y, 47, '#ff4a1c'); text('8', w.x, w.y + 2, 44, '#2a0a00', 'Unbounded', 650)
      I.launch.forEach((p, i) => { const a = w.a + i * Math.PI / 4 - Math.PI / 2, cx = w.x + Math.cos(a) * w.r, cy = w.y + Math.sin(a) * w.r; const ix = w.x + Math.cos(a) * (w.r - 72), iy = w.y + Math.sin(a) * (w.r - 72); disc(ix, iy, 27, '#fff'); x.drawImage(icons[p.id], ix - 16, iy - 16, 32, 32); x.fillStyle = GREEN; x.beginPath(); x.moveTo(cx - 27, cy - 4); x.bezierCurveTo(cx - 25, cy + 27, cx + 25, cy + 27, cx + 27, cy - 4); x.lineTo(cx + 20, cy - 4); x.bezierCurveTo(cx + 17, cy + 17, cx - 17, cy + 17, cx - 20, cy - 4); x.fill() }) }
    if (r.flags) r.flags.forEach(f => { x.save(); x.translate(f.x, f.y - 30); x.rotate(f.s); x.fillStyle = GREEN; x.fillRect(-1.5, 0, 3, 12); card(-34, 11, 68, 42, 9, '#fff'); text(I.nf(f.c), 0, 33, 21, GREEN, 'Onest', 700); x.restore() })
    if (r.n === 'safety') { x.save(); x.translate(300, 511); x.rotate(r.tilt * .43); card(-70, -5, 140, 10, 5, '#ff4a1c'); x.restore(); disc(300, 511, 9, GREEN); text('Being fixed', 464, 536, 19, GREEN) }
    if (r.n === 'gate') { for (const s of [-1, 1]) { x.save(); x.translate(300 + s * 42, 490); x.rotate(-s * r.door * 1.45); card(s > 0 ? -42 : 0, -7, 42, 14, 6, '#ff4a1c'); x.restore() } disc(258, 490, 10, GREEN); disc(342, 490, 10, GREEN) }
  }
  function draw() {
    const y = scrollY; x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round'
    const seen = r => r.T + 700 * r.s > y - 60 && r.T < y + H + 60
    x.save(); x.translate(0, -y)
    tubes.forEach(t => { if (t.pts[48][1] < y - 60 || t.pts[0][1] > y + H + 60) return; const w = 40 * t.s; line(t.pts, w, '#07382a33'); line(t.pts, w - 4, '#ffe9ef') })
    balls.forEach(b => { if (b.mode !== 'tube') return; const t = tubes[b.r]; if (!t) return; const u = Math.min(.9999, b.u) * 48, i = Math.floor(u), p = t.pts[i], q = t.pts[i + 1], f = u - i; ball(b, p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, RAD * t.s) })
    tubes.forEach(t => { x.save(); x.translate(-9 * t.s, 0); line(t.pts, 5 * t.s, '#ffffffd0'); x.restore() })
    x.restore()
    rigs.forEach((r, n) => { if (!seen(r)) return; x.save(); x.translate(r.L, r.T - y); x.scale(r.s, r.s); x.lineCap = x.lineJoin = 'round'; behind(r); if (r.n === 'gate' || r.n === 'plan' || r.n === 'safety' || r.n === 'code') { machine(r); mine(n) } else { mine(n); machine(r) } x.restore() })
  }
  const mine = n => { for (const b of balls) if (b.r === n && b.mode !== 'tube' && b.mode !== 'done') ball(b, b.x, b.y, RAD) }
  const where = b => { if (!balls.includes(b)) return null; if (b.mode === 'tube') { const t = tubes[b.r]; return t.pts[Math.min(48, Math.floor(b.u * 48))][1] } const r = rigs[b.r]; return r.T + b.y * r.s }
  return { size, step, draw, DT, waiting, where, on, push: () => spawn(true), get leaks() { return balls.filter(b => b.bad && b.r > 4).length }, look: (k, bad) => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.translate(100, 100); g.rotate(k * 1.3); g.drawImage(bad ? dud : faces[k % 5], -100, -100); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(shine, 0, 0); return c.toDataURL() }, open: s => { rigs[5].open = s }, get passed() { return passed } }
}
