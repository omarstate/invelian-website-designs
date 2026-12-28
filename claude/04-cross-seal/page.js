{
  const I = Invelian, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], P = I.plan, M = I.money
  const mix = (a, b, f) => a + (b - a) * f, soft = f => { f = Math.max(0, Math.min(1, f)); return f * f * (3 - 2 * f) }
  const COLORS = ['var(--white)', 'var(--yellow)', 'var(--pink)']

  /* ---- What is printed on each sheet, from the same plan ---- */
  const line = (k, v, hot, wide) => `<div class="${hot ? 'hot' : ''}"><dt>${k}</dt><dd class="${wide ? 'w' : ''}">${v}</dd></div>`
  function face(n, s) {
    const all = I.core + (s.two ? I.by.cache.cost : 0), names = ids => ids.map(i => I.by[i].en.name).join(', ')
    const head = t => `<header><h3>${t}</h3><span class="no">No. 00${s.no}</span></header>`
    if (n === 0) return head('What gets built') + `<dl>${line('Runs your code', 'Website, API, worker', false, true)}${line('Keeps your data', 'Database, photos, queue', false, true)}${line('Looks after it', 'Versions, logs', false, true)}${s.two ? line('Cart cache', 'Added', true) : ''}${s.drift ? line('Database size', 'Changed at 14:20', true) : ''}${line('Deleted', 'Nothing')}</dl><p class="foot">${P.repo}, commit ${P.commit}. ${P.title}.</p>`
    if (n === 1) return head('What it costs') + `<p class="num big">${I.nf(all)}</p><dl>${line('Parts that can wait', s.two ? 'Two' : 'Three', s.two)}${line('Credits last until', I.day(I.runway(all).date), s.two)}${line('Biggest part', 'Database, ' + M(I.by.db.cost), false, true)}</dl><p class="foot">Pounds a month, paid to Azure. More visitors can push it higher.</p>`
    return head('What it may touch') + `<dl>${line('Resource group', s.wide ? 'Shop and back office' : 'Shop only', s.wide, true)}${line('Permission to build', 'One hour, then it ends', false, true)}${line('Rules passed', '14 of 14')}${line('Approver', 'Salma')}</dl><p class="foot">Runs out 24 hours after the stamp.</p>`
  }

  /* ---- A stack of three sheets. Ink only reaches the paper that was showing. ---- */
  function Stack(el, fan) {
    const sheets = [2, 1, 0].map(n => { const d = document.createElement('article'); d.className = 'sheet'; d.style.setProperty('--b', COLORS[n]); el.append(d); return d }).reverse()
    let w, h, dpr, pose, state = { no: P.no }, inked = [false, false, false], seal = null, p = 0
    const print = n => { const c = document.createElement('canvas'); sheets[n].innerHTML = face(n, state); sheets[n].append(c) }
    function size() {
      const cw = el.clientWidth; w = parseFloat(getComputedStyle(sheets[0]).width); h = w * 1.28; dpr = Math.min(2, devicePixelRatio || 1)
      const st = w * .165, r = w * .232, ch = fan ? 0 : el.clientHeight, x0 = fan ? (cw - w - st * 2) / 2 : Math.max(0, (cw - w - st * 2) * .1), y0 = fan ? 0 : Math.max(8, (ch - h - st * .7) / 2)
      const a = [-.026, .008, .034], side = cw > 700
      pose = { r, a, at: [0, 1, 2].map(n => ({ x: x0 + n * st, y: y0 + n * st * .3 })), seal: { x: x0 + w + st * .5, y: y0 + h * .8, turn: -.16 },
        out: [0, 1, 2].map(n => side ? { x: n * (cw - w) / 2, y: 0 } : { x: (cw - w) / 2, y: n * (h + 22) }) }
      if (fan) el.style.height = (side ? h : h * 3 + 44) + 'px'
      for (const n of [0, 1, 2]) { const c = sheets[n].querySelector('canvas'); c.width = w * dpr; c.height = h * dpr; if (inked[n]) ink(n) } place()
    }
    function ink(n) {
      const c = sheets[n].querySelector('canvas'), g = c.getContext('2d'), { r, a, at, seal: s } = pose
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2); g.rotate(-a[n]); g.translate(-(at[n].x + w / 2), -(at[n].y + h / 2))
      g.save(); g.translate(s.x, s.y); g.rotate(s.turn); g.drawImage(seal, -r, -r, r * 2, r * 2); g.restore()
      g.globalCompositeOperation = 'destination-out'
      for (let k = 0; k < n; k++) { g.save(); g.translate(at[k].x + w / 2, at[k].y + h / 2); g.rotate(a[k]); g.fillRect(-w / 2, -h / 2, w + 1.5, h + 1.5); g.restore() }
      g.globalCompositeOperation = 'source-over'
    }
    function place() { sheets.forEach((s, n) => { const o = pose.at[n], t = pose.out[n], f = soft(p * 1.25 - n * .06); s.style.transform = `translate(${mix(o.x, t.x, f)}px,${mix(o.y, t.y, f)}px) rotate(${mix(pose.a[n], 0, f)}rad)` }) }
    for (const n of [0, 1, 2]) print(n)
    const api = {
      size, get pose() { return pose }, get w() { return w },
      stamp() { seal = sealArt(560, ['PLAN ' + state.no, 'ID ' + (state.id || P.id), 'APPROVED', '27 DEC'], state.no * 3 + inked.length); inked = [true, true, true]; for (const n of [0, 1, 2]) ink(n) },
      open(f) { p = f; place() },
      clear() { inked = [false, false, false]; for (const n of [0, 1, 2]) sheets[n].querySelector('canvas').getContext('2d').clearRect(0, 0, 9e3, 9e3) },
      set(next, list) {
        state = { ...next }
        for (const n of list) {
          const s = sheets[n], old = s.cloneNode(true), oc = old.querySelector('canvas'), c = s.querySelector('canvas'); oc.getContext('2d').drawImage(c, 0, 0)
          inked[n] = false; print(n); const nc = s.querySelector('canvas'); nc.width = w * dpr; nc.height = h * dpr
          if (I.still()) continue
          s.after(old); const from = s.style.transform
          old.animate([{ transform: from, opacity: 1 }, { transform: `translate(${-w * .5}px,${-h * .5}px) rotate(-.3rad)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.5,0,.8,.4)' }).onfinish = () => old.remove()
          s.animate([{ transform: from.replace(/translate\(([-\d.]+)px,([-\d.]+)px\)/, (m, x, y) => `translate(${+x + w * .5}px,${+y - h * .35}px)`), opacity: 0 }, { transform: from, opacity: 1 }], { duration: 560, delay: 160, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' })
        }
      },
    }
    return api
  }

  /* ---- The stamp: hovers, presses, then stands on the desk ---- */
  function Hand(el, stack, onLand) {
    const s = makeStamp(el); let far = false, q = { x: 0, y: 0, h: 1.5, tilt: .5, fade: 1 }, mode = 'wait', t0 = 0, from = q, t = 0, dirty = true
    const poses = () => { const { seal, r } = stack.pose, W = el.clientWidth, up = el.closest('.desk').clientHeight, rx = Math.min(W - r * .55, seal.x + r * 2.3); return {
      wait: { x: seal.x + r * .1, y: seal.y - r * .3, h: 1.15, tilt: .55, fade: 1 }, down: { x: seal.x, y: seal.y, h: 0, tilt: 0, fade: 1 }, rest: { x: rx, y: Math.max(r * 1.3, seal.y - r * 3.1), h: 0, tilt: 0, fade: 1 } } }
    const lerp = (a, b, f) => Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], f)]))
    return {
      size() { s && s.size(stack.pose.r); q = poses()[mode === 'rest' ? 'rest' : 'wait']; dirty = true }, get mode() { return mode }, stand() { mode = 'rest'; q = poses().rest; dirty = true },
      press() { if (mode === 'down' || mode === 'lift') return; if (I.still()) { stack.stamp(); mode = 'rest'; q = poses().rest; dirty = true; onLand(); return } from = q; far = mode === 'rest'; mode = 'down'; t0 = t },
      ready() { from = q; mode = 'back'; t0 = t; if (I.still()) { mode = 'wait'; q = poses().wait; dirty = true } },
      step(dt) {
        t += dt; const p = poses(), e = t - t0
        if (mode === 'wait') { if (!I.still()) { q = { ...p.wait, h: p.wait.h + .10 * Math.sin(t * 1.7), tilt: p.wait.tilt + .02 * Math.sin(t * 1.1) }; dirty = true } }
        else if (mode === 'down') { const T = far ? .75 : .30, f = Math.min(1, e / T); q = lerp(from, p.down, far ? soft(f) : f * f * f); if (far) { q.h = 1.7 * Math.sin(Math.PI * f) * (1 - f * .3); q.tilt = .4 * Math.sin(Math.PI * f) } dirty = true; if (e > T) { stack.stamp(); mode = 'lift'; t0 = t; onLand() } }
        else if (mode === 'lift') { const f = soft((e - .16) / .85), hop = Math.sin(Math.PI * Math.max(0, Math.min(1, (e - .16) / .85))); q = lerp(p.down, p.rest, f); q.h = hop * 1.7; q.tilt = hop * .4; dirty = true; if (e > 1.05) mode = 'rest' }
        else if (mode === 'back') { const f = soft(e / .7); q = lerp(from, p.wait, f); dirty = true; if (f >= 1) mode = 'wait' }
        if (dirty) { s && s.draw(q); dirty = false }
      },
    }
  }

  const hero = Stack($('#hero-stack')), fan = Stack($('#fan'), true), tryIt = Stack($('#try-stack'))
  const press = $('#press'), note = $('#hero-note')
  const hand = Hand($('#hero-stack'), hero, () => { press.textContent = 'Lift the stamp'; note.textContent = 'Stamped, so the Release agent can start. In this demo nothing is really deployed.' })
  const hand2 = Hand($('#try-stack'), tryIt, () => { verdict.textContent = `Plan ${now.no} is approved. All three pieces line up, so the Release agent can start.`; again.hidden = true })
  press.onclick = () => { if (hand.mode === 'rest') { hero.clear(); hand.ready(); press.textContent = 'Stamp plan ' + P.no; note.textContent = 'Eight parts, EGP 4,885 a month, for a sample app.' } else hand.press() }

  /* ---- Break the seal ---- */
  const verdict = $('#verdict'), again = $('#again'), IDS = ['c41e9b2', '7a90d1f', 'e25b8c4', '19fd63a']; let now = { no: P.no, id: P.id }
  const TRY = { two: [{ two: true }, [0, 1], 'What gets built and what it costs have both changed, so two pieces of the seal are missing.'], drift: [{ drift: true }, [0], 'Someone changed the database size in the Azure portal at 14:20, after you approved.'], wide: [{ wide: true }, [2], 'The plan asks to touch more than you agreed to.'] }
  $$('[data-try]').forEach(b => { b.setAttribute('aria-pressed', false); b.onclick = () => {
    if (hand2.mode === 'down' || hand2.mode === 'lift') return
    const [flag, list, why] = TRY[b.dataset.try], on = b.getAttribute('aria-pressed') === 'true'; if (on) return
    b.setAttribute('aria-pressed', true); const no = now.no + 1; now = { ...now, ...flag, no, id: IDS[(no - P.no) % 4] }; tryIt.set(now, list)
    verdict.textContent = why + ` The Release agent stops, and plan ${no} is waiting for you to read.`; again.textContent = 'Stamp plan ' + no; again.hidden = false
  } })
  again.onclick = () => { again.hidden = true; tryIt.set(now, [0, 1, 2]); hand2.press(); verdict.focus?.() }

  /* ---- The route a release takes ---- */
  const KIND = { you: ['Salma', 'you'], safety: ['Safety agent', 'rule'] }
  $('#steps').innerHTML = I.LAUNCH.map(([t, title, text, who]) => { const [name, cls] = KIND[who] || [I.agent[who].name, 'ai']; return `<tr class="${cls}"><td>${t}</td><td><b>${title}</b>${text}</td><td>${name}</td></tr>` }).join('')
  $('#returns').innerHTML = [
    ['A clinic’s booking site', 'Laravel', 'Patient files were set to public.', 'Safety agent', 'They’re private now, and each link expires after ten minutes.'],
    ['A school fees portal', 'Next.js', 'The database was bigger than the school needed.', 'Cost agent', 'It starts one size down and saves EGP 600 a month until term begins.'],
    ['A delivery route planner', 'Python', 'A nightly job had nowhere to run.', 'Code agent', 'The plan now has a worker and a queue for it.'],
    ['A support desk', 'Node 22', 'The release would have deleted a queue with 212 messages in it.', 'Fixed rule', 'It empties the queue first. Deleting it still needs its name typed.'],
  ].map(r => `<li><h3>${r[0]}</h3><p class="st">${r[1]}</p><p class="why">${r[2]}</p><p><b>Stopped by</b> ${r[3]}</p><p><b>Corrected</b> ${r[4]}</p></li>`).join('')

  const small = () => { const c = sealArt(300, ['INVELIAN', 'DECEMBER 2026', 'WORKS', 'TODAY'], 5); return c }
  $('#status-list').innerHTML = I.STATUS.map(s => `<section><h3>${s.name}</h3><ul>${s.list.map(t => `<li>${t}</li>`).join('')}</ul>${s.id === 'now' ? '<span></span>' : '<i aria-hidden="true"></i>'}</section>`).join('')
  I.mount({ root: $('#app'), asks: ['launch', 'safe', 'release', 'data', 'bad'] }); I.signIn()

  /* ---- Layout and clock ---- */
  const inView = new Map(), io = new IntersectionObserver(es => es.forEach(e => inView.set(e.target, e.isIntersecting))); for (const e of [$('#hero-stack'), $('#try-stack')]) io.observe(e)
  function layout() { for (const s of [hero, fan, tryIt]) s.size(); hand.size(); hand2.size(); spread() }
  function spread() { const b = $('#fan').getBoundingClientRect(); fan.open(I.still() ? 1 : (innerHeight * .86 - b.top) / (innerHeight * .52)) }
  const begin = () => { layout(); fan.stamp(); tryIt.stamp(); const s = $('#status-list span'); if (s && !s.firstChild) { const c = small(); c.style.transform = 'rotate(-9deg)'; s.replaceWith(c) } }
  begin(); verdict.textContent = `Plan ${P.no} is approved. All three pieces line up.`
  document.fonts?.ready.then(() => Promise.all(['800 20px "Sofia Sans Extra Condensed"'].map(f => document.fonts.load(f)))).then(() => { const s = $('#status-list canvas'); if (s) { const c = small(); c.style.transform = 'rotate(-9deg)'; s.replaceWith(c) } layout(); fan.stamp(); if (now.no === P.no) tryIt.stamp() }).catch(() => {})
  // In the second stack the stamp starts standing on the desk: this plan is already approved.
  hand2.stand()
  let last = 0
  function frame(t) { requestAnimationFrame(frame); const dt = Math.min(50, t - last) / 1000; last = t; if (inView.get($('#hero-stack')) !== false) hand.step(dt); if (inView.get($('#try-stack')) !== false) hand2.step(dt) }
  addEventListener('scroll', spread, { passive: true }); const ro = new ResizeObserver(layout); ro.observe($('#hero-stack')); ro.observe($('#fan')); I.motion(spread); requestAnimationFrame(frame)
}
