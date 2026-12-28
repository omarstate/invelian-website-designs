{
  const I = Invelian, $ = s => document.querySelector(s)
  const color = id => `var(--${id})`
  // Used items take the cool end of the spectrum, unused ones the warm end.
  const order = ['snap', 'ip', 'disk', 'stage', 'reg', 'files', 'web', 'logs', 'cache', 'api', 'db'].map(id => I.by[id])

  /* ---- Hero: beam in, bands out ---- */
  const hero = $('.hero'), light = $('#light'), canvas = $('#prism'), bands = $('#bands'), label = $('.beam-label')
  const prism = makePrism(canvas)
  bands.innerHTML = [...order].map(i => `<li class="${i.id === 'api' || i.id === 'db' ? 'pale' : ''}" data-b="${i.id}"><a href="#bill"><span>${i.en.name}</span><b>${I.money(i.cost)}</b></a></li>`).join('')
  let W, H, C, X, size, start = performance.now(), turn = .32, last = 0, off = () => false

  function layout() {
    W = hero.clientWidth; H = hero.clientHeight
    const phone = W <= 820
    size = phone ? Math.min(W * .94, 420) : Math.min(H * .86, W * .56)
    C = phone ? { x: W * .27, y: H * .665 } : { x: W * .55, y: H * .60 }
    const top = phone ? H * .44 : H * .13, bottom = phone ? H * .95 : H + 1, from = { x: C.x + size * .02, y: C.y }
    canvas.style.cssText = `width:${size}px;height:${size}px;left:${C.x - size / 2}px;top:${C.y - size / 2}px`
    prism && prism.size(size)
    label.style.top = C.y + (phone ? size * .2 : 34) + 'px'
    X = Math.round(W - (phone ? 176 : Math.max(212, W * .17)))
    let y = top; const unit = (bottom - top) / I.total, small = order.filter(i => i.cost * unit < 15)
    const shapes = order.map(i => {
      const a = y, b = y += i.cost * unit, li = bands.querySelector(`[data-b=${i.id}]`)
      // Bands thinner than their label get it above the wall instead.
      const up = small.indexOf(i), h = b - a; li.classList.toggle('up', up >= 0); li.classList.toggle('big', h > 74)
      li.style.top = (up >= 0 ? top - 12 - (small.length - 1 - up) * 19 : Math.min((a + b) / 2, H - (phone ? 76 : 96))) + 'px'
      const box = `M${X} ${a.toFixed(1)}H${W}V${b.toFixed(1)}H${X}Z`
      return { light: `<path class="band" data-b="${i.id}" d="M${from.x} ${from.y}L${X} ${a.toFixed(1)}V${b.toFixed(1)}Z" fill="${color(i.id)}"/>`,
        wall: `<g class="band" data-b="${i.id}"><path d="${box}" fill="${color(i.id)}"/>${i.idle ? `<path d="${box}" fill="url(#hatch)"/>` : ''}</g>` }
    })
    const by = C.y + size * .035
    light.setAttribute('viewBox', `0 0 ${W} ${H}`)
    light.innerHTML = `<defs>
      <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0V9" stroke="#0b0d1e" stroke-opacity=".2" stroke-width="5"/></pattern>
      <linearGradient id="fall" gradientUnits="userSpaceOnUse" x1="${from.x}" x2="${X}"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".46"/></linearGradient>
      <linearGradient id="in" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff"/></linearGradient>
      <mask id="grow" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect id="gate" x="${from.x}" y="0" width="${X - from.x}" height="${H}" fill="url(#fall)"/></mask>
    </defs>
    <path id="beam" d="M0 ${by + 2}L${C.x - size * .05} ${C.y - 3}V${C.y + 4}L0 ${by + 8}Z" fill="url(#in)"/>
    <g mask="url(#grow)">${shapes.map(s => s.light).join('')}</g><g id="wall">${shapes.map(s => s.wall).join('')}</g>`
    paint(performance.now())
  }
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) }
  function paint(now) {
    const s = I.still() ? 9 : (now - start) / 1000, gate = $('#gate'), beam = $('#beam')
    const a = ease(s / .9), b = ease((s - .75) / 1.3)
    if (beam) beam.style.clipPath = `inset(0 ${(1 - a) * 100}% 0 0)`
    if (gate) gate.setAttribute('width', (X - C.x) * b)
    const lit = b > .9; $('#wall')?.classList.toggle('lit', lit); bands.classList.toggle('lit', lit)
    prism && prism.draw(turn, b)
  }
  let seen = true
  function loop(now) {
    requestAnimationFrame(loop)
    if (!seen || document.hidden || off()) { last = now; return }
    if (now - last < 24) return
    turn += Math.min(80, now - last) / 1000 * .11; last = now; paint(now)
  }
  const watch = new IntersectionObserver(e => { seen = e[0].isIntersecting }); watch.observe(hero)
  off = I.motion(o => W && paint(performance.now()))
  const ro = new ResizeObserver(layout); ro.observe(hero); requestAnimationFrame(loop)
  bands.addEventListener('pointerover', e => { const id = e.target.closest('li')?.dataset.b; light.querySelectorAll('.band').forEach(b => b.style.opacity = !id || b.dataset.b === id ? 1 : .35) })
  bands.addEventListener('pointerout', () => light.querySelectorAll('.band').forEach(b => b.style.opacity = 1))
  bands.addEventListener('click', e => { const id = e.target.closest('li')?.dataset.b; id && pick(id) })

  /* ---- The bill, split three ways ---- */
  const list = [...order].reverse(), strip = $('#strip'), rows = $('#rows'), tags = $('#tags'), views = $('.views')
  strip.innerHTML = list.map(i => `<button type="button" data-i="${i.id}" class="${i.idle ? 'idle' : ''}" style="--c:${color(i.id)};--w:${(i.cost / I.total * 100).toFixed(2)}" aria-label="${i.en.name}, ${I.money(i.cost)} a month"></button>`).join('')
  const since = i => { const d = i.cost - i.was; return i.was ? (d ? '+' + I.nf(d) : 'Same') : 'New' }
  rows.innerHTML = [...list].sort((a, b) => !!b.idle - !!a.idle || b.cost - a.cost).map(i => `<tr data-i="${i.id}"><td><span class="sw ${i.idle ? 'idle' : ''}" style="--c:${color(i.id)}"></span>${i.en.name}<small>${i.file}</small></td><td class="grp">${i.group}</td><td class="found ${i.idle ? 'idle' : ''}">${i.en.state}</td><td class="num since">${since(i)}</td><td class="num">${I.money(i.cost)}</td></tr>`).join('')
  const SPLIT = { item: null, group: [['Production', i => i.group === 'production'], ['Staging', i => i.group === 'staging'], ['Network', i => i.group === 'network']], use: [['In use', i => !i.idle], ['Looks unused', i => i.idle]] }
  function view(v) {
    const parts = SPLIT[v] || [['One bill', () => true]]
    views.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v))
    parts.forEach(([, f], k) => list.filter(f).forEach((i, n) => { strip.querySelector(`[data-i=${i.id}]`).style.order = k * 20 + n }))
    tags.innerHTML = parts.map(([n, f]) => { const c = list.filter(f).reduce((s, i) => s + i.cost, 0), w = c / I.total * 100; return `<div class="${w < 9 ? 'thin' : ''}" style="--w:${w}"><b>${n}</b>${I.money(c)}</div>` }).join('')
  }
  views.addEventListener('click', e => { const v = e.target.dataset.view; v && view(v) }); view('item')
  function pick(id) {
    strip.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === id))
    rows.querySelectorAll('tr').forEach(r => r.toggleAttribute('data-on', r.dataset.i === id))
  }
  for (const box of [strip, rows]) box.addEventListener('click', e => { const id = e.target.closest('[data-i]')?.dataset.i; id && pick(id) })
  pick('disk')

  /* ---- Six months: the same bands, carried through time ---- */
  const stream = $('#stream'), keys = $('#keys'); let chosen = null
  keys.innerHTML = list.map(i => `<button type="button" data-i="${i.id}" class="${i.idle ? 'idle' : ''}" aria-pressed="false" style="--c:${color(i.id)}"><i></i>${i.en.name}</button>`).join('')
  function river() {
    const w = stream.clientWidth, h = stream.clientHeight, phone = w <= 820, pad = Math.max(innerWidth * .05, 20), top = 58, base = h - 38, k = (base - top) / Math.max(...I.history)
    const x = n => pad + (w - pad * 2) * n / 5, foot = [], cols = [{ x: 0, n: 0 }]; let out = ''
    // A new item starts at an edge. Sloping it up from zero would suggest it grew.
    const fresh = (i, n) => n && !i.hist[n - 1] && i.hist[n] > 60
    I.MONTHS.forEach((m, n) => { if (list.some(i => fresh(i, n))) cols.push({ x: x(n) - .5, n, edge: true }); cols.push({ x: x(n), n }) }); cols.push({ x: w, n: 5 })
    cols.forEach(() => foot.push(base))
    for (const i of list) {
      const low = [...foot]; cols.forEach((c, k2) => { foot[k2] -= (c.edge && fresh(i, c.n) ? 0 : i.hist[c.n]) * k })
      const d = 'M' + [...cols.map((c, n) => [c.x, foot[n]]), ...cols.map((c, n) => [c.x, low[n]]).reverse()].map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'
      out += `<g class="lay" data-i="${i.id}" style="opacity:${!chosen || chosen === i.id ? 1 : .16}"><path d="${d}" fill="${color(i.id)}"/>${i.idle ? `<path d="${d}" fill="url(#hatch2)"/>` : ''}</g>`
    }
    const one = chosen && I.by[chosen], v = one ? one.hist : I.history
    stream.setAttribute('viewBox', `0 0 ${w} ${h}`)
    stream.innerHTML = `<defs><pattern id="hatch2" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0V9" stroke="#0b0d1e" stroke-opacity=".3" stroke-width="5"/></pattern></defs>${out}` +
      I.MONTHS.map((m, n) => { const end = n === 5 ? 'end' : n ? 'middle' : 'start'; return `<path d="M${x(n)} ${base}V${base - I.history[n] * k - 8}" stroke="#fff" stroke-opacity=".5"/><text x="${x(n)}" y="${base - I.history[n] * k - 18}" text-anchor="${end}" class="${phone ? '' : 'big'}">${I.nf(v[n])}</text><text class="soft" x="${x(n)}" y="${h - 10}" text-anchor="${end}">${phone ? m.slice(0, 3) : m}</text>` }).join('')
  }
  function followOne(id) { chosen = chosen === id ? null : id; keys.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === chosen)); river() }
  for (const box of [stream, keys]) box.addEventListener('click', e => { const id = e.target.closest('[data-i]')?.dataset.i; id && followOne(id) })
  const ro2 = new ResizeObserver(river); ro2.observe(stream)

  /* ---- What exists, from solid to striped ---- */
  const tone = { now: '#1f3cc4', next: '#a9c6f7', later: '#dbe7fc', idea: '' }
  $('#status-list').innerHTML = I.STATUS.map(s => `<section class="s-${s.id}" style="--c:${tone[s.id]}"><h3>${s.name}</h3><ul>${s.list.map(t => `<li>${t}</li>`).join('')}</ul></section>`).join('')

  /* ---- Demo: a line of light lands on whatever is being read ---- */
  const app = $('#app'), ray = app.querySelector('.ray'), path = ray.querySelector('path')
  const paint2 = () => app.querySelectorAll('.node').forEach(n => n.style.setProperty('--c', color(n.dataset.id)))
  I.mount({ root: app, asks: ['paying', 'why', 'stop', 'safe', 'credits'],
    onInspect(id) {
      const i = I.by[id], phone = matchMedia('(max-width:820px)').matches; paint2(); ray.style.setProperty('--c', color(id)); ray.classList.remove('on'); void ray.getBoundingClientRect()
      path.setAttribute('d', phone ? `M50 0L${i.px} ${i.py}` : `M0 6L${i.x} ${i.y}`); ray.classList.add('on')
    },
    onRest() { ray.classList.remove('on') } })
  paint2(); matchMedia('(max-width:820px)').addEventListener('change', paint2); I.signIn()
}
