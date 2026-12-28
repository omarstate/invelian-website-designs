/* A small lathe. turn() takes the outline of a piece and returns a lit picture of the turned wood.
   Lattice() lays pieces on a grid, and can fly them in one by one. */
const Lathe = (() => {
  const noise = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
  const soft = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (noise(i, j) * (1 - s) + noise(i + 1, j) * s) * (1 - t) + (noise(i, j + 1) * (1 - s) + noise(i + 1, j + 1) * s) * t }
  const WOOD = { back: { a: [58, 30, 15], b: [104, 58, 28], rim: [255, 196, 128], key: .52, edge: 1.05 }, front: { a: [112, 62, 29], b: [190, 120, 62], rim: [255, 226, 180], key: 1.12, edge: .3 }, maple: { a: [150, 92, 44], b: [226, 164, 98], rim: [255, 230, 184], key: 1.05, edge: .5 } }
  const cache = new Map()
  // outline(s) gives the radius at s, from -1 to 1 along the axis. len and rad are in pixels.
  function turn(name, outline, len, rad, angle, wood = 'back') {
    const key = [name, len.toFixed(1), rad.toFixed(1), angle.toFixed(3), wood].join(); if (cache.has(key)) return cache.get(key)
    const c = document.createElement('canvas'), ca = Math.cos(angle), sa = Math.sin(angle), w = Math.ceil(Math.abs(len * ca) + Math.abs(2 * rad * sa)) + 4, h = Math.ceil(Math.abs(len * sa) + Math.abs(2 * rad * ca)) + 4, W = WOOD[wood]
    c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, e = 1 / len
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + .5 - w / 2, py = y + .5 - h / 2, s = (px * ca + py * sa) / (len / 2), q = -px * sa + py * ca, r = Math.abs(s) <= 1 ? outline(s) * rad : 0; if (r < .3) continue
      const cover = Math.min(1, Math.max(0, r - Math.abs(q) + .5)) * Math.min(1, (1 - Math.abs(s)) * len / 2 + .5); if (cover <= 0) continue
      const u = Math.max(-1, Math.min(1, q / r)), z = Math.sqrt(1 - u * u), dr = (outline(Math.min(1, s + e)) - outline(Math.max(-1, s - e))) * rad / (2 * e * len / 2), m = Math.hypot(dr, 1), na = -dr / m, np = u / m, nz = z / m
      const nx = na * ca - np * sa, ny = na * sa + np * ca, light = Math.max(0, nx * -.50 + ny * -.58 + nz * .64), rim = Math.pow(1 - nz, 2.2) * Math.max(0, .35 - nx * .30 - ny * .65), spec = Math.pow(Math.max(0, nx * -.32 + ny * -.40 + nz * .86), 26)
      const grain = soft(s * len / 34 + 7, q / 2.1 + z * 3) * .6 + soft(s * len / 9, q / 1.1) * .4, k = (y * w + x) * 4
      for (let n = 0; n < 3; n++) d[k + n] = Math.min(255, (W.a[n] + (W.b[n] - W.a[n]) * grain) * (.34 + light * W.key) + W.rim[n] * (rim * W.edge * .62 + spec * W.key * .30))
      d[k + 3] = cover * 255
    }
    g.putImageData(im, 0, 0); cache.set(key, c); return c
  }
  const bump = (s, at, w, h) => { const t = (s - at) / w; return Math.abs(t) < 1 ? h * Math.sqrt(1 - t * t) : 0 }
  const SHAPES = {
    ball: s => Math.max(Math.sqrt(Math.max(0, 1 - s * s)) * (Math.abs(Math.abs(s) - .30) < .045 ? .955 : 1), 0),
    link: s => Math.max(.26, bump(s, 0, .46, .74) * (Math.abs(s) < .05 ? .93 : 1), bump(s, .62, .085, .58), bump(s, -.62, .085, .58), bump(s, .80, .06, .42), bump(s, -.80, .06, .42)),
    stick: s => .5 + .5 * (1 - Math.abs(s)) ** .8,
    // Six pieces with six outlines, one for each block.
    web: s => Math.max(.16, bump(s, -.62, .30, .92), bump(s, -.16, .09, .56), bump(s, .02, .09, .62), bump(s, .20, .09, .56), bump(s, .62, .30, .92)),
    worker: s => Math.max(.15, bump(s, 0, .60, .52 + .16 * Math.cos(s * 9)), bump(s, .74, .10, .74), bump(s, -.74, .10, .74), bump(s, .92, .07, .44), bump(s, -.92, .07, .44)),
    db: s => Math.max(.2, bump(s, .10, .72, 1) * (Math.abs((s + 2.05) % .3 - .15) < .018 ? .94 : 1), bump(s, -.78, .10, .62), bump(s, -.93, .06, .4), bump(s, .92, .08, .5)),
    cache: s => Math.max(.12, (Math.abs(s) < .9 ? .16 + .62 * Math.abs(s) ** 1.5 : .3), bump(s, 0, .11, .62), bump(s, .2, .05, .34), bump(s, -.2, .05, .34)),
    files: s => Math.max(.18, ...[-.75, -.45, -.15, .15, .45, .75].map(a => bump(s, a, .135, .70)), bump(s, .95, .05, .4), bump(s, -.95, .05, .4)),
    queue: s => Math.max(.14, ...[-.84, -.63, -.38, -.08, .27, .68].map((a, i) => bump(s, a, .10 + i * .022, .34 + i * .105))),
  }
  function Lattice({ cols, rows, pitch, wood = 'back', skip, light, stars = true }) {
    const parts = [], R = pitch * .205, r = pitch * .105, H = Math.PI / 2
    const put = (x, y, sprite, i, j) => parts.push({ x, y, sprite, i, j })
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const x = i * pitch, y = j * pitch, w = (a, b, c, d) => light && light(a, b, c, d) ? 'maple' : wood
      if (stars && i < cols && j < rows && (i + j) % 2 === 0 && !(skip && skip(i + .5, j + .5))) { const cx = x + pitch / 2, cy = y + pitch / 2; for (const a of [Math.PI / 4, -Math.PI / 4]) put(cx, cy, turn('stick', SHAPES.stick, pitch * 1.08, pitch * .036, a, wood), i, j); put(cx, cy, turn('ball', SHAPES.ball, r * 2.5, r * 1.25, H, wood), i, j) }
      if (i < cols && !(skip && skip(i + .5, j))) put(x + pitch / 2, y, turn('link', SHAPES.link, pitch - R * 1.5, r, 0, w(i, j, i + 1, j)), i, j)
      if (j < rows && !(skip && skip(i, j + .5))) put(x, y + pitch / 2, turn('link', SHAPES.link, pitch - R * 1.5, r, H, w(i, j, i, j + 1)), i, j)
      if (!(skip && skip(i, j))) put(x, y, turn('ball', SHAPES.ball, R * 2, R, H, w(i, j, i, j)), i, j)
    }
    parts.forEach((p, n) => { p.late = noise(n, 3) * .35 + (p.j / (rows + 1)) * .3 + Math.abs(p.i / (cols + 1) - .5) * .5; p.fx = (noise(n, 5) - .5) * 5; p.fy = -1.5 - noise(n, 7) * 3; p.turn = (noise(n, 9) - .5) * 3 })
    const span = 1.15
    return { w: cols * pitch, h: rows * pitch, parts,
      // f runs from 0, nothing in place, to 1, all locked.
      draw(g, ox, oy, f = 1) {
        for (const p of parts) {
          const s = p.sprite; if (f >= 1) { g.drawImage(s, ox + p.x - s.width / 2, oy + p.y - s.height / 2); continue }
          const t = Math.max(0, Math.min(1, (f * (span + .45) - p.late) / .45)); if (t <= 0) continue; const e = (1 - t) ** 3
          g.save(); g.globalAlpha = Math.min(1, t * 3); g.translate(ox + p.x + p.fx * pitch * e, oy + p.y + p.fy * pitch * e); g.rotate(p.turn * e); g.scale(1 + e, 1 + e); g.drawImage(s, -s.width / 2, -s.height / 2); g.restore()
        }
      } }
  }
  // A plain moulded frame around a rectangle.
  function frame(g, x, y, w, h, t, wood = 'back') {
    const c = wood === 'back' ? ['#2a1509', '#6e3f1f', '#3b2011', '#1d0f06'] : ['#7a4722', '#d19a61', '#a5693a', '#5d3416']
    for (const [i, a, b] of [[0, 0, .34], [1, .34, .46], [2, .46, .88], [3, .88, 1]]) { const p = a * t, q = b * t; g.fillStyle = c[i]; g.beginPath(); g.rect(x - t + p, y - t + p, w + 2 * (t - p), h + 2 * (t - p)); g.rect(x - t + q, y - t + q, w + 2 * (t - q), h + 2 * (t - q)); g.fill('evenodd') }
  }
  return { turn, SHAPES, Lattice, frame, clear: () => cache.clear() }
})()
