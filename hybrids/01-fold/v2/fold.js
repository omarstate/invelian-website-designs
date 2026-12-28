/* One sheet of paper with parallel creases. Each wing is four rigid strips. Fold every
   crease by 45 degrees and the eight strips close into a pointed column, the crystal. Flatten
   them and the same strips are a ray. Nothing stretches on the way. White outside, red inside. */
window.makeFold = function (canvas, { ground = [18, 54, 176], drop = 'rgba(8,26,104,.55)' } = {}) {
  const c = canvas.getContext('2d'), w = .27
  const lead = [.60, .47, .28, .03, -.30], trail = [-.70, -.45, -.37, -.33, -.30]
  let W = 0, H = 0
  const mix = (a, b, f) => a + (b - a) * f
  function model(open, t, amp) {
    const out = [], rad = Math.PI / 180, lift = mix(.326, 0, open)
    for (const side of [1, -1]) {
      let x = 0, z = lift, a = 0; const col = [[0, lift]], ang = []
      for (let k = 0; k < 4; k++) {
        const crease = mix(45, 8 + k * 2, open) + open * amp * 15 * Math.sin(t * 1.5 - k * .75)
        a += (k ? crease : crease / 2) * rad; ang.push(a); x += w * Math.cos(a); z -= w * Math.sin(a); col.push([x, z])
      }
      for (let k = 0; k < 4; k++) {
        const [x0, z0] = col[k], [x1, z1] = col[k + 1], A = [side * x0, lead[k], z0], B = [side * x1, lead[k + 1], z1], C = [side * x1, trail[k + 1], z1], D = [side * x0, trail[k], z0]
        const n = [side * Math.sin(ang[k]), 0, Math.cos(ang[k])]
        out.push({ p: k < 3 ? [A, B, C] : [A, B, D], n, s: .035 }); if (k < 3) out.push({ p: [A, C, D], n, s: -.035 })
      }
      // The two fins at the front fold down inside the crystal.
      const f = mix(-150, 14, open) * rad, y = .52, h = .30
      out.push({ p: [[side * .115, .550, lift - .02], [side * .195, .505, lift - .045], [side * .125, y + h * Math.cos(f), lift - .05 + h * Math.sin(f) * (open < .5 ? .4 : 1)]], n: [0, -Math.sin(f), Math.abs(Math.cos(f))], s: -.02, fin: 1 })
    }
    const g = mix(168, 6 + 7 * Math.sin(t * .9), open) * rad, L = .66, ty = -.66
    const tip = [0, ty - L * Math.cos(g), lift - .02 - Math.abs(L * Math.sin(g)) * .55]
    out.push({ p: [[-.022, ty, lift - .02], [0, ty + .02, lift], tip], n: [-.3, 0, .95], s: 0, fin: 1 }, { p: [[0, ty + .02, lift], [.022, ty, lift - .02], tip], n: [.3, 0, .95], s: 0, fin: 1 })
    return out
  }
  return {
    size(a, b) { const d = Math.min(devicePixelRatio || 1, 2); W = a; H = b; canvas.width = Math.round(a * d); canvas.height = Math.round(b * d); c.setTransform(d, 0, 0, d, 0, 0) },
    draw({ open = 1, t = 0, amp = 1, x = .5, y = .5, size = 200, spin = 0, pitch = mix(.10, -.98, open), roll = 0, shadow = .3 }) {
      const [cy, sy, cp, sp, cr, sr] = [Math.cos(spin), Math.sin(spin), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)]
      const turn = ([a, b, e]) => { const x1 = a * cy + e * sy, z1 = -a * sy + e * cy, y2 = b * cp - z1 * sp, z2 = b * sp + z1 * cp; return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2] }
      const put = ([a, b, e]) => { const k = 4.4 / (4.4 - e); return [W * x + a * k * size, H * y - b * k * size, e] }
      const faces = model(open, t, amp).filter(f => !(f.fin && open < .12)).map(f => ({ ...f, q: f.p.map(turn), m: turn(f.n) })), light = [mix(-.42, -.80, open), mix(.62, .30, open), mix(.66, .52, open)]
      c.clearRect(0, 0, W, H)
      if (shadow) { c.fillStyle = drop; c.beginPath(); for (const f of faces) { const p = f.q.map(put); let area = 0; p.forEach((v, i) => { const u = p[(i + 1) % 3]; area += v[0] * u[1] - u[0] * v[1] }); (area < 0 ? [...p].reverse() : p).forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a + size * shadow * .6, b + size * shadow)); c.closePath() } c.fill() }
      for (const f of faces.map(f => ({ ...f, z: f.q.reduce((s, p) => s + p[2], 0) / 3 })).sort((a, b) => a.z - b.z)) {
        const p = f.q.map(put), front = (4.4 - f.q[0][2]) * f.m[2] - f.q[0][0] * f.m[0] - f.q[0][1] * f.m[1] > 0, s = front ? 1 : -1
        let l = Math.max(0, s * (f.m[0] * light[0] + f.m[1] * light[1] + f.m[2] * light[2])); l = Math.min(1, Math.pow(l, mix(1.15, 1.2, open)) * 1.04 + mix(.10, .27, open) + f.s * mix(1, 1.7, open))
        const dark = front ? [ground[0] * .35 + 82, ground[1] * .35 + 92, ground[2] * .3 + 160] : [150, 34, 26], lit = front ? [255, 255, 255] : [255, 112, 80]
        c.fillStyle = c.strokeStyle = `rgb(${dark.map((d, i) => Math.round(mix(d, lit[i], l))).join()})`; c.lineWidth = .7; c.lineJoin = 'round'
        c.beginPath(); p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a, b)); c.closePath(); c.fill(); c.stroke()
      }
    },
  }
}
