{
  const I = Invelian, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
  $$('.rayglyph path').forEach(p => { p.setAttribute('d', RayShape.glyph()); if (!p.closest('.agent')) p.setAttribute('transform', 'rotate(38) translate(0 12) scale(.92)') })

  /* ---- Items on the sand, in the order the ray meets them (percent of the screen) ---- */
  const bed = $('#bed'), wide = [['api', 15, 45], ['os', 31, 68], ['disk', 47, 40], ['assets', 60, 70], ['ip', 71, 34], ['snap', 82, 62]]
  const tall = [['api', 14, 31], ['os', 55, 38], ['disk', 14, 47], ['assets', 55, 54], ['ip', 14, 63], ['snap', 55, 70]]
  const spots = () => innerWidth > 820 ? wide : tall
  bed.innerHTML = wide.map(([id]) => { const i = I.by[id]; return `<li data-i="${id}" class="${i.idle ? 'idle' : ''}"><span class="stone">${I.icon(id, 28)}</span><span class="t"><strong>${i.en.name}</strong><span class="c">${i.en.state}</span><span class="c">${I.money(i.cost)}</span></span></li>` }).join('')
  function tally(n) {
    const got = wide.slice(0, n).map(([id]) => I.by[id]), sum = a => a.reduce((s, i) => s + i.cost, 0)
    $$('#bed li').forEach((li, k) => li.classList.toggle('seen', k < n))
    $('#t-n').textContent = n + ' of 6'; $('#t-c').textContent = I.money(sum(got)); $('#t-w').textContent = I.money(sum(got.filter(i => i.idle)))
  }

  /* ---- The ray's route: a few places tied to the layout, blended by scroll ---- */
  const sea = makeSea($('#sea'), $('#ray')); let W, H, keys = [], pass
  const at = (y, x, yy, size, head, deep, lift = 1) => ({ y, x, yy, size, head, deep, lift })
  function measure() {
    W = document.documentElement.clientWidth; H = innerHeight
    sea && sea.resize(W, H)
    const top = s => $(s).getBoundingClientRect().top + scrollY, phone = W <= 820, m = Math.min(W, H * 1.6)
    spots().forEach(([id, x, y]) => { const li = bed.querySelector(`[data-i=${id}]`); li.style.left = x + '%'; li.style.top = y + '%' })
    const p0 = top('#pass'), p1 = p0 + $('#pass').offsetHeight - H, d = top('#demo'), a = top('#access'), end = document.documentElement.scrollHeight - H
    pass = { from: p0 + H * .1, to: p1 - H * .75 }
    const big = phone ? Math.min(W * .47, H * .25) : m * .262, small = phone ? Math.min(W * .19, 96) : m * .115
    keys = [at(0, phone ? .60 : .735, phone ? .57 : .67, big, phone ? .34 : -.36, 0),
      at(p0 - H * .25, phone ? .5 : .30, phone ? .1 : -.02, big * .7, -2.2, .02),
      at(pass.from, spots()[0][1] / 100, spots()[0][2] / 100, small, -1.4, .03, .9), at(pass.to, spots()[5][1] / 100, spots()[5][2] / 100, small, -1.2, .10, .9),
      at(p1 - H * .1, 1.25, .42, small * 1.2, -1.2, .16), at(d, 1.2, .1, small, -.4, .62),
      at(d + $('#demo').offsetHeight - H * .5, 1.3, .95, big * .7, .9, .66), at(a, phone ? .9 : .80, phone ? 1.1 : .86, big * .74, .75, .72), at(end, phone ? .66 : .74, .36, big * .78, .32, 1)]
  }
  const mix = (a, b, f) => a + (b - a) * f, soft = f => f * f * (3 - 2 * f)
  function route(y) {
    let i = 0; while (i < keys.length - 2 && y > keys[i + 1].y) i++
    const a = keys[i], b = keys[i + 1], f = soft(Math.max(0, Math.min(1, (y - a.y) / Math.max(1, b.y - a.y)))), o = {}
    for (const k in a) o[k] = mix(a[k], b[k], f)
    // Across the sand, swim from item to item.
    if (y >= pass.from && y <= pass.to) {
      const s = spots(), u = (y - pass.from) / (pass.to - pass.from) * 5, n = Math.min(4, Math.floor(u)), g = soft(u - n), P = s[n], Q = s[n + 1]
      o.x = mix(P[1], Q[1], g) / 100; o.yy = mix(P[2], Q[2], g) / 100
      const ang = k => { const c = s[Math.min(4, Math.max(0, k))], d = s[Math.min(4, Math.max(0, k)) + 1]; return -Math.PI / 2 - Math.atan2((d[2] - c[2]) * H, (d[1] - c[1]) * W) }
      let h0 = ang(n), h1 = ang(n + (u - n > .5 ? 1 : -1)); if (h1 - h0 > Math.PI) h1 -= 2 * Math.PI; if (h0 - h1 > Math.PI) h1 += 2 * Math.PI
      o.head = mix(h0, h1, Math.max(0, Math.abs(u - n - .5) - .15) / .7)
    }
    return o
  }
  let cur = null, t = 4, last = 0, read = -1
  function step(now) {
    const dt = Math.min(60, now - last) / 1000, y = scrollY, still = I.still(), go = route(y)
    last = now
    if (!still) t += dt
    if (!cur || still) cur = { ...go }; else { const f = 1 - Math.exp(-dt * 7); for (const k in go) { let d = go[k] - cur[k]; if (k === 'head') d = Math.atan2(Math.sin(d), Math.cos(d)); cur[k] += d * f } }
    const drift = still ? 0 : 1, n = y < pass.from - H * .1 ? 0 : Math.min(6, 1 + Math.floor((y - pass.from) / (pass.to - pass.from) * 5 + .12))
    const count = still ? 6 : Math.max(0, n); if (count !== read) tally(read = count)
    sea && sea.draw({ x: cur.x * W + drift * Math.sin(t * .31) * cur.size * .05, y: cur.yy * H + drift * Math.cos(t * .4) * cur.size * .04, size: cur.size, head: cur.head + drift * .05 * Math.sin(t * .37), beat: t * 1.55, amp: 1, t: t * .62, deep: cur.deep, lift: cur.lift })
  }
  let lastY = -1
  function loop(now) { requestAnimationFrame(loop); if (I.still()) { if (scrollY !== lastY) { lastY = scrollY; step(now) } return } if (now - last > 14) step(now) }
  I.motion(() => { lastY = -1 }); measure()
  const ro = new ResizeObserver(() => { measure(); lastY = -1 }); ro.observe(document.body); requestAnimationFrame(loop)

  /* ---- Demo: the same ray, small, swims to each item it reads ---- */
  const app = $('#app'), agent = app.querySelector('.agent'); let was = [8, 9]
  I.mount({ root: app, curved: true, onInspect(id) {
    const i = I.by[id], r = Math.atan2((i.y - was[1]) * 1.1, (i.x - was[0]) * 1.4) * 180 / Math.PI + 90
    if (i.x !== was[0] || i.y !== was[1]) agent.style.setProperty('--turn', r + 'deg'); was = [i.x, i.y]
  } })
  I.signIn()
}
