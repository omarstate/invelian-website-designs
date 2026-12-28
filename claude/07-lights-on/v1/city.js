/* A Cairo block, drawn as an elevation. The daytime facade is painted once. Every frame after that
   only works out light: a night ambient plus a pool around each lit window, multiplied over the
   painted wall. So a window that goes dark really does stop lighting its balcony. */
function makeCity(canvas, items) {
  const g = canvas.getContext('2d'), sheet = () => document.createElement('canvas'), A = sheet(), L = sheet(), B = sheet(), S = sheet()
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, mix = (a, b, f) => a + (b - a) * f, sm = f => { f = Math.max(0, Math.min(1, f)); return f * f * (3 - 2 * f) }
  let w = 0, h = 0, k = 1, bw = 0, bh = 0, bx = 0, by = 0, cw = 0, fh = 0, wins = [], phone = false, COLS = 5, ROWS = 7
  // Where each item lives. Column, floor from the top.
  const HOME = { web: [1, 5], api: [2, 4], db: [1, 3], cache: [3, 3], files: [4, 5], logs: [0, 4], reg: [3, 5], stage: [2, 2], disk: [4, 1], ip: [0, 1], snap: [3, 0] }
  const KEYS = [ // hour from 18, sky top, sky low, ambient on the wall
    [18, [92, 74, 120], [255, 160, 118], [.74, .56, .56]], [19.3, [52, 34, 78], [206, 96, 92], [.40, .29, .37]], [21, [32, 18, 46], [112, 46, 66], [.22, .16, .24]],
    [25, [22, 12, 32], [78, 34, 54], [.155, .115, .185]], [27.6, [20, 12, 32], [70, 32, 54], [.145, .11, .185]], [29.4, [42, 38, 78], [196, 110, 112], [.34, .28, .37]], [30, [70, 84, 130], [244, 176, 150], [.55, .47, .52]]]
  const at = t => { let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++; const a = KEYS[i], b = KEYS[i + 1], f = sm((t - a[0]) / (b[0] - a[0])); return [1, 2, 3].map(n => a[n].map((v, j) => mix(v, b[n][j], f))) }
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`

  function paintWall() {
    A.width = B.width = L.width = bw; A.height = B.height = L.height = bh; const q = A.getContext('2d'), u = cw / 100, roof = fh * .95, top = roof
    seed = 11; wins = []
    // Roof: tank, pigeon loft, dishes and the iron left for a floor nobody has built yet.
    q.fillStyle = '#8c8380'; for (let i = 0; i <= COLS; i++) { const x = i * cw - 5 * u + (i === 0 ? 5 * u : i === COLS ? -5 * u : 0); q.fillRect(x, top - 26 * u, 10 * u, 26 * u); q.strokeStyle = '#7a4632'; q.lineWidth = Math.max(1, 1.1 * u); for (let n = 0; n < 4; n++) { q.beginPath(); q.moveTo(x + (1.5 + n * 2.3) * u, top - 26 * u); q.lineTo(x + (1.5 + n * 2.3 + (rnd() - .5) * 3) * u, top - (40 + rnd() * 12) * u); q.stroke() } }
    const lx = cw * 3.42, ly = top - 4 * u; q.fillStyle = '#7b5233'; for (const d of [0, 26, 52]) q.fillRect(lx + d * u, ly - 34 * u, 3 * u, 34 * u); q.fillStyle = '#b48354'; q.fillRect(lx - 4 * u, ly - 78 * u, 64 * u, 46 * u); q.fillStyle = '#6a4429'; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) q.fillRect(lx + (c * 10 - 1) * u, ly - (74 - r * 11) * u, 6 * u, 6.5 * u); q.fillStyle = '#93633c'; q.beginPath(); q.moveTo(lx - 10 * u, ly - 78 * u); q.lineTo(lx + 28 * u, ly - 92 * u); q.lineTo(lx + 66 * u, ly - 78 * u); q.fill()
    q.fillStyle = '#b9b4b1'; q.beginPath(); q.roundRect(cw * .40, top - 62 * u, 54 * u, 44 * u, 7 * u); q.fill(); q.fillStyle = '#8d8784'; for (const d of [.44, .84]) q.fillRect(cw * d, top - 19 * u, 4 * u, 19 * u); q.fillStyle = '#a49f9c'; for (const y of [50, 38, 28]) q.fillRect(cw * .40, top - y * u, 54 * u, 1.6 * u)
    for (const [x, s, d] of [[1.55, 17, 1], [2.02, 13, 1], [2.55, 19, -1], [4.62, 15, -1]]) { q.save(); q.translate(cw * x, top - s * 1.5 * u); q.fillStyle = '#7d7673'; q.fillRect(-1.2 * u, 0, 2.4 * u, s * 1.5 * u); q.rotate(-.5 * d); q.fillStyle = '#d5cfcb'; q.beginPath(); q.ellipse(0, 0, s * u * .55, s * u, 0, 0, 7); q.fill(); q.fillStyle = '#a9a29e'; q.beginPath(); q.ellipse(d * 2.5 * u, 0, s * u * .42, s * u * .86, 0, 0, 7); q.fill(); q.restore() }
    // Brick between a concrete frame.
    q.fillStyle = '#7d2f1d'; q.fillRect(0, top, bw, bh - top); const bk = Math.max(3, 4.1 * u), bl = bk * 2.7
    for (let y = top, r = 0; y < bh; y += bk, r++) for (let x = -(r % 2) * bl / 2; x < bw; x += bl) { const v = rnd(); q.fillStyle = `rgb(${196 + v * 38 | 0},${92 + v * 34 | 0},${60 + v * 22 | 0})`; q.fillRect(x, y, bl - Math.max(.6, .7 * u), bk - Math.max(.6, .7 * u)) }
    q.fillStyle = '#5a1d1240'; for (let n = 0; n < 26; n++) { const x = rnd() * bw, y = top + rnd() * (bh - top); q.fillRect(x, y, (4 + rnd() * 16) * u, (30 + rnd() * 90) * u) }
    for (let i = 0; i <= COLS; i++) { const x = Math.max(0, Math.min(bw - 9 * u, i * cw - 4.5 * u)); const c = q.createLinearGradient(x, 0, x + 9 * u, 0); c.addColorStop(0, '#d6d0cc'); c.addColorStop(1, '#a9a29e'); q.fillStyle = c; q.fillRect(x, top, 9 * u, bh) }
    for (let j = 0; j <= ROWS; j++) { const y = top + j * fh; q.fillStyle = '#cfc9c5'; q.fillRect(0, y - 5 * u, bw, 9 * u); q.fillStyle = '#3f140c66'; q.fillRect(0, y + 4 * u, bw, 5 * u) }
    const mine = Object.fromEntries(Object.entries(HOME).map(([id, [c, r]]) => [c + ',' + r, id]))
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const id = mine[i + ',' + j], balc = id ? ['stage', 'db', 'web', 'logs', 'files'].includes(id) : rnd() < .42, x = i * cw, y = top + j * fh, W = (balc ? 46 : 40) * u, H = balc ? fh * .70 : fh * .46, X = x + (cw - W) / 2 + (id || balc ? 0 : (rnd() - .5) * 12 * u), Y = y + (balc ? fh - H - 6 * u : fh * .25)
      q.fillStyle = '#b0a9a5'; q.fillRect(X - 4 * u, Y - 4 * u, W + 8 * u, H + 8 * u); q.fillStyle = '#e2dcd8'; q.fillRect(X - 5 * u, Y + H + 2 * u, W + 10 * u, 3.4 * u); q.fillStyle = '#20122a'; q.fillRect(X, Y, W, H)
      const shut = ['#5e7d63', '#7c6248', '#597a88', '#7d4f3a'][rnd() * 4 | 0]
      if (!balc) for (const s of [-1, 1]) { const sx = s < 0 ? X - 19 * u : X + W + 3 * u; q.fillStyle = shut; q.fillRect(sx, Y - 1 * u, 16 * u, H + 2 * u); q.fillStyle = '#0004'; for (let n = 0; n < 11; n++) q.fillRect(sx + 2 * u, Y + (n + .6) * H / 11.4, 12 * u, 1.5 * u) }
      if (rnd() < .5 && !balc) { const ax = X + W / 2 - 13 * u, ay = Y + H + 7 * u; q.fillStyle = '#d9d5d3'; q.fillRect(ax, ay, 27 * u, 15 * u); q.fillStyle = '#8f8a8d'; q.beginPath(); q.arc(ax + 9 * u, ay + 7.5 * u, 5.4 * u, 0, 7); q.fill(); q.fillStyle = '#5a1d1266'; q.fillRect(ax + 22 * u, ay + 15 * u, 2 * u, 20 * u) }
      const wash = balc && rnd() < .62 ? [0, 1, 2, 3, 4].map(n => [n, ['#e6dfd5', '#5b8a9a', '#d9b25c', '#b65d6a', '#8fa27b'][rnd() * 5 | 0], .5 + rnd() * .5]) : null
      wins.push({ i, j, id, balc, X, Y, W, H, x, y, wash, off: 19.4 + rnd() * 6.6, wake: rnd() < .22 ? 28.9 + rnd() * .5 : 99, tone: [[255, 250, 214], [232, 255, 218], [255, 222, 164], [206, 232, 255]][rnd() * 4 | 0], tv: rnd() < .16, who: rnd(), v: id ? 1 : 0 })
    }
  }
  // Balcony fronts sit in front of the light, so they are painted after the windows.
  function balcony(q, n, amb) {
    const u = cw / 100, x = n.x + 7 * u, W = cw - 14 * u, y = n.y + fh - 36 * u, f = c => rgb(c.map((v, i) => v * Math.min(1, amb[i] * 1.25 + n.v * .16)))
    if (n.wash) for (const [m, c, l] of n.wash) { const p = parseInt(c.slice(1), 16); q.fillStyle = f([p >> 16, p >> 8 & 255, p & 255]); q.fillRect(x + (6 + m * 15.4) * u, y - 1 * u, 12 * u, 24 * l * u + 12 * u) }
    q.fillStyle = f([120, 110, 116]); q.fillRect(x, y - 2.4 * u, W, 3 * u); if (!n.wash) for (let i = 0; i <= 17; i++) q.fillRect(x + i * (W - 1.5 * u) / 17, y, 1.5 * u, 30 * u)
    const s = q.createLinearGradient(0, y + 28 * u, 0, y + 38 * u); s.addColorStop(0, f([236, 230, 226])); s.addColorStop(1, f([176, 168, 164])); q.fillStyle = s; q.fillRect(x - 3 * u, y + 28 * u, W + 6 * u, 9 * u)
  }
  function room(q, n, glow, t) {
    const { X, Y, W, H, v } = n, u = cw / 100; if (v < .02) { q.fillStyle = '#0d0714'; q.globalAlpha = .35; q.fillRect(X, Y, W, H * .2); q.globalAlpha = 1; return }
    const tv = n.tv && !n.id, c = tv ? [120, 170, 235].map(p => p * (.7 + .3 * Math.sin(t * 9 + n.i) * Math.sin(t * 3.7))) : n.tone; q.globalAlpha = v
    const b = q.createLinearGradient(0, Y, 0, Y + H); b.addColorStop(0, rgb(c.map(p => Math.min(255, p * 1.04)))); b.addColorStop(1, rgb(c.map((p, i) => p * [.86, .80, .66][i]))); q.fillStyle = b; q.fillRect(X, Y, W, H)
    q.fillStyle = rgb([255, 255, 246]); if (!tv) { q.fillRect(X + W * .24, Y + H * .10, W * .52, Math.max(1, 1.8 * u)) }
    if (n.id) { q.save(); q.translate(X + W / 2, Y + H * (n.balc ? .42 : .56)); const s = W * .62 / 24; q.scale(s, s); q.translate(-12, -12); q.strokeStyle = '#1c1026'; q.lineWidth = 1.7; q.lineJoin = q.lineCap = 'round'; for (const p of n.paths) q.stroke(p); q.restore() }
    else if (n.who < .5 && !tv) { const px = X + W * (.3 + n.who * .9), s = H * (n.balc ? .15 : .19); q.fillStyle = '#3b2438'; q.beginPath(); q.arc(px, Y + H * (n.balc ? .42 : .52), s * .5, 0, 7); q.fill(); q.beginPath(); q.ellipse(px, Y + H + s * .1, s * 1.05, H * (n.balc ? .50 : .36), 0, 0, 7); q.save(); q.beginPath(); q.rect(X, Y, W, H); q.clip(); q.beginPath(); q.ellipse(px, Y + H + s * .1, s * 1.05, H * (n.balc ? .46 : .33), 0, 0, 7); q.fill(); q.restore() }
    else if (n.who > .7) { q.fillStyle = rgb(c.map((p, i) => p * [.74, .52, .50][i]), .8); q.fillRect(X, Y, W * .24, H); q.fillRect(X + W * .76, Y, W * .24, H) }
    q.fillStyle = '#5b3f3a'; q.fillRect(X + W / 2 - u * .8, Y, 1.6 * u, H); if (!n.balc) q.fillRect(X, Y + H * .30, W, 1.4 * u)
    q.globalAlpha = 1; const s = q.createLinearGradient(0, Y, 0, Y + 5 * u); s.addColorStop(0, '#1c102699'); s.addColorStop(1, '#1c102600'); q.fillStyle = s; q.fillRect(X, Y, W, 5 * u)
  }
  function skyline() {
    S.width = w; S.height = h; const q = S.getContext('2d'); seed = 23; q.fillStyle = '#000'; const u = h / 850
    for (let x = -20; x < w; ) { const b = (46 + rnd() * 76) * u, t = (phone ? .16 : .10) * h + rnd() * h * .15; q.fillRect(x, h - t, b + 1, t); if (rnd() < .5) q.fillRect(x + b * .3, h - t - 14 * u, 12 * u, 14 * u); x += b }
    const mx = w * (phone ? .12 : .335), my = h * (phone ? .70 : .62); q.fillRect(mx, my, 15 * u, h); q.fillRect(mx - 5 * u, my + 46 * u, 25 * u, 7 * u); q.fillRect(mx - 4 * u, my + 120 * u, 23 * u, 7 * u); q.fillRect(mx + 3 * u, my - 34 * u, 9 * u, 36 * u); q.beginPath(); q.ellipse(mx + 7.5 * u, my - 36 * u, 7 * u, 12 * u, 0, 0, 7); q.fill(); q.fillRect(mx + 6.7 * u, my - 66 * u, 1.6 * u, 22 * u)
  }
  return {
    get wins() { return wins },
    size() {
      phone = innerWidth <= 820; k = Math.min(2, devicePixelRatio || 1); w = canvas.width = Math.round(canvas.clientWidth * k); h = canvas.height = Math.round(canvas.clientHeight * k)
      COLS = 5; ROWS = phone ? 6 : 7; bw = Math.round(phone ? w * .94 : Math.min(w * .475, h * .86)); cw = bw / COLS; fh = phone ? Math.min(cw * .92, h * .325 / 6) : (h * .975) / (ROWS + .55); bh = Math.round((ROWS + .95) * fh); bx = Math.round(phone ? w * .03 : w * .95 - bw); by = Math.round(phone ? 62 * k : h - bh + fh * .92)
      paintWall(); for (const n of wins) if (n.id) n.paths = [...new DOMParser().parseFromString(Invelian.icon(n.id), 'image/svg+xml').querySelectorAll('svg>*')].map(e => { const p = new Path2D(), a = s => +e.getAttribute(s); if (e.tagName === 'path') return new Path2D(e.getAttribute('d')); if (e.tagName === 'rect') p.roundRect(a('x'), a('y'), a('width'), a('height'), a('rx')); else p.ellipse(a('cx'), a('cy'), a('r') || a('rx'), a('r') || a('ry'), 0, 0, 7); return p }); skyline()
    },
    // off is the set of item ids that have been switched off. Returns true while lights are still fading.
    draw(t, off, clock, dt, signs) {
      const [hi, lo, amb] = at(t); let busy = false
      for (const n of wins) { const want = n.id ? (off.has(n.id) ? 0 : 1) : (t < n.off || t > n.wake ? 1 : 0), d = want - n.v; if (Math.abs(d) > .01) { n.v += dt ? Math.sign(d) * Math.min(Math.abs(d), dt * 4) : d; busy = true } else n.v = want; if (n.tv && n.v > 0) busy = true }
      const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, rgb(hi)); s.addColorStop(.42, rgb(hi.map((v, i) => mix(v, lo[i], .30)))); s.addColorStop(1, rgb(lo)); g.fillStyle = s; g.fillRect(0, 0, w, h)
      const sk = S.getContext('2d'); sk.globalCompositeOperation = 'source-in'; sk.fillStyle = rgb(hi.map((v, i) => mix(v, lo[i], .16) * .72)); sk.fillRect(0, 0, w, h); sk.globalCompositeOperation = 'source-over'; g.drawImage(S, 0, 0)
      // Light on the wall.
      const l = L.getContext('2d'); l.globalCompositeOperation = 'source-over'; const a = l.createLinearGradient(0, 0, 0, bh); a.addColorStop(0, rgb(amb.map(v => v * 235))); a.addColorStop(.72, rgb(amb.map(v => v * 255))); a.addColorStop(1, rgb(amb.map((v, i) => v * 255 + [70, 34, 26][i]))); l.fillStyle = a; l.fillRect(0, 0, bw, bh); l.globalCompositeOperation = 'lighter'
      for (const n of wins) if (n.v > .02) { const X = n.X + n.W / 2, Y = n.Y + n.H * .55, r = cw * (n.balc ? .86 : .66), e = l.createRadialGradient(X, Y, 0, X, Y, r), p = (n.tv ? .32 : .62) * n.v; e.addColorStop(0, rgb(n.tone.map(v => v * p))); e.addColorStop(.45, rgb(n.tone.map(v => v * p * .42))); e.addColorStop(1, '#000'); l.fillStyle = e; l.fillRect(X - r, Y - r, r * 2, r * 2) }
      const b = B.getContext('2d'); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, bw, bh); b.drawImage(A, 0, 0); b.globalCompositeOperation = 'multiply'; b.drawImage(L, 0, 0); b.globalCompositeOperation = 'destination-in'; b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-over'
      for (const n of wins) room(b, n, amb, clock); for (const n of wins) if (n.balc) balcony(b, n, amb)
      g.drawImage(B, bx, by)
      g.save(); g.globalCompositeOperation = 'lighter'; for (const n of wins) if (n.v > .02 && !n.tv) { const X = bx + n.X + n.W / 2, Y = by + n.Y + n.H / 2, r = cw * .75, e = g.createRadialGradient(X, Y, 0, X, Y, r); e.addColorStop(0, rgb(n.tone, .17 * n.v)); e.addColorStop(1, rgb(n.tone, 0)); g.fillStyle = e; g.fillRect(X - r, Y - r, r * 2, r * 2) } g.restore()
      if (signs > .01) { // Small enamel signs name the windows that are yours.
        g.globalAlpha = signs; const fs = Math.max(11.5 * k, Math.min(15 * k, cw * .125)); g.font = `600 ${fs}px "Work Sans",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'
        for (const n of wins) if (n.id && (!phone || items[n.id].idle || n.id === 'stage')) { const idle = items[n.id].idle || n.id === 'stage', name = items[n.id].en.name, tw = g.measureText(name).width + fs * 1.1, X = Math.max(bx + tw / 2, Math.min(bx + bw - tw / 2, bx + n.X + n.W / 2)), Y = by + n.y + fh * (n.balc ? .125 : .135); g.fillStyle = idle ? '#eaffb0' : '#fff'; g.beginPath(); g.roundRect(X - tw / 2, Y - fs * .85, tw, fs * 1.7, 2 * k); g.fill(); g.fillStyle = '#1c1026'; g.fillText(name, X, Y + fs * .05) } g.globalAlpha = 1
      }
      return busy
    },
  }
}
