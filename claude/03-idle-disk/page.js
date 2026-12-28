(async () => {
  const I = Invelian, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]

  /* Four other apps. Area, not width, matches the monthly cost, and every disk is drawn at one scale. */
  const most = Math.max(...I.EXAMPLES.map(e => e.cost)), size = c => Math.sqrt(c / most), coins = $('#coins')
  coins.innerHTML = I.EXAMPLES.map(e => `<li><div class="c" style="--s:100;--k:100"></div><div><b>${e.name}</b><p>${e.stack}, ${e.parts.length} parts. <strong>${I.money(e.cost)}</strong> a month</p><p>${e.moment}</p></div></li>`).join('')
  coins.style.setProperty('--cols', I.EXAMPLES.map(e => size(e.cost).toFixed(3) + 'fr').join(' '))
  coins.insertAdjacentHTML('afterend', '<p class="scale">Sample apps. The area of each disk matches its cost.</p>')
  /* Twelve releases, newest on top. */
  const late = [...I.RELEASES].reverse()
  $('#stack').innerHTML = late.map((r, n) => `<i class="${r.bad ? 'bad' : ''}" style="--x:${[14, 0, -4, 3, -7, 2, 5, -3, 4, -5, 1, 0][n]}px"><span>${r.bad ? 'Release 12, stopped' : n === 1 ? 'Release 11, live' : n === 11 ? 'Release 1' : ''}</span></i>`).join('')
  $('#log').innerHTML = late.map(r => `<li class="${r.bad ? 'bad' : r.no === 11 ? 'live' : ''}"><span>${r.no}</span><b>${r.title}</b><span>${r.bad ? 'Stopped' : r.no === 11 ? 'Live' : 'Kept'}</span><time>${r.date}</time></li>`).join('')
  $('#crew').innerHTML = I.AGENTS.map(a => `<li><i class="coin" aria-hidden="true"></i><div><h3>${a.name}</h3><p>${a.does}</p><p class="lim">${a.cant}</p></div></li>`).join('')
  $('#status-list').innerHTML = I.STATUS.map(s => `<section class="s-${s.id}"><i aria-hidden="true"></i><h3>${s.name}</h3><ul>${s.list.map(t => `<li>${t}</li>`).join('')}</ul></section>`).join('')

  /* Demo: the disk in the header turns while Invelian reads. */
  const reel = $('#reel'); I.mount({ root: $('#app'), asks: ['launch', 'release', 'bad', 'repo', 'safe'], onInspect: () => reel.classList.add('go'), onRest: () => reel.classList.remove('go') }); I.signIn()

  const disk = await makeDisk($('#disk'), ['RELEASE 11 • LOYALTY POINTS • NAWWARA SHOP • LIVE • ', 'commit 1c9f7b2   3 of 3 checks   healthy   '.repeat(4)])
  let W, H, keys = [], spin = .6, vel = 2.6, last = 0, dirty = true, cur = null
  const root = document.documentElement
  function measure() {
    W = root.clientWidth; H = innerHeight; disk && disk.resize(W, H)
    const top = e => (typeof e === 'string' ? $(e) : e).getBoundingClientRect().top + scrollY, phone = W <= 820, tab = phone && W > 560
    const k = (y, x, yy, r, pitch, yaw, fade = 1) => ({ y, x: x * W, yy: yy * H, r, pitch, yaw, fade })
    const li = $$('.follow li').map(top), f = top('#follow'), d = top('#demo'), end = root.scrollHeight - H
    const sx = phone ? .5 : .255, sy = phone ? .27 : .5, sr = phone ? Math.min(W * .30, H * .17) : Math.min(W * .19, H * .33), step = phone ? H * .12 : H * .05
    $('.stage').style.setProperty('--r', sr + 'px'); $$('.mark').forEach(m => { m.style.left = phone ? '50%' : ((sx * W - Math.max(W * .05, 20)) + 'px'); m.style.top = sy * H + 'px' })
    const big = tab ? Math.min(H * .30, W * .40) : phone ? W * .52 : Math.min(H * .60, W * .34)
    keys = [k(0, tab ? .76 : phone ? .60 : .885, tab ? .84 : phone ? .80 : .53, big, .62, .42), k(H * .22, tab ? .76 : phone ? .60 : .885, tab ? .76 : phone ? .72 : .50, big, .62, .42),
      k(li[0] - step - (phone ? H * .05 : 0), sx, sy, sr, 1.25, .06), k(li[0] - step + H * .22, sx, sy, sr, 1.25, .06),
      k(li[1] - step, sx, sy, sr, 0, 0), k(li[1] - step + H * .25, sx, sy, sr, 0, 0),
      k(li[2] - step, sx, sy, sr, .58, -.5), k(d - H, sx, sy, sr, .58, -.5), k(d - H * .5, sx, sy - .5, sr, .58, -.5), k(d, sx, -1.2, sr, .58, -.5, 0),
      k(end - H * 1.1, .9, 1.9, big, .9, .5, 0), k(end - H * .55, .82, 1.1, big, .8, .45), k(end, phone ? .62 : .86, phone ? .20 : .46, tab ? big * .8 : phone ? W * .46 : big, .66, .46)]
    dirty = true
  }
  const soft = f => f * f * (3 - 2 * f)
  function route(y) {
    let i = 0; while (i < keys.length - 2 && y > keys[i + 1].y) i++
    const a = keys[i], b = keys[i + 1], f = soft(Math.max(0, Math.min(1, (y - a.y) / Math.max(1, b.y - a.y)))), o = {}
    for (const n in a) o[n] = a[n] + (b[n] - a[n]) * f
    return o
  }
  function frame(now) {
    requestAnimationFrame(frame); if (!keys.length) return
    const still = I.still(), dt = Math.min(50, now - last) / 1000; last = now
    if (still && !dirty) return
    const y = scrollY, go = route(y)
    if (!still) { vel += (.07 - vel) * (1 - Math.exp(-dt * 1.15)); spin += vel * dt }
    if (!cur || still) cur = { ...go }; else for (const n in go) cur[n] += (go[n] - cur[n]) * (1 - Math.exp(-dt * 9))
    const n = y < keys[2].y - H * .15 || y > keys[7].y ? -1 : y < keys[4].y - H * .3 ? 0 : y < keys[6].y - H * .3 ? 1 : 2
    $$('.mark').forEach((m, i) => m.classList.toggle('on', i === n))
    disk && disk.draw({ x: cur.x, y: cur.yy, r: cur.r, pitch: cur.pitch, yaw: cur.yaw, spin, fade: cur.fade }); dirty = false
  }
  I.motion(() => { dirty = true }); addEventListener('scroll', () => { dirty = true }, { passive: true })
  let grab = null; const hero = $('.hero')
  hero.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) grab = e })
  addEventListener('pointermove', e => { if (!grab) return; const d = e.clientX - grab.clientX; if (I.still()) { spin += d * .008; dirty = true } else vel = d * .11; grab = e }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { grab = null })
  measure(); const ro = new ResizeObserver(measure); ro.observe(document.body); requestAnimationFrame(frame)
})()
