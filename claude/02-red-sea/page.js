{
  const I = Invelian, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
  $$('.rayglyph path').forEach(p => { p.setAttribute('d', RayShape.glyph()); if (!p.closest('.agent')) p.setAttribute('transform', 'rotate(38) translate(0 12) scale(.92)') })

  /* ---- Items on the sand, in the order the ray meets them (percent of the screen) ---- */
  const bed = $('#bed'), wide = [['web', 10, 42], ['api', 32, 37], ['db', 54, 40], ['files', 77, 36], ['queue', 80, 57], ['worker', 58, 60], ['reg', 36, 57], ['logs', 13, 61], ['cache', 24, 78], ['stage', 48, 75], ['backup', 71, 77]]
  const tall = [['web', 12, 25], ['api', 58, 25], ['db', 58, 35], ['files', 12, 35], ['queue', 12, 45], ['worker', 58, 45], ['reg', 58, 55], ['logs', 12, 55], ['cache', 12, 65], ['stage', 58, 65], ['backup', 58, 75]]
  const N = wide.length
  const spots = () => innerWidth > 820 ? wide : tall
  bed.innerHTML = wide.map(([id]) => { const i = I.by[id]; return `<li data-i="${id}" class="${i.extra ? 'extra' : ''}"><span class="stone">${I.icon(id, 28)}</span><span class="t"><strong>${i.en.name}</strong><span class="c">${i.en.type}</span><span class="c">${I.money(i.cost)}</span></span></li>` }).join('')
  function tally(n) {
    const got = wide.slice(0, n).map(([id]) => I.by[id]), sum = a => a.reduce((s, i) => s + i.cost, 0)
    $$('#bed li').forEach((li, k) => li.classList.toggle('seen', k < n))
    $('#t-n').textContent = n + ' of ' + N; $('#t-c').textContent = I.money(sum(got)); $('#t-w').textContent = I.money(sum(got.filter(i => i.extra)))
  }

  /* ---- The ray's route: a few places tied to the layout, blended by scroll ---- */
  const sea = makeSea($('#sea'), $('#ray')); let W, H, keys = [], pass
  const at = (y, x, yy, size, head, deep, lift = 1) => ({ y, x, yy, size, head, deep, lift })
  function measure() {
    W = document.documentElement.clientWidth; H = innerHeight
    sea && sea.resize(W, H)
    const top = s => $(s).getBoundingClientRect().top + scrollY, phone = W <= 820, m = Math.min(W, H * 1.6)
    spots().forEach(([id, x, y]) => { const li = bed.querySelector(`[data-i=${id}]`); li.style.left = x + '%'; li.style.top = y + '%' })
    const p0 = top('#pass'), p1 = p0 + $('#pass').offsetHeight - H, d = top('#demo'), a = top('#access'), g = top('#deep'), line = top('.line'), s = top('#status'), end = document.documentElement.scrollHeight - H
    pass = { from: p0 + H * .1, to: p1 - H * .75 }
    const big = phone ? Math.min(W * .47, H * .25) : m * .262, small = phone ? Math.min(W * .17, 84) : m * .092
    keys = [at(0, phone ? .60 : .735, phone ? .49 : .67, big, phone ? .34 : -.36, 0),
      at(p0 - H * .25, phone ? .5 : .30, phone ? .1 : -.02, big * .7, -2.2, .02),
      at(pass.from, spots()[0][1] / 100, spots()[0][2] / 100, small, -1.4, .03, .9), at(pass.to, spots()[N - 1][1] / 100, spots()[N - 1][2] / 100, small, -1.2, .10, .9),
      at(p1 + H * .2, 1.25, .5, small * 1.2, -1.2, .14), at(top('#agents') + $('#agents').offsetHeight - H * .8, 1.3, .3, small, 1.2, .2), at(g, phone ? .55 : .76, phone ? .47 : .44, phone ? big * .72 : big * .86, phone ? 3.5 : 2.85, .4), at(line - H * .72, phone ? .74 : .76, phone ? .30 : .36, phone ? big * .62 : big * .8, 3.05, .5),
      at(line - H * .4, phone ? .7 : .74, .1, big * .7, 1.5, .56), at(line + H * .1, 1.3, -.2, small, .9, .62), at(d, 1.2, .1, small, -.4, .62),
      at(d + $('#demo').offsetHeight - H * .5, 1.3, .95, big * .7, .9, .66), at(a, 1.3, .7, big * .7, .9, .72), at(s - H * .2, phone ? 1.2 : .82, .1, big * .5, .75, .8), at(s + H * .5, 1.2, .5, big * .6, .75, .86), at(end, phone ? .66 : .74, .36, big * .78, .32, 1)]
  }
  const mix = (a, b, f) => a + (b - a) * f, soft = f => f * f * (3 - 2 * f)
  function route(y) {
    let i = 0; while (i < keys.length - 2 && y > keys[i + 1].y) i++
    const a = keys[i], b = keys[i + 1], f = soft(Math.max(0, Math.min(1, (y - a.y) / Math.max(1, b.y - a.y)))), o = {}
    for (const k in a) o[k] = mix(a[k], b[k], f)
    // Across the sand, swim from item to item.
    if (y >= pass.from && y <= pass.to) {
      const s = spots(), u = (y - pass.from) / (pass.to - pass.from) * (N - 1), n = Math.min(N - 2, Math.floor(u)), g = soft(u - n), P = s[n], Q = s[n + 1]
      o.x = mix(P[1], Q[1], g) / 100; o.yy = mix(P[2], Q[2], g) / 100
      const ang = k => { const c = s[Math.min(N - 2, Math.max(0, k))], d = s[Math.min(N - 2, Math.max(0, k)) + 1]; return -Math.PI / 2 - Math.atan2((d[2] - c[2]) * H, (d[1] - c[1]) * W) }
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
    const drift = still ? 0 : 1, n = y < pass.from - H * .1 ? 0 : Math.min(N, 1 + Math.floor((y - pass.from) / (pass.to - pass.from) * (N - 1) + .12))
    const count = still ? N : Math.max(0, n); if (count !== read) tally(read = count)
    sea && sea.draw({ x: cur.x * W + drift * Math.sin(t * .31) * cur.size * .05, y: cur.yy * H + drift * Math.cos(t * .4) * cur.size * .04, size: cur.size, head: cur.head + drift * .05 * Math.sin(t * .37), beat: t * 1.55, amp: 1, t: t * .62, deep: cur.deep, lift: cur.lift })
  }
  let lastY = -1
  function loop(now) { requestAnimationFrame(loop); if (I.still()) { if (scrollY !== lastY) { lastY = scrollY; step(now) } return } if (now - last > 14) step(now) }
  I.motion(() => { lastY = -1 }); measure()
  const ro = new ResizeObserver(() => { measure(); lastY = -1 }); ro.observe(document.body); requestAnimationFrame(loop)

  /* ---- Demo: the same ray, small, swims to each item it reads ---- */
  const app = $('#app'), agent = app.querySelector('.agent'); let was = [8, 9]
  $('#crew').innerHTML = I.AGENTS.map((a, n) => `<li style="--n:${n}"><svg viewBox="-104 -64 208 188" width="92" height="83" aria-hidden="true"><path fill="currentColor" d="${RayShape.glyph()}"/></svg><h3>${a.name}</h3><p><b>${a.job}.</b> ${a.does}</p><p class="lim">${a.cant}.</p></li>`).join('')
  $('#status-list').innerHTML = I.STATUS.map((s, n) => `<section class="s-${s.id}" style="--n:${n}"><h3>${s.name}</h3><ul>${s.list.map(t => `<li>${t}</li>`).join('')}</ul></section>`).join('')
  I.mount({ root: app, curved: true, asks: ['launch', 'safe', 'data', 'busy', 'bad'], onInspect(id) {
    const p = matchMedia('(max-width:820px)').matches, i = p ? { x: I.by[id].px, y: I.by[id].py } : I.by[id], r = Math.atan2((i.y - was[1]) * 1.1, (i.x - was[0]) * 1.4) * 180 / Math.PI + 90
    if (i.x !== was[0] || i.y !== was[1]) agent.style.setProperty('--turn', r + 'deg'); was = [i.x, i.y]
  } })
  I.signIn()
}
