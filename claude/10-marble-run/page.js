{
  const I = Invelian, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
  const run = makeRun($('#run'), I), course = $('#course'); let chase = null, shown = -1
  /* ---- The gate and what's behind it ---- */
  function tell() { const n = run.waiting(); if (n !== shown) { shown = n; $('#count').textContent = n ? `${n} ${n === 1 ? 'plan is' : 'plans are'} waiting for you.` : 'Nothing is waiting.' } }
  $('#approve').onclick = () => {
    run.open(2.6); $('#rel-h').textContent = 'The Release agent takes it live.'; $('#rel-p').textContent = 'It builds only what you approved, checks the new version is healthy, then sends customers to it. Nawwara’s first launch took 25 minutes from here.'
    $('#gate-p').textContent = 'Gate open. Each approval covers that exact plan, and nothing that comes after it.'; if (I.still()) skip(7)
    else setTimeout(() => { $('#gate-p').textContent = 'The gate shut again. New plans need a new yes.' }, 3200)
  }
  /* ---- Push one and ride along. Any scroll, touch or key hands control back. ---- */
  $('#push').onclick = () => { const b = run.push(); if (I.still()) { skip(3); $('#code').scrollIntoView(); return } chase = b }
  const letGo = () => { chase = null }; for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, ev => { if (ev.target !== $('#push')) letGo() }, { passive: true })
  function ride() { if (!chase) return; const y = run.where(chase); if (y == null) return letGo(); const gate = $('#you'), stop = gate.offsetTop + course.offsetTop + gate.offsetHeight / 2 - innerHeight / 2, to = y - innerHeight * .5; if (to >= stop) { scrollTo({ top: stop, behavior: 'instant' }); $('#approve').focus({ preventScroll: true }); return letGo() } scrollTo({ top: scrollY + (Math.max(0, to) - scrollY) * .12, behavior: 'instant' }) }

  /* ---- Releases, status, demo ---- */
  $('#marbles').innerHTML = I.RELEASES.map((r, i) => `<li class="${r.bad ? 'bad' : ''}"><img src="${run.look(i, r.bad)}" alt="" width="130" height="130"><b>${r.title}</b>${r.bad ? 'Stopped, ' : ''}${r.date}</li>`).join('')
  $('#incident').innerHTML = I.TALK.en.incident.map(([t, s]) => `<div><dt>${t}</dt><dd>${s}</dd></div>`).join('')
  $('#track').innerHTML = I.STATUS.map(s => `<section class="lane" data-k="${s.id}"><h3>${s.name}</h3><ul>${s.list.map(t => `<li>${t}</li>`).join('')}</ul></section>`).join('')
  I.mount({ root: $('#app'), curved: true, asks: ['launch', 'repo', 'cheaper', 'release', 'bad', 'safe'] }); I.signIn()

  const skip = s => { for (let i = 0; i < s / run.DT; i++) run.step(run.DT); run.draw(); tell() }
  run.size(); skip(34)
  const near = () => course.getBoundingClientRect().bottom > 0; let last = 0, acc = 0
  const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; if (I.still() || !near()) return; for (acc += dt; acc >= run.DT; acc -= run.DT) run.step(run.DT); ride(); run.draw(); tell() }; requestAnimationFrame(loop)
  addEventListener('scroll', () => { if (I.still() && near()) run.draw() }, { passive: true }); addEventListener('resize', () => { run.size(); run.draw() }); new ResizeObserver(() => { run.size(); run.draw() }).observe(course); document.fonts?.ready.then(() => { run.size(); run.draw() })
  I.motion(() => run.draw())
}
