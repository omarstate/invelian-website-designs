/* A blue and white porcelain bowl that holds Invelian's own system. Eight layers sit inside it, in the order
   a deploy goes through them, and the bowl is the customer's Azure account.

   makeBowl(canvas, { blocks }) returns
     pose({ apart, side, shiftX, shiftY, far, wait, bad })   where to look, and what is still held up
     fill(n)      how many layers are in the bowl, 0 to 8. New layers fall in, removed ones lift out.
     parts(ids)   which cloud parts sit in the Build layer
     record(list) the text painted around the rim
     draw(dt, snap), size(), layerPoint(i), tilt(x) */
function makeBowl(canvas) {
  const T = window.THREE; if (!T) return null
  let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }) } catch { return null }
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 120)
  const WHITE = '#ffffff', ICE = '#dce8ff', SKY = '#8db6ff', BLUE = '#1537c4', DEEP = '#07155f'
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, R = (a, b) => a + rnd() * (b - a)

  /* A white room with one big window, so the glaze has something to catch. */
  { const e = new T.Scene(), add = (c, k, s, p) => { const m = new T.Mesh(new T.BoxGeometry(...s), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: 2 })); m.position.set(...p); e.add(m) }
    add('#aebfe6', .8, [40, 40, 40], [0, 0, 0]); add('#ffffff', 5, [9, .2, 6], [-4, 13, 3]); add('#ffffff', 3.4, [.2, 9, 7], [-14, 6, 3]); add('#ffffff', 1.6, [7, 8, .2], [10, 6, 15]); add('#3f66e8', .9, [40, .2, 40], [0, -9, 0])
    const p = new T.PMREMGenerator(gl); scene.environment = p.fromScene(e, .03).texture }
  const sun = new T.DirectionalLight('#ffffff', 1.35); sun.position.set(-7, 17, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 17, bottom: -8, far: 54 }); scene.add(sun)
  const all = new T.Group(); scene.add(all)
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: '#06124f', opacity: .34 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; all.add(floor); scene.add(new T.HemisphereLight('#ffffff', '#b9ccff', .95)); { const f = new T.DirectionalLight('#ffffff', .75); f.position.set(5, 3, 14); scene.add(f) }
  const table = new T.Group(); all.add(table)
  const glaze = (o = {}) => new T.MeshPhysicalMaterial({ color: WHITE, roughness: .24, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .42, ...o })
  const shade = m => (m.castShadow = m.receiveShadow = true, m)

  /* ---- The bowl, painted by hand ---- */
  const PW = 4096, PH = 720, paint = document.createElement('canvas'); paint.width = PW; paint.height = PH
  const px = paint.getContext('2d'), skin = new T.CanvasTexture(paint); skin.colorSpace = T.SRGBColorSpace; skin.anisotropy = gl.capabilities.getMaxAnisotropy(); skin.wrapS = T.RepeatWrapping
  /* One small painted sign for each layer, drawn in a 24 by 24 box. */
  const SIGN = ['M4 5h16v11H10l-5 4v-4H4z', 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14', 'M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7zM7.500 11v5.500H13', 'M12 3a9 9 0 100 18 9 9 0 000-18zM15 9c-1-1.500-5.500-1.500-5.500.700 0 2.800 5.500 1.500 5.500 4.300 0 2.200-5 2.200-6.200.300M12 6v12', 'M4 12.500l5.500 5.500L20 6.500', 'M7 20v-6l-2.500-3.500 1.500-1L8 11V5.500h1.600V10h1V4h1.600v6h1V4.800h1.600V10.500h1V7h1.600v8L15.500 20z', 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9', 'M2 12h5l2.500-7 5 14 2.500-7h5']
  let story = '', lit = 8
  function brush() {
    seed = 77; px.fillStyle = '#fdfeff'; px.fillRect(0, 0, PW, PH); px.lineCap = px.lineJoin = 'round'
    const line = (y, w, a = 1) => { for (let k = 0; k < 3; k++) { px.beginPath(); px.globalAlpha = a * (k ? .3 : .92); px.strokeStyle = k ? DEEP : BLUE; px.lineWidth = k ? w * .4 : w; for (let x = 0; x <= PW; x += 32) px[x ? 'lineTo' : 'moveTo'](x, y + Math.sin(x * Math.PI * 2 / PW * (5 + k * 3)) * 1.6 + (k - 1) * w * .22 * (k ? 1 : 0)); px.stroke() } px.globalAlpha = 1 }
    px.fillStyle = BLUE; px.fillRect(0, 0, PW, 34); line(36, 8); line(56, 5); line(168, 5); line(184, 12)
    /* the record */
    px.fillStyle = DEEP; px.font = '700 60px Karla,Arial,sans-serif'; px.textBaseline = 'middle'
    { const s = story || 'Your own Azure account', gap = 130, w = px.measureText(s).width + gap; if (w >= PW) { const k = PW / w; px.save(); px.scale(k, 1); px.fillText(s, gap / 2 / k, 114); px.restore() } else { const n = Math.floor(PW / w); for (let i = 0; i < n; i++) { const x = i * PW / n; px.fillText(s, x + (PW / n - w + gap) / 2, 114); px.fillStyle = BLUE; px.beginPath(); px.arc(x, 114, 13, 0, 7); px.fill(); px.fillStyle = DEEP } } }
    /* eight round signs, filled in once their layer is in the bowl */
    for (let i = 0; i < 16; i++) { const x = (i + .5) * PW / 16, y = 350, k = i % 8, on = k < lit
      px.beginPath(); px.arc(x, y, 92, 0, 7); px.fillStyle = on ? BLUE : '#fdfeff'; px.fill(); px.lineWidth = 7; px.strokeStyle = BLUE; px.stroke(); px.beginPath(); px.arc(x, y, 106, 0, 7); px.lineWidth = 4; px.stroke()
      px.save(); px.translate(x - 60, y - 60); px.scale(5, 5); px.lineWidth = 1.7; px.strokeStyle = on ? '#fff' : BLUE; px.stroke(new Path2D(SIGN[k])); px.restore()
      const m = i * PW / 16; px.lineWidth = 6; px.strokeStyle = BLUE; for (const s of [-1, 1]) { px.beginPath(); px.moveTo(m, y + s * 118); px.bezierCurveTo(m - 40, y + s * 70, m - 8, y + s * 34, m, y); px.bezierCurveTo(m + 8, y + s * 34, m + 40, y + s * 70, m, y + s * 118); px.stroke(); px.globalAlpha = .28; px.fillStyle = BLUE; px.fill(); px.globalAlpha = 1 } }
    line(508, 5); line(524, 12)
    for (let i = 0; i < 48; i++) { const x = i * PW / 48, w = PW / 48; px.beginPath(); px.moveTo(x + 5, 700); px.lineTo(x + 5, 590); px.quadraticCurveTo(x + w / 2, 512, x + w - 5, 590); px.lineTo(x + w - 5, 700); px.lineWidth = 5; px.strokeStyle = BLUE; px.stroke(); px.beginPath(); px.moveTo(x + 24, 700); px.lineTo(x + 24, 612); px.quadraticCurveTo(x + w / 2, 570, x + w - 24, 612); px.lineTo(x + w - 24, 700); px.globalAlpha = .82; px.fillStyle = BLUE; px.fill(); px.globalAlpha = 1 }
    px.fillStyle = BLUE; px.fillRect(0, 696, PW, 24); skin.needsUpdate = true
  }
  const V2 = a => a.map(p => new T.Vector2(...p)), curve = a => new T.SplineCurve(V2(a)).getSpacedPoints(70)
  const lathe = (pts, m) => shade(new T.Mesh(new T.LatheGeometry(pts, 128), m))
  const layers = [], o = new T.Object3D(), c = new T.Color()
  const group = y => { const g = new T.Group(); g.userData = { y, set: [], t: 1, on: true }; table.add(g); layers.push(g); return g }
  { const g = group(0)
    g.add(lathe(curve([[1.62, .1], [1.95, .3], [2.45, .72], [2.85, 1.3], [3.1, 1.9], [3.3, 2.5]]), glaze({ map: skin })))
    g.add(lathe(V2([[3.3, 2.5], [3.33, 2.56], [3.29, 2.61], [3.2, 2.6]]), glaze({ color: BLUE, side: 2 })))
    g.add(lathe(curve([[3.2, 2.6], [2.98, 1.92], [2.72, 1.32], [2.3, .78], [1.7, .42], [0, .32]]), glaze({ side: 2 })))
    g.add(lathe(V2([[1.62, .1], [1.62, 0], [1.42, 0], [1.38, .14], [0, .14]]), glaze({ side: 2 }))) }

  /* ---- Things that fall into it ---- */
  const lay = (geo, mat, list, g) => { const m = shade(new T.InstancedMesh(geo, mat, list.length)); m.frustumCulled = false; m.userData.list = list; list.forEach((p, i) => { p.d = rnd() * .55; if (p.c) m.setColorAt(i, c.set(p.c)); place(m, p, i, 1) }); g.userData.set.push(m); g.add(m); return m }
  function place(m, p, i, k) { o.position.set(p.x, p.y + (1 - k) * (1 - k) * 7, p.z); o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0, 'YXZ'); o.scale.setScalar(k <= 0 ? .0001 : p.s || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }
  const heap = (n, r, th, dome, tilt, cols, s = 1) => Array.from({ length: n }, () => { const q = Math.sqrt(rnd()), a = rnd() * 6.283; return { x: Math.cos(a) * q * r, z: Math.sin(a) * q * r, y: dome * (1 - q * q) + R(-.5, .5) * th, rx: R(-1, 1) * tilt, ry: rnd() * 6.283, rz: R(-1, 1) * tilt, s: s * R(.92, 1.08), c: cols[Math.floor(rnd() * cols.length)] } })
  const solid = (shape, depth, bevel = .025) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 18 }); g.center(); return g }
  const rrect = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s }
  const pic = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'), t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const again = () => { f(x, w, h); t.needsUpdate = true }; again(); t.again = again; return t }

  /* 1 Request: three sizes of model, mostly the small one. */
  { const g = group(.62), ball = new T.SphereGeometry(1, 22, 16)
    lay(ball, glaze(), heap(420, 2.02, .34, .1, 0, [SKY, SKY, ICE], .115), g); lay(ball, glaze(), heap(46, 1.95, .2, .16, 0, [BLUE], .23), g); lay(ball, glaze(), heap(7, 1.5, .1, .16, 0, [DEEP], .38), g) }
  /* 2 Code: small files. */
  { const g = group(1.06), t = pic(128, 160, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = BLUE;[[16, 22, 60], [30, 44, 74], [30, 66, 50], [44, 88, 62], [30, 110, 70], [16, 132, 44]].forEach(([a, b, l]) => x.fillRect(a, b, l, 9)) })
    const box = new T.BoxGeometry(.46, .035, .58), side = glaze({ color: ICE }), face = glaze({ map: t, roughness: .5, clearcoat: .3 }); lay(box, [side, side, face, face, side, side], heap(230, 2.32, .34, .14, .42, [WHITE, WHITE, ICE]), g) }
  /* 3 Plan: six tested shapes, used again and again. */
  { const g = group(1.5), half = new T.Shape(); half.moveTo(-.24, -.12); half.lineTo(.24, -.12); half.absarc(0, -.12, .24, 0, Math.PI); const ell = new T.Shape(); ell.moveTo(-.2, -.2); ell.lineTo(.2, -.2); ell.lineTo(.2, 0); ell.lineTo(0, 0); ell.lineTo(0, .2); ell.lineTo(-.2, .2); const tri = new T.Shape(); tri.moveTo(-.24, -.18); tri.lineTo(.24, -.18); tri.lineTo(0, .24)
    ;[solid(rrect(.36, .36, .05), .28), new T.CylinderGeometry(.21, .21, .34, 28), new T.CylinderGeometry(.24, .24, .28, 6), solid(half, .26), solid(ell, .24), solid(tri, .26)].forEach(q => lay(q, glaze(), heap(30, 2.46, .3, .14, .7, [BLUE, DEEP, BLUE]), g)) }
  /* 4 Price: coins. */
  { const g = group(1.94), coin = new T.LatheGeometry(V2([[0, .03], [.2, .03], [.215, .055], [.265, .055], [.28, .035], [.28, -.035], [.265, -.055], [.215, -.055], [.2, -.03], [0, -.03]]), 36); lay(coin, glaze({ side: 2 }), heap(210, 2.62, .24, .14, .4, [WHITE, ICE, SKY, WHITE]), g) }
  /* 5 Checks: fourteen rules, fourteen ticks. The last one fails first. */
  let failed; { const g = group(2.36), s = new T.Shape();[[-.4, .02], [-.26, .16], [-.1, 0], [.28, .4], [.42, .26], [-.1, -.28]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); const q = solid(s, .1, .03); q.rotateX(-Math.PI / 2)
    const L = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283; return { x: Math.cos(a) * 2.2, z: Math.sin(a) * 2.2, y: 0, ry: -a + 1.57, rx: .42, rz: 0, s: 1.05, c: i % 2 ? WHITE : BLUE } }); failed = L[2]; lay(q, glaze(), L, g) }
  /* 6 Approval: one piece, and only you can put it in. */
  { const g = group(2.62), top = pic(1024, 1024, x => { x.fillStyle = BLUE; x.fillRect(0, 0, 1024, 1024); x.strokeStyle = '#fff'; x.lineWidth = 16; x.beginPath(); x.arc(512, 512, 440, 0, 7); x.stroke(); x.lineWidth = 6; x.beginPath(); x.arc(512, 512, 410, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.save(); x.translate(512 - 300, 512 - 300); x.scale(25, 25); x.fill(new Path2D(SIGN[5])); x.restore() })
    const m = shade(new T.Mesh(new T.CylinderGeometry(1.78, 1.86, .24, 96), [glaze({ color: BLUE }), glaze({ map: top }), glaze({ color: DEEP })])); m.userData.list = [{ x: 0, y: 0, z: 0, d: 0, solo: true }]; g.userData.set.push(m); g.add(m) }
  /* 7 Build: one crate for each part of the app. */
  let crates = []; { const g = group(3.08), I = window.Invelian, geo = solid(rrect(.62, .62, .09), .5, .04), ring = [[0, 0], ...Array.from({ length: 7 }, (_, i) => [Math.cos(i / 7 * 6.283) * 1.2, Math.sin(i / 7 * 6.283) * 1.2])]
    const img = {}; I.ITEMS.forEach(p => { const i = new Image(); i.onload = () => { img[p.id] = i; crates.forEach(k => k.id === p.id && k.t.again()) }; i.src = 'data:image/svg+xml,' + encodeURIComponent(I.icon(p.id, 256).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor', DEEP)) })
    crates = ring.map(([x, z], i) => { const k = { id: '' }; k.t = pic(256, 256, x => { x.clearRect(0, 0, 256, 256); if (img[k.id]) x.drawImage(img[k.id], 34, 34, 188, 188) }); const m = shade(new T.Mesh(geo, [glaze(), glaze({ color: BLUE })])), s = .44, f = (rx, ry, x, y, z) => { const q = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: k.t, transparent: true })); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); m.add(q) }
      f(0, 0, 0, 0, .296); f(0, Math.PI, 0, 0, -.296); m.userData.list = [{ x, z, y: i ? 0 : .2, ry: i ? Math.PI / 2 - Math.atan2(z, x) : .5, d: i * .07, solo: true }]; k.m = m; g.userData.set.push(m); g.add(m); return k }) }
  /* 8 Watch: rings, like a pulse going out. */
  { const g = group(3.62); lay(new T.TorusGeometry(.3, .045, 12, 36).rotateX(Math.PI / 2), glaze(), heap(34, 1.05, .16, .34, .55, [WHITE, BLUE, SKY, WHITE], 1), g); lay(new T.TorusGeometry(.17, .036, 10, 28).rotateX(Math.PI / 2), glaze(), heap(20, .9, .14, .42, .7, [BLUE, WHITE], 1), g) }

  /* ---- Movement ---- */
  const N = layers.length, want = { apart: 0, side: 0, shiftX: 0, shiftY: 0, far: 17, wait: 0, bad: 0 }, cur = { ...want }; let W = 1, H = 1, spin = .5, t = 0, lean = 0, leanTo = 0, level = N - 1
  const GAP = 1.42, v = new T.Vector3()
  function size() { W = canvas.clientWidth; H = canvas.clientHeight; if (!W) return; gl.setSize(W, H, false); cam.aspect = W / H }
  function fall(g, k) { g.userData.set.forEach(m => m.userData.list.forEach((p, i) => { const q = Math.max(0, Math.min(1, (k - p.d) / .45)); if (p.solo) { const u = 1 - q; m.position.set(p.x, p.y + u * u * 7, p.z); m.rotation.y = p.ry || 0; m.scale.setScalar(q ? 1 : .0001) } else place(m, p, i, q); if (m.instanceMatrix) m.instanceMatrix.needsUpdate = true })) }
  function draw(dt, snap) {
    t += dt; const f = snap ? 1 : 1 - Math.exp(-dt * 6), old = cur.bad; for (const k in want) cur[k] += (want[k] - cur[k]) * f; lean += (leanTo - lean) * f
    if (dt) spin += dt * .16; table.rotation.y = spin + lean * .5
    const a = cur.apart
    layers.forEach((g, i) => { const u = g.userData, on = i <= level
      if (i) { const to = on ? 1 : 0, was = u.t; u.t = snap ? to : on ? Math.min(1, u.t + dt * .9) : Math.max(0, u.t - dt * 2.4); if (u.t !== was || u.fresh) { fall(g, u.t); u.fresh = false } g.visible = u.t > .001 }
      g.position.y = u.y * (1 - a) + a * (i * GAP + (i ? 1.3 : 0)) + Math.sin(t * 1.1 + i) * .05 * a
      if (i === 6) g.position.y += cur.wait * (1.5 + Math.sin(t * 1.6) * .1) })
    if (Math.abs(old - cur.bad) > .0005) { const m = layers[5].userData.set[0]; failed.y = cur.bad * .85; failed.rx = .42 + cur.bad * .7; fall(layers[5], layers[5].userData.t); m.setColorAt(2, c.set(failed.c).lerp(new T.Color(SKY), cur.bad)); m.instanceColor.needsUpdate = true }
    const el = .54 - cur.side * .36, d = cur.far, y = 1.55 + a * 4.7; cam.position.set(0, y + Math.sin(el) * d, Math.cos(el) * d); cam.lookAt(0, y, 0); cam.setViewOffset(W, H, -cur.shiftX * W, -cur.shiftY * H, W, H); cam.updateProjectionMatrix()
    gl.render(scene, cam)
  }
  const layerPoint = i => { v.set(i ? 2.5 : 3, layers[i].position.y + (i ? 0 : 1.3), 0).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H] }
  const parts = ids => { crates.forEach((k, i) => { k.id = ids[i] || ''; k.m.visible = !!ids[i]; if (k.id) k.t.again() }) }
  layers.forEach((g, i) => i && fall(g, 1)); brush(); document.fonts && document.fonts.ready.then(brush)
  return { size, draw, layerPoint, parts, cur, pose: p => Object.assign(want, p), tilt: x => { leanTo = x }, record: s => { if (s !== story) { story = s; brush() } }, fill: n => { if (n === level) return; level = n; lit = n; brush() } }
}
