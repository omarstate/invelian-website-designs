{
  const I = Invelian, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], M = I.money, C = I.credits
  const well = makeWell($('#water')), sec = $('#well'), shaft = $('.shaft'), pick = { small: false, all: false, busy: false }
  const rate = () => I.core - (pick.small ? I.small.saves : 0) + (pick.all ? I.later : 0) + (pick.busy ? I.sale.cost : 0)
  let vh = 800, mark = 100, F = .64, topY = 84, level = C / 1000, target = level, rough = 0, clock = 0
  const yOf = c => vh * F - topY + (C / 1000 - c) * mark                       // height in the section, in px, for a credit of c thousand
  const after = k => { const d = new Date(I.today); d.setMonth(d.getMonth() + k); return d }

  /* ---- Months, hung at the level the water will have reached ---- */
  const marks = document.createElement('div'); marks.className = 'marks'; shaft.append(marks)
  for (let n = 1; n <= 28; n++) { const s = document.createElement('span'); s.textContent = n; s.dataset.n = n; marks.append(s) }
  const FACTS = [
    () => 'Your first month live. Eleven more releases went out, and none of them added to the cost.',
    () => pick.small ? `The smaller database has kept ${M(I.small.saves * 2)} so far.` : `The database has taken ${M(I.by.db.cost * 2)}. It’s your biggest part.`,
    () => pick.all ? `The three extra parts have used ${M(I.later * 3)}.` : `Leaving out the three extra parts has kept ${M(I.later * 3)}.`,
    () => pick.all ? 'Nearly there. Ask the Cost agent what can shrink.' : 'With all eleven parts, there would be about ten days left.',
    () => 'The Cost agent has written a smaller plan, in case you want it.',
    () => 'Only the smaller database gets you this far.',
  ]
  function stops() {
    const r = rate(), run = I.runway(r), n = Math.min(6, Math.ceil(run.months) - 1), box = $('#stops')
    while (box.children.length < n) { const d = document.createElement('article'); d.className = 'stop'; box.append(d) } while (box.children.length > n) box.lastChild.remove()
    ;[...box.children].forEach((d, i) => { const left = C - r * (i + 1); d.style.top = yOf(left / 1000) + 'px'; d.innerHTML = `<h2>${I.day(after(i + 1))}</h2><p class="n">${M(left)} left</p><p>${FACTS[i]()}</p>` })
    $('#dry').textContent = `Runs dry around ${I.day(run.date)}, at ${M(r)} a month.`
    $('#bed-h').textContent = 'Dry on ' + I.day(run.date) + '.'
    $('#bed-p').textContent = `Your shop is still up. From here, you pay Azure about ${M(r)} a month yourself. The Cost agent warns you a month before, with a smaller plan ready to approve.`
    $$('[data-tap]').forEach(b => b.setAttribute('aria-pressed', pick[b.dataset.tap]))
  }
  $$('[data-tap]').forEach(b => b.onclick = () => { pick[b.dataset.tap] = !pick[b.dataset.tap]; stops(); rough = 1; tick() })

  function layout() {
    vh = innerHeight; const css = getComputedStyle(document.documentElement); F = parseFloat(css.getPropertyValue('--f')) || .64; topY = $('.top').offsetHeight; document.documentElement.style.setProperty('--vh', vh + 'px')
    const w = shaft.clientWidth; mark = innerWidth > 820 ? Math.max(84, Math.min(118, vh * .122)) : 74
    sec.style.setProperty('--tall', yOf(0) + 'px'); well?.size(w, Math.min(vh, sec.clientHeight), mark)
    if (well) { const g = well.geo, x = (g.W + well.AX * g.D / 2) * mark, off = well.AY * g.D / 2 - g.R * well.AY; for (const s of marks.children) { s.style.left = x + 'px'; s.style.top = yOf(+s.dataset.n + off + .125) + 'px' } }
    stops(); tick()
  }
  function tick() {
    target = Math.max(0, Math.min(C / 1000, C / 1000 - scrollY / mark)); if (I.still()) level = target
    $('#gauge').classList.toggle('off', level < 2.2)
    const r = rate(), left = level * 1000, m = (C - left) / r, d = new Date(I.today.getTime() + m * 30.4 * 864e5)
    $('#left').textContent = M(Math.round(left / 5) * 5); $('#when').textContent = level > 27.9 ? 'left today, 27 December' : level < .02 ? 'left' : 'left on ' + I.day(d)
    for (const s of marks.children) { const under = level - s.dataset.n - .3; s.style.color = under > 0 ? '#e9f3cf' : ''; s.style.opacity = under > .85 ? 0 : 1 }
    const b = $('#water').getBoundingClientRect(), s = sec.getBoundingClientRect(); if (b.bottom < 0) return
    const bottom = C / 1000 - (b.bottom - s.top - (vh * F - topY)) / mark; well?.draw(bottom, level, clock, rough)
  }

  /* ---- Four ways it could go, on one time line ---- */
  const start = I.today, span = I.expiry - start, at = d => (d - start) / span * 100
  const axis = `<div class="ax">${[start, new Date(2027, 1, 1), new Date(2027, 3, 1), new Date(2027, 5, 1), I.expiry].map((d, i, a) => `<span style="left:${at(d).toFixed(2)}%">${i === 0 ? 'Today' : i === a.length - 1 ? 'Expires 31 August' : I.day(d)}</span>`).join('')}</div>`
  const run = (name, date, bad, note = '') => { const past = date > I.expiry; return `<div class="run ${bad ? 'bad' : ''}"><b>${name}${note && `<small>${note}</small>`}</b><span>${past ? 'Past 31 August' : I.day(date)}</span><div class="ch"><i data-w="${Math.min(100, at(date)).toFixed(2)}"></i></div></div>` }
  $('#runs').innerHTML = I.OPTIONS.map(o => run(o.en, o.date, o.id === 'busy', M(o.monthly) + ' a month')).join('') + axis
  $('#apps').innerHTML = [...I.EXAMPLES].sort((a, b) => a.cost - b.cost).map(e => run(e.name, I.runway(e.cost).date, false, `${e.stack}, ${M(e.cost)} a month`)).join('') + axis
  $('#talk').innerHTML = [['plan', 'Your shop needs eight parts. All eleven would be nicer.', I.total], ['cost', 'All eleven run dry on 7 May. That’s too early.', I.total], ['plan', 'Then the cart cache, the test copy and the long backups can wait.', I.core], ['cost', 'Now it’s 19 June. That meets your date.', I.core], ['safety', 'All 14 rules still pass with eight parts.', I.core]]
    .map(([who, text, m]) => `<li><b>${I.agent[who].name}</b><p>${text}</p><span>${M(m)}<small>a month</small></span></li>`).join('')
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.querySelectorAll('i').forEach((i, n) => { i.style.transitionDelay = n * .12 + 's'; i.style.width = i.dataset.w + '%' }); io.unobserve(e.target) } }), { threshold: .25 }); io.observe($('#runs')); io.observe($('#apps'))

  /* ---- One canal that splits into eleven ---- */
  function flow() {
    const box = $('#flow'), w = box.clientWidth, phone = w < 640, list = [...I.ITEMS].sort((a, b) => b.cost - a.cost), H = phone ? 300 : 330, k = H / I.total, gap = phone ? 25 : 22, trunk = w * (phone ? .12 : .30), end = w * (phone ? .36 : .64), full = H + gap * (list.length - 1), y0 = (full - H) / 2
    let a = y0, b = 0, out = `<path d="M0 ${y0}H${trunk + 1}V${y0 + H}H0Z" fill="url(#w)"/>`, txt = ''
    for (const i of list) {
      const h = i.cost * k, c = (trunk + end) / 2; out += `<path d="M${trunk} ${a}C${c} ${a} ${c} ${b} ${end} ${b}V${b + h}C${c} ${b + h} ${c} ${a + h} ${trunk} ${a + h}Z" fill="${i.extra ? 'var(--cut2)' : 'var(--nile)'}" stroke="var(--paper)" stroke-width=".6"/>`
      const ty = b + h / 2 + 6; txt += `<text x="${end + 14}" y="${ty}">${i.en.name}${i.extra && !phone ? ', can wait' : ''}</text><text class="v" x="${w}" y="${ty}" text-anchor="end">${M(i.cost)}</text>`; a += h; b += h + gap
    }
    box.innerHTML = `<svg viewBox="0 0 ${w} ${full}" height="${full}" role="img" aria-label="${list.map(i => i.en.name + ' ' + M(i.cost)).join(', ')}"><defs><linearGradient id="w" x2="0" y2="1"><stop stop-color="var(--nile)"/><stop offset="1" stop-color="var(--deep)"/></linearGradient></defs>${out}${txt}${phone ? '' : `<text class="big" x="26" y="${y0 + H / 2 - 4}">${M(I.total)}</text><text x="26" y="${y0 + H / 2 + 26}" style="fill:#fff">a month</text>`}</svg>`
  }

  $('#status-list').innerHTML = I.STATUS.map(s => `<section class="s-${s.id}"><i aria-hidden="true"></i><h3>${s.name}</h3><ul>${s.list.map(t => `<li>${t}</li>`).join('')}</ul></section>`).join('')
  I.mount({ root: $('#app'), asks: ['launch', 'credits', 'cheaper', 'busy', 'night'] }); I.signIn()

  let last = 0
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(50, t - last) / 1000; last = t; if (I.still() || $('#water').getBoundingClientRect().bottom < 0) return
    clock += dt; const was = level; level += (target - level) * (1 - Math.exp(-dt * 7)); rough += (Math.min(1, Math.abs(level - was) / Math.max(dt, .001) / 5) - rough) * (1 - Math.exp(-dt * 2.2)); tick()
  }
  layout(); flow(); addEventListener('scroll', () => { if (I.still()) tick(); else target = Math.max(0, C / 1000 - scrollY / mark) }, { passive: true })
  let w0 = innerWidth, h0 = innerHeight; addEventListener('resize', () => { if (innerWidth === w0 && innerWidth < 821 && Math.abs(innerHeight - h0) < 130) return; w0 = innerWidth; h0 = innerHeight; layout(); flow() })
  I.motion(tick); requestAnimationFrame(frame)
}
