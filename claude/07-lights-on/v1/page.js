{
  const I = Invelian, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], M = I.money
  const city = makeCity($('#city'), I.by), off = new Set(), HOURS = 30 * 24
  const mix = (a, b, f) => a + (b - a) * f, sm = f => { f = Math.max(0, Math.min(1, f)); return f * f * (3 - 2 * f) }
  const STOPS = [18.6, 24.5, 27, 28.4]            // the hour each chapter happens at
  let hour = STOPS[0], dirty = true, turn = 0, spin = 0, clock = 0
  const hourly = () => (I.total - [...off].reduce((s, id) => s + (id === 'stage' ? I.night.saves : I.by[id].cost), 0)) / HOURS

  /* ---- Four switches ---- */
  const WHY = { stage: 'Used 60 hours a week, on for 168', disk: 'No server uses it', ip: 'Nothing answers on it', snap: '64 days old' }
  $('#switches').innerHTML = Object.keys(WHY).map(id => `<button type="button" class="sw" data-id="${id}" aria-pressed="true"><i aria-hidden="true"></i><span><b>${id === 'stage' ? 'Staging, at night' : I.by[id].en.name}</b><small>${WHY[id]}</small></span><em>${M(id === 'stage' ? I.night.saves : I.by[id].cost)}</em></button>`).join('')
  function sums() {
    const n = [...off].reduce((s, id) => s + (id === 'stage' ? I.night.saves : I.by[id].cost), 0)
    $('#sum').textContent = off.size ? `You could save ${M(n)} a month. The bill would go from ${M(I.total)} to ${M(I.total - n)}.` : `All four are on. Together they waste about ${M(I.waste + I.night.saves)} a month.`
  }
  $$('.sw').forEach(b => b.onclick = () => { const id = b.dataset.id, on = off.has(id); on ? off.delete(id) : off.add(id); b.setAttribute('aria-pressed', on); sums(); dirty = true; if (I.still()) paint(0) })

  /* ---- Meter ---- */
  $('#drum').innerHTML = '<span><i></i></span>'.repeat(5); $('#disc').innerHTML = ''; const mark = document.createElement('b'); $('.slot').append(mark)
  const digits = $$('#drum i'); digits.forEach(d => { d.textContent = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9\n0' })
  function meter() {
    const spent = (hour - 18) * hourly(), H = digits[0].parentElement.clientHeight
    let v = spent * 10; digits.slice().reverse().forEach((d, i) => { const p = v / 10 ** i, whole = Math.floor(p), frac = p - whole, low = i ? sm(((v / 10 ** (i - 1)) % 10 - 9)) : frac; d.style.transform = `translateY(${-((whole % 10) + (i ? low : frac)) * H}px)` })
    const m = Math.round((hour % 1) * 60 / 5) * 5, hh = Math.floor(hour) + (m === 60 ? 1 : 0), mm = m % 60, h24 = hh % 24
    $('#clock').textContent = `${h24 % 12 || 12}:${String(mm).padStart(2, '0')} ${h24 >= 12 ? 'p.m.' : 'a.m.'}`; $('#spent').textContent = `${M(Math.round(spent))} since 6 p.m.`
    $('#disc').style.backgroundPositionX = turn * 140 + 'px'; mark.style.left = ((turn * 1.6) % 2.4) * 100 - 20 + '%'
  }

  /* ---- Scroll sets the hour ---- */
  const chapters = $$('.ch'), sec = $('#block')
  function read() { const p = Math.max(0, Math.min(3, scrollY / chapters[0].offsetHeight)), i = Math.min(2, Math.floor(p)), h = mix(STOPS[i], STOPS[i + 1], p - i); if (h !== hour) { hour = h; dirty = true } }
  const visible = () => sec.getBoundingClientRect().bottom > 0
  function paint(dt) { dirty = city.draw(hour, off, clock, dt, sm((hour - 21) / 2)); meter() }

  /* ---- 168 windows ---- */
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  $('#grid').innerHTML = `<div class="d hrs"><span></span><b>Midnight</b><b>6 a.m.</b><b>Noon</b><b>6 p.m.</b></div>` + DAYS.map((d, j) => `<div class="d"><span>${innerWidth <= 820 ? d.slice(0, 3) : d}</span>${Array.from({ length: 24 }, (_, h) => `<i data-n="${j < 5 && h >= 9 && h < 21 ? 1 : 0}" style="--t:${(h * .012 + j * .03).toFixed(3)}s"></i>`).join('')}</div>`).join('')
  function week(day) {
    $$('#grid i').forEach(i => { i.className = i.dataset.n === '1' ? 'on' : day ? '' : 'no' }); $$('[data-w]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.w === 'day') === day))
    $('#cost').innerHTML = day ? `<b>${M(I.night.after)} a month.</b> That’s ${M(I.night.saves)} less. You still pay for the server’s disk while it’s off. Schedules are still an idea, not something Invelian does today.` : `<b>${M(I.night.always)} a month.</b> The striped windows are the 108 hours when it’s on and nobody is testing.`
  }
  $$('[data-w]').forEach(b => b.onclick = () => week(b.dataset.w === 'day')); week(false)

  /* ---- Floors, top one unbuilt ---- */
  const LIT = { now: 5, next: 1, later: 0, idea: 0 }
  $('#floors').innerHTML = [...I.STATUS].reverse().map(s => `<article class="fl s-${s.id}"><h3>${s.name}</h3><ul>${s.list.map(t => `<li>${t}</li>`).join('')}</ul><div class="ws" aria-hidden="true">${Array.from({ length: 5 }, (_, i) => `<i class="${i < LIT[s.id] ? 'l' : ''}"></i>`).join('')}</div></article>`).join('')

  I.mount({ root: $('#app'), curved: true, asks: ['night', 'incident', 'paying', 'stop', 'credits'] }); I.signIn(); sums()
  function layout() { city.size(); read(); dirty = true; paint(0) }
  let last = 0
  function frame(t) {
    requestAnimationFrame(frame); const real = last ? Math.min(1, (t - last) / 1000) : 0, dt = Math.min(.05, real); last = t; if (!visible() || I.still()) return
    clock += dt; spin += (hourly() / 9.73 - spin) * (1 - Math.exp(-dt * 2)); turn += dt * spin * .28; if (dirty) paint(real); else meter()
  }
  layout(); document.fonts?.ready.then(() => { dirty = true; if (I.still()) paint(0) })
  addEventListener('scroll', () => { if (!visible()) return; read(); if (I.still() && dirty) paint(0) }, { passive: true })
  let w0 = innerWidth, h0 = innerHeight; addEventListener('resize', () => { if (innerWidth === w0 && innerWidth < 821 && Math.abs(innerHeight - h0) < 130) return; w0 = innerWidth; h0 = innerHeight; layout() })
  I.motion(() => paint(0)); requestAnimationFrame(frame)
}
