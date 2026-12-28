{
  const I = Invelian, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], M = I.money, dpr = () => Math.min(2, devicePixelRatio || 1)
  const fit = (c, k = dpr()) => { const w = c.clientWidth, h = c.clientHeight; c.width = Math.round(w * k); c.height = Math.round(h * k); return { g: c.getContext('2d'), w: c.width, h: c.height, k } }
  // Bright morning outside: sky, then blurred blocks of flats.
  function outside(g, x, y, w, h) {
    const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, '#dff1f7'); s.addColorStop(.42, '#fffaf0'); s.addColorStop(1, '#ffe9c4'); g.fillStyle = s; g.fillRect(x, y, w, h)
    const t = document.createElement('canvas'); t.width = 28; t.height = 34; const q = t.getContext('2d'); [[0, 17, 6, '#f0cfa0'], [6, 13, 5, '#f7dcb4'], [11, 20, 6, '#ecc490'], [17, 15, 4, '#fbe6c6'], [21, 19, 7, '#efcb9b']].forEach(([a, b, c, d]) => { q.fillStyle = d; q.fillRect(a, b, c, 34) }); q.fillStyle = '#d9ad78'; q.fillRect(0, 31, 28, 3)
    g.imageSmoothingQuality = 'high'; g.globalAlpha = .8; g.drawImage(t, x, y, w, h); g.globalAlpha = 1
  }

  /* ---- The room: a window on one wall, its light on the other ---- */
  let room = null, up = I.still() ? 1 : 0
  function buildRoom() {
    const v = fit($('#window')), phone = innerWidth <= 820, W = v.w, H = v.h, cols = phone ? 9 : 7, pitch = Math.min(W * (phone ? .90 : .80) / cols, phone ? 1e9 : H * .86 / 8), rows = phone ? Math.floor((H - 100 * v.k) / pitch) : Math.max(8, Math.floor(H * .80 / pitch)), t = pitch * .30
    const L = Lathe.Lattice({ cols, rows, pitch }), x = (W - L.w) / 2, y = phone ? 78 * v.k : (H - L.h) / 2 + H * .035
    room = { v, L, x, y, t, rays: [$('#ray1'), $('#ray2')].map(c => { c.width = 620; c.height = 700; return c.getContext('2d') }) }; paintRoom()
  }
  function paintRoom() {
    const { v: { g, w, h }, L, x, y, t, rays } = room; g.clearRect(0, 0, w, h)
    g.save(); g.shadowColor = '#2a1a1099'; g.shadowBlur = t * 1.6; g.shadowOffsetY = t * .7; g.fillStyle = '#2a1509'; g.fillRect(x - t, y - t, L.w + 2 * t, L.h + 2 * t); g.restore()
    outside(g, x, y, L.w, L.h); g.save(); g.beginPath(); g.rect(x, y, L.w, L.h); g.clip(); L.draw(g, x, y, up); g.restore()
    g.fillStyle = '#fff3d61f'; g.fillRect(x, y, L.w, L.h); Lathe.frame(g, x, y, L.w, L.h, t)
    for (const q of rays) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 620, 700); q.fillStyle = '#fffdf7'; q.fillRect(20, 20, 580, 660); q.globalCompositeOperation = 'destination-out'; q.setTransform(580 / L.w, 0, 0, 660 / L.h, 20, 20); L.draw(q, 0, 0, up); if (up < 1) { q.globalAlpha = 1 } }
  }

  /* ---- Six blocks ---- */
  const BLOCKS = {
    web: { name: 'Web app', az: 'Container App', text: 'HTTPS only. Turns itself down when nobody’s visiting.' }, worker: { name: 'Background worker', az: 'Container App', text: 'Does slow jobs away from your site. No public address.' },
    db: { name: 'Database', az: 'PostgreSQL', text: 'Private, encrypted and backed up every day.' }, cache: { name: 'Cache', az: 'Redis', text: 'Keeps busy pages fast. Only your app can reach it.' },
    files: { name: 'File storage', az: 'Storage account', text: 'Uploads and photos. Private unless you say otherwise.' }, queue: { name: 'Queue', az: 'Service Bus', text: 'Holds jobs until a worker is free, so none get lost.' } }
  const ICON = { web: 'web', worker: 'worker', db: 'db', cache: 'cache', files: 'files', queue: 'queue' }
  $('#six').innerHTML = Object.entries(BLOCKS).map(([k, b]) => `<li><canvas data-k="${k}" aria-hidden="true"></canvas><h3>${b.name}</h3><p class="az">${b.az}</p><p>${b.text}</p></li>`).join('')
  const paintSix = () => $$('#six canvas').forEach(c => { const { g, w, h } = fit(c), s = Lathe.turn(c.dataset.k, Lathe.SHAPES[c.dataset.k], h * .97, w * .40, Math.PI / 2, 'maple'); g.drawImage(s, (w - s.width) / 2, (h - s.height) / 2) })

  $('#crew').innerHTML = I.AGENTS.map(a => `<li><h3>${a.name}</h3><p class="job">${a.job}</p><p>${a.did}</p><p class="lim">${a.cant}</p></li>`).join('')
  $('#steps').innerHTML = I.LAUNCH.map(([t, title, text, who]) => `<li class="${who === 'you' ? 'you' : ''}"><time>${t}</time><div><b>${title}</b><p>${text}</p></div></li>`).join('')

  /* ---- A framework becomes a panel ---- */
  const COST = I.BLOCK, MOMENT = Object.fromEntries(I.EXAMPLES.map(e => [e.id, e.moment]))
  const STACKS = {
    next: { name: 'School fees', stack: 'Next.js', ex: 'school', repo: 'school/fees-portal', found: [['next.config.js', 'Web app', 'web'], ['prisma/schema.prisma', 'Database', 'db'], ['app/upload/route.ts', 'File storage', 'files']], at: { web: [4, 1], db: [2, 5], files: [6, 5] }, wires: [['web', 'db'], ['web', 'files']] },
    node: { name: 'Support desk', stack: 'Node 22', ex: 'desk', repo: 'desk/replies', found: [['server.js', 'Web app', 'web', 'api'], ['migrations/', 'Database', 'db'], ['redis in package.json', 'Cache', 'cache'], ['jobs/email.js', 'Worker and queue', 'worker', null, 'queue']], at: { web: [4, 1], cache: [1, 3], db: [4, 4], queue: [7, 3], worker: [6, 6] }, wires: [['web', 'cache'], ['web', 'db'], ['web', 'queue'], ['queue', 'worker']] },
    python: { name: 'Delivery routes', stack: 'Python', ex: 'routes', repo: 'routes/planner', found: [['requirements.txt, FastAPI', 'Web app', 'web'], ['alembic/', 'Database', 'db'], ['celery in tasks.py', 'Worker and queue', 'worker', null, 'queue']], at: { web: [2, 1], db: [2, 5], queue: [6, 1], worker: [6, 5] }, wires: [['web', 'db'], ['web', 'queue'], ['queue', 'worker']] },
    laravel: { name: 'Clinic booking', stack: 'Laravel', ex: 'clinic', repo: 'clinic/booking', found: [['composer.json', 'Web app', 'web'], ['database/migrations/', 'Database', 'db'], ['SESSION_DRIVER=redis', 'Cache', 'cache'], ['storage/app/', 'File storage', 'files']], at: { web: [4, 1], cache: [1, 4], db: [4, 5], files: [7, 4] }, wires: [['web', 'cache'], ['web', 'db'], ['web', 'files']] },
  }
  let now = 'node', pane = null, pf = 1, dir = 0
  $('#tabs').innerHTML = Object.entries(STACKS).map(([k, s]) => `<button type="button" data-k="${k}">${s.name}</button>`).join('')
  $$('#tabs button').forEach(b => b.onclick = () => { if (b.dataset.k !== now) pick(b.dataset.k) })
  function onWire(s) {
    // Wires run down from the first piece, then across, and stay on the grid.
    const set = new Set(), add = (a, b, c, d) => set.add([a, b, c, d].join()).add([c, d, a, b].join()).add([a, b, a, b].join()).add([c, d, c, d].join())
    for (const [p, q] of s.wires) { let [x, y] = s.at[p]; const [X, Y] = s.at[q]; while (x !== X) { const n = x + Math.sign(X - x); add(x, y, n, y); x = n } while (y !== Y) { const n = y + Math.sign(Y - y); add(x, y, x, n); y = n } } return set
  }
  function buildPane() {
    const s = STACKS[now], v = fit($('#panel canvas')), cols = 8, rows = 7, t = v.w * .028, pitch = (v.w - 2 * t) / cols, set = onWire(s), spots = Object.values(s.at)
    const near = (i, j) => spots.some(([a, b]) => Math.abs(i - a) < .9 && Math.abs(j - b) < .6)
    pane = { v, t, pitch, L: Lathe.Lattice({ cols, rows, pitch, skip: near, light: (a, b, c, d) => set.has([a, b, c, d].join()) }) }; pane.oy = (v.h - pane.L.h) / 2; paintPane()
  }
  function paintPane() { const { v: { g, w, h }, t, L, oy } = pane; g.clearRect(0, 0, w, h); outside(g, 0, 0, w, h); g.save(); g.beginPath(); g.rect(t, t, w - 2 * t, h - 2 * t); g.clip(); L.draw(g, t, oy, pf); g.restore(); Lathe.frame(g, t, t, w - 2 * t, h - 2 * t, t) }
  function words() {
    const s = STACKS[now], cost = Object.keys(s.at).reduce((n, k) => n + (now === 'node' && k === 'web' ? COST.api : COST[k]), 0)
    $('#repo').textContent = `The Code agent read ${s.repo}, a ${s.stack} app`; $('#found').innerHTML = s.found.map(f => `<li><span>${f[0]}</span><span>${f[1]}</span></li>`).join('')
    $('#moment').textContent = MOMENT[s.ex]
    $('#sum').innerHTML = `<b>${M(cost)}</b>a month for these blocks, at sample prices.`
    $('#plaques').innerHTML = Object.entries(s.at).map(([k, [x, y]]) => `<div class="pq out" style="left:${(pane.t + x * pane.pitch) / pane.v.w * 100}%;top:${(pane.oy + y * pane.pitch) / pane.v.h * 100}%">${I.icon(ICON[k])}${BLOCKS[k].name.replace('Background worker', 'Worker')}<small>${M(now === 'node' && k === 'web' ? COST.api : COST[k])}</small></div>`).join('')
    $$('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === now))
  }
  const show = () => $$('.pq').forEach((p, i) => setTimeout(() => p.classList.remove('out'), I.still() ? 0 : i * 90))
  function pick(k) { now = k; buildPane(); words(); if (I.still()) { pf = 1; paintPane(); show(); return } pf = 0; dir = 1 }

  /* ---- One lattice, two sides ---- */
  function paintSides() {
    const { g, w, h, k } = fit($('#sides')), rows = innerWidth <= 820 ? 5 : 6, pitch = h / rows, cols = Math.ceil(w / pitch / 2) * 2, half = Math.round(cols / 2) * pitch, x = (w - cols * pitch) / 2, mid = x + half
    outside(g, 0, 0, mid, h); const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#0d0805'); d.addColorStop(1, '#1c120b'); g.fillStyle = d; g.fillRect(mid, 0, w - mid, h)
    for (const [a, b, wood] of [[0, mid, 'back'], [mid, w, 'front']]) { g.save(); g.beginPath(); g.rect(a, 0, b - a, h); g.clip(); Lathe.Lattice({ cols, rows, pitch, wood }).draw(g, x, 0); g.restore() }
    const t = 11 * k; g.fillStyle = '#2a1509'; g.fillRect(mid - t, 0, t, h); g.fillStyle = '#b97b44'; g.fillRect(mid, 0, t, h); g.fillStyle = '#e0ab72'; g.fillRect(mid, 0, t * .28, h)
    g.font = `600 ${18 * k}px "Hanken Grotesk",Arial,sans-serif`; g.textBaseline = 'middle'
    for (const [label, px, al, bg, fg] of [['From inside', mid - t - 20 * k, 'right', '#fffdf8', '#26150b'], ['From the street', mid + t + 20 * k, 'left', '#26150b', '#fff']]) { const tw = g.measureText(label).width + 32 * k, y = h - 44 * k; g.fillStyle = bg; g.beginPath(); g.roundRect(al === 'right' ? px - tw : px, y - 21 * k, tw, 42 * k, 21 * k); g.fill(); g.fillStyle = fg; g.fillText(label, (al === 'right' ? px - tw : px) + 16 * k, y + 1 * k) }
  }

  /* ---- Status: how much of each window is up ---- */
  $('#status-list').innerHTML = I.STATUS.map(s => `<section><canvas data-s="${s.id}" aria-hidden="true"></canvas><h3>${s.name}</h3><ul>${s.list.map(t => `<li>${t}</li>`).join('')}</ul></section>`).join('')
  function paintStatus() {
    $$('#status-list canvas').forEach(c => {
      const { g, w, h, k } = fit(c), cols = 6, t = w * .035, pitch = (w - 2 * t) / cols, rows = Math.ceil((h - 2 * t) / pitch), s = c.dataset.s
      if (s === 'idea') { g.strokeStyle = '#26150b'; g.lineWidth = 2 * k; g.setLineDash([7 * k, 6 * k]); g.strokeRect(2 * k, 2 * k, w - 4 * k, h - 4 * k); return }
      g.fillStyle = s === 'later' ? '#e6e3e0' : '#fff3da'; g.fillRect(0, 0, w, h); if (s !== 'later') { outside(g, 0, 0, w, h); g.save(); g.beginPath(); g.rect(t, t, w - 2 * t, h - 2 * t); g.clip(); Lathe.Lattice({ cols, rows, pitch, skip: s === 'next' ? (i, j) => j < 2.2 || (j < 3 && i > 3) : null }).draw(g, t, t + (h - 2 * t - rows * pitch)); g.restore() }
      Lathe.frame(g, t, t, w - 2 * t, h - 2 * t, t)
    })
  }

  I.mount({ root: $('#app'), asks: ['launch', 'repo', 'cheaper', 'release', 'data'] }); I.signIn()
  function layout() { Lathe.clear(); buildRoom(); buildPane(); words(); if (pf >= 1) $$('.pq').forEach(p => p.classList.remove('out')); paintSix(); paintSides(); paintStatus() }
  const root = document.documentElement; root.style.setProperty('--sun', 0)
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); if (!I.still()) pick(now) } }), { threshold: .35 }); io.observe($('#panel'))
  let last = 0, clock = 0
  function frame(t) {
    requestAnimationFrame(frame); const real = last ? Math.min(1, (t - last) / 1000) : 0, dt = Math.min(.05, real); last = t; if (I.still()) return
    if (up < 1) { up = Math.min(1, up + real / 2.6); paintRoom() } if (dir) { pf = Math.min(1, pf + real / 1.5); paintPane(); if (pf >= 1) { dir = 0; show() } }
    if (scrollY < innerHeight) { clock += dt; root.style.setProperty('--sun', (Math.sin(clock * .16 + 5.2) * 5.5).toFixed(3)) }
  }
  // If the page loads in a tab nobody is watching, frames stop. Finish the windows anyway.
  setTimeout(() => { if (up < 1) { up = 1; paintRoom() } }, 4500)
  layout(); let w0 = innerWidth, timer; addEventListener('resize', () => { if (innerWidth === w0) return; w0 = innerWidth; clearTimeout(timer); timer = setTimeout(layout, 120) })
  document.fonts?.ready.then(paintSides); I.motion(off => { if (off) { up = 1; pf = 1; dir = 0; paintRoom(); paintPane(); show() } }); requestAnimationFrame(frame)
}
