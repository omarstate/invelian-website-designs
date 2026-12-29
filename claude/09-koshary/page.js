{
  const I = Invelian, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], M = I.money
  /* The path a deploy takes.
     who: 'you' decides, 'ai' proposes, 'code' is fixed code. built: what exists on 29 December 2026. */
  const LAYERS = [
    { id: 'azure', name: 'Your Azure', who: 'you', says: 'Your own account, connected read-only', does: 'Sign in with Microsoft, connect your account read-only, and see every item in it with its cost.', built: 'Works today' },
    { id: 'request', name: 'Request', who: 'ai', says: 'What you asked for, in English or Arabic', does: 'Works out what you want and asks when something is missing. The smallest AI model that can do it gets the job.', built: 'Next' },
    { id: 'code', name: 'Code', who: 'ai', says: 'What your repository needs to run', does: 'Reads your GitHub repository and finds the framework, the database, the background jobs and the settings.', built: 'Planned' },
    { id: 'plan', name: 'Plan', who: 'ai', says: 'Parts chosen from tested blocks', does: 'Picks cloud parts from a short list of tested blocks. The AI can’t invent a new one.', built: 'Planned' },
    { id: 'price', name: 'Price', who: 'code', says: 'The monthly cost, from Azure’s list', does: 'Adds up the monthly cost in pounds from Azure’s own price list. No AI does the sums.', built: 'Planned' },
    { id: 'checks', name: 'Checks', who: 'code', says: 'Fixed rules on safety and spending', does: 'Tests the plan against fixed rules. A plan that breaks one goes back down.', built: 'Planned' },
    { id: 'approval', name: 'Approval', who: 'you', says: 'Your yes, for this exact plan', does: 'Shows you what changes, what it costs and how to undo it. Nothing gets past here without you.', built: 'Planned' },
    { id: 'build', name: 'Build', who: 'code', says: 'One locked, logged build at a time', does: 'Builds exactly what you approved, on its own machine, and keeps the build record in your storage.', built: 'Planned' },
    { id: 'watch', name: 'Watch', who: 'ai', says: 'Health checks and alerts after launch', does: 'Checks the app is healthy, tells you when it isn’t, and writes a fix for you to approve.', built: 'Planned' },
  ]
  const WHO = { you: 'You decide', ai: 'An AI agent proposes', code: 'Fixed code, no AI' }, TOP = LAYERS.length - 1

  /* Three sample apps. Part prices are the same sample figures the other studies use. */
  const C = Object.fromEntries(I.ITEMS.map(i => [i.id, i.cost])), P = (id, name, from) => ({ id, name, from, cost: C[id] }), BASE = [P('reg', 'App versions', 'added for every app'), P('logs', 'App logs', 'added for every app')]
  const APPS = {
    shop: { name: 'Online grocery', repo: 'nawwara/shop', stack: 'Next.js and Node', files: 214, small: 'about 300 orders a day', url: 'shop.nawwara.example', keys: 'the payment key and the email password', bad: 0, why: 'The database could be reached from the internet.', fix: 'The Plan agent made it private.',
      parts: [P('web', 'Shop website', 'next.config.js'), P('api', 'Orders API', 'server.js'), P('db', 'Orders database', 'migrations/'), P('files', 'Product photos', 'upload/route.ts'), P('queue', 'Email queue', 'jobs/email.js'), P('worker', 'Email worker', 'jobs/email.js'), ...BASE] },
    clinic: { name: 'Clinic bookings', repo: 'noon-clinic/booking', stack: 'Laravel', files: 168, small: 'about 200 bookings a day', url: 'book.noonclinic.example', keys: 'the text message key and the email password', bad: 2, why: 'Patient files could be opened by anyone with the link.', fix: 'The Plan agent made the storage private.',
      parts: [P('web', 'Booking site', 'composer.json'), P('db', 'Bookings database', 'database/migrations/'), P('cache', 'Sign-in sessions', 'config/session.php'), P('files', 'Patient files', 'config/filesystems.php'), ...BASE] },
    routes: { name: 'Delivery routes', repo: 'tareeq/planner', stack: 'Python and Celery', files: 92, small: 'about 40 drivers', url: 'app.tareeq.example', keys: 'the maps key and the text message key', bad: 5, why: 'The nightly job could start any number of copies.', fix: 'The Plan agent set a limit of three.',
      parts: [P('web', 'Planner site', 'main.py'), P('db', 'Routes database', 'alembic/'), P('queue', 'Job queue', 'celeryconfig.py'), P('worker', 'Nightly planner', 'tasks.py'), ...BASE] },
  }
  const RULES = ['The database is private', 'Traffic is encrypted', 'Stored files are private', 'Daily backups are on', 'No passwords in the code', 'Extra copies have a limit', 'Only the region you chose', 'Every part has an owner', 'A spending limit is set', 'Logs are kept for 30 days', 'Only tested blocks', 'No known serious bugs', 'Access ends in one hour', 'Nothing gets deleted']
  const WHAT = { well: ['Everything goes well', ''], drift: ['The plan changes after I approve it', ''], sick: ['The new version is unhealthy', ''] }

  /* ---- Labels, roles, stops and status ---- */
  $('#labels').innerHTML = LAYERS.map(l => `<p><b>${l.name}</b><span>${l.says}</span><span class="why">${l.built === 'Works today' ? 'Works today' : WHO[l.who]}</span></p>`).join('')
  const TINT = { ai: ['#a9c7ff', '#07155f'], code: ['#2450ea', '#fff'], you: ['#fff', '#07155f'] }
  $('#slice').innerHTML = LAYERS.slice(1).reverse().map(l => `<li style="--c:${TINT[l.who][0]};--t:${TINT[l.who][1]}">${l.name}</li>`).join('')
  $('#roles').innerHTML = [['ai', 'AI agents propose', 'They read, plan and explain. An agent can’t run commands, give itself access or approve anything.'], ['code', 'Fixed code decides', 'Prices, rules and the build come from ordinary code, so the same plan gives the same answer every time.'], ['you', 'You approve', 'Your yes covers one exact plan. If anything in it changes afterwards, that yes no longer counts.']].map(([w, h, p]) => `<li><i style="--c:${TINT[w][0]}"></i><h3>${h}</h3><p>${p}</p></li>`).join('')
  const STOPS = [['well', 5, 'The plan breaks a rule', 'The database was open to the internet. The plan goes back down, gets fixed and is priced again before you ever see it.'], ['drift', 7, 'The plan changes after you approve', 'Someone picks a bigger database. Your approval was for the old version, so the build doesn’t start and you’re asked again.'], ['sick', 8, 'The new version is unhealthy', 'It fails a health check, so customers aren’t sent to it. The agent finds the cause and brings you a fix.']]
  $('#stops').innerHTML = STOPS.map(([w, at, h, p]) => `<li><div class="lv" role="img" aria-label="Stops at ${LAYERS[at].name}">${LAYERS.slice(1).map((l, i) => `<i class="${i + 1 < at ? 'ok' : i + 1 === at ? 'at' : ''}">${i + 1 === at ? l.name : ''}</i>`).join('')}</div><h3>${h}</h3><p>${p}</p><button class="btn" type="button" data-what="${w}">Run this one</button></li>`).join('')
  $('#built').innerHTML = LAYERS.map((l, i) => `<div${i ? '' : ' class="bowl"'}><dt>${i ? l.name : 'The bowl'}</dt><dd>${l.does}</dd><dd class="st">${l.built}</dd></div>`).join('')

  /* ---- The demo ---- */
  const S = { app: 'shop', what: 'well', lang: 'en', at: 0, size: 'now', fixed: false, no: false, ver: 1, done: 0, late: '', run: 0 }
  const VER = ['', 'c41e9b2', 'd07f3a8'], app = () => APPS[S.app], extra = () => S.ver > 1 ? (S.what === 'drift' ? 400 : 95) : 0, sum = () => app().parts.reduce((s, p) => s + p.cost, 0) - (S.size === 'small' ? 600 : 0) + extra()
  const tick = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.500l5.500 5.500L20 6.500"/></svg>', cross = tick.replace(/M4.*?6\.500/, 'M6 6l12 12M18 6L6 18')
  const rows = a => `<dl class="rows">${a.map(([k, v, c]) => `<div${c ? ` class="${c}"` : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`, note = (t, stop) => `<p class="note${stop ? ' stop' : ''}">${t}</p>`
  const pick = (name, list, on) => list.map(([v, a, b, c]) => `<label class="pick"><input type="radio" name="${name}" value="${v}" ${v === on ? 'checked' : ''}><span>${a}${b ? `<small>${b}</small>` : ''}</span>${c ? `<strong>${c}</strong>` : ''}</label>`).join('')
  const go = (t, a = 'next') => `<button class="btn" type="button" data-do="${a}">${t}</button>`, plain = (t, a) => `<button class="plain" type="button" data-do="${a}">${t}</button>`

  const record = () => { const a = app(), n = a.parts.length, L = [['14:02', `${a.repo} connected`, 1], ['14:02', 'Request understood', 2], ['14:03', `${a.files} files read`, 3], ['14:08', `${n} parts planned`, 4], ['14:09', `Priced at ${M(sum() - extra())}`, 5]]
    if (S.fixed) L.push(['14:10', 'All 14 rules passed', 6]); const out = L.filter(l => S.at >= l[2])
    if (S.at >= 7) out.push(['14:31', S.ver > 1 && S.what === 'drift' ? 'Plan 1 approved, then cancelled' : 'Plan 1 approved', 7]); if (S.ver > 1 && S.what === 'sick') out.push(['14:58', 'Version 1 failed its health check', 7]); if (S.ver > 1 && S.at >= 7) out.push([S.what === 'sick' ? '15:06' : '14:40', `Plan 2 approved at ${M(sum())}`, 7])
    if (S.at >= 8) out.push([S.ver > 1 ? '15:21' : '14:56', S.what === 'sick' && S.ver < 2 ? 'Health check failed' : 'Live', 8]); return out }

  const painted = () => record().map(r => r[0] + ' ' + r[1]).join('   ·   ')

  const fixing = () => S.ver > 1 && S.what === 'sick'
  const STEP = [
    () => ({ h: 'Start with your own bowl', p: 'Everything will be built in your own Azure account. Invelian connects with two read-only roles, so for now it can only look.',
      body: `<fieldset class="trio"><legend>Choose a sample app</legend>${pick('app', Object.entries(APPS).map(([k, a]) => [k, a.name, a.stack]), S.app)}</fieldset><fieldset><legend>What should happen?</legend>${pick('what', Object.entries(WHAT).map(([k, w]) => [k, w[0]]), S.what)}</fieldset>`, acts: go('Connect and start') }),
    () => ({ h: 'It works out what you asked', p: 'You write it in your own words. The smallest model that can handle it gets the job, which keeps the AI bill low.',
      body: `<fieldset>${pick('lang', [['en', '“Put my app on Azure”'], ['ar', '<span lang="ar" dir="rtl">«انشر تطبيقي على Azure»</span>']], S.lang)}</fieldset><ul class="models"><li class="used"><i style="width:18px;height:18px"></i>Small model, for sorting requests</li><li><i style="width:32px;height:32px;background:var(--blue)"></i>Stronger, for code and plans</li><li><i style="width:50px;height:50px;background:var(--deep)"></i>Strongest, for hard cases</li><li><svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="1.700" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.500-7.500 8-7.500s8 2.500 8 7.500"/></svg>A person, if it’s still stuck</li></ul>${rows([['You want to', 'Deploy an app'], ['Which one', app().repo], ['Missing', 'Nothing']])}`, acts: go('Read the code') }),
    () => ({ h: `It reads ${app().files} files`, p: `This is a ${app().stack} app. Each thing it depends on was found in a file you can open.`,
      body: rows(app().parts.filter(p => !/added/.test(p.from)).map(p => [p.name, p.from])) + note(`<b>You add the secrets.</b> The app needs ${app().keys}. You put them in your own Key Vault. The agents see their names, never their values.`), acts: go('Make a plan') }),
    () => ({ h: `It plans ${app().parts.length} parts`, p: 'Every part is a tested block. The agent chooses and connects them, and it can’t write its own.',
      body: `<ul class="crates">${app().parts.map(p => `<li class="up">${I.icon(p.id, 24)}${p.name}</li>`).join('')}</ul>` + note(`This is plan ${S.ver}, version ${VER[S.ver]}. The number changes if anything in the plan does.`), acts: go('Price it') }),
    () => ({ h: `${M(sum())} a month`, p: 'Ordinary code adds this up from Azure’s price list. The AI only explains it.',
      body: `<fieldset>${pick('size', [['now', 'As planned', '', M(sum() + (S.size === 'small' ? 600 : 0))], ['small', 'Smaller database', `Enough for ${app().small}`, M(sum() - (S.size === 'small' ? 0 : 600))]], S.size)}</fieldset>` + rows([...app().parts].sort((a, b) => b.cost - a.cost).slice(0, 4).map(p => [p.name, M(p.cost - (p.id === 'db' && S.size === 'small' ? 600 : 0))]).concat([[`${app().parts.length - 4} smaller parts`, M([...app().parts].sort((a, b) => b.cost - a.cost).slice(4).reduce((s, p) => s + p.cost, 0) + extra())], ['Total', M(sum()), 'sum']])), acts: go('Run the checks') }),
    () => ({ h: S.fixed ? 'All 14 rules pass' : 'One rule of 14 fails', p: S.fixed ? `${app().fix} The new plan was priced and checked again.` : `${app().why} A plan that breaks a rule can’t move up.`,
      body: `<ul class="rules">${RULES.map((r, i) => { const b = i === app().bad && !S.fixed; return `<li${b ? ' class="bad"' : ''}>${b ? cross : tick}${r}</li>` }).join('')}</ul>`, acts: S.fixed ? go('Send it to me') : go('Send it back to be fixed', 'fix') }),
    () => ({ h: S.no ? 'Nothing was built' : S.ver > 1 ? 'Read plan 2' : 'Your turn', p: S.no ? 'The plan stays here until you’re ready. Your Azure account hasn’t changed.' : S.ver > 1 ? (S.what === 'drift' ? 'The database is one size bigger now, and nothing else changed. Plan 2 was priced and checked again.' : 'It adds memory, so the app doesn’t run out again. Plan 2 was priced and checked like the first one.') : 'Only this layer is yours, and everything above it waits.',
      body: rows([['Builds', S.ver > 1 && S.what === 'sick' ? 'More memory for one part' : `${app().parts.length} parts, in one resource group`], ['Costs', `${M(sum())} a month`], ['Deletes', 'Nothing'], ['Write access', 'One resource group, for one hour'], ['If it fails', 'Stop, and show you a recovery plan'], ['Your yes covers', `Version ${VER[S.ver]} only`]]), acts: go(`Approve plan ${S.ver}`, 'yes') + (S.no ? '' : plain('Not yet', 'no')) }),
    () => S.late === 'drift' ? { h: 'Stopped before building', p: 'Just before it starts, the build reads the plan one more time. It isn’t the one you approved.',
      body: rows([['You approved', VER[1]], ['The plan is now', VER[2]], ['What changed', 'Database, one size up'], ['Built so far', 'Nothing']]) + note('<b>Your approval was cancelled.</b> A yes never carries over to a different plan.', true), acts: go('Read the new plan', 'again') }
      : { h: S.done < app().parts.length ? (fixing() ? 'Applying the fix' : 'Building what you approved') : fixing() ? 'The fix is in place' : `All ${app().parts.length} parts are built`, p: 'One build runs at a time, on a machine that’s thrown away afterwards. The build record stays in your own storage.',
        body: `<ul class="crates" aria-label="Parts">${order().map((p, i) => `<li${i < S.done ? ' class="up"' : ''}>${I.icon(p.id, 24)}${p.name}</li>`).join('')}</ul>`, acts: `<button class="btn" type="button" data-do="next" ${S.done < app().parts.length ? 'disabled' : ''}>Check it’s healthy</button>` },
    () => S.late === 'sick' ? { h: 'Not healthy, so not live', p: 'Two of three health checks passed. Customers haven’t been sent to it.',
      body: rows([['The site opens', 'Yes'], ['The database answers', 'Yes'], ['Memory stays under its limit', 'No']]) + note('<b>The Watch agent found the cause.</b> The app ran out of memory in its first minute. More memory would cost EGP 95 a month. The agent can’t apply that without you.', true), acts: go('Read the fix', 'again') }
      : { h: 'It’s live', p: `${app().url} is open, and all three health checks passed. From here the Watch agent reads the logs and tells you if something breaks.`,
        body: `<ol class="log" tabindex="0" aria-label="The record">${record().map(([t, s]) => `<li><time>${t}</time>${s}</li>`).join('')}</ol>` + note('Each layer wrote its line in the record. It’s painted around the rim of the bowl. This is a demo, so nothing was really deployed.'), acts: go('Start again', 'reset') + plain(S.what === 'well' ? 'See it go wrong' : 'See it go well', 'other') },
  ]
  const ORDER = ['reg', 'logs', 'db', 'files', 'cache', 'queue', 'api', 'worker', 'web'], order = () => [...app().parts].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id))
  const bowl = makeBowl($('#bowl')), sec = $('#counter'), lay = $('#layers'), demo = $('#demo'), labels = $$('#labels p'); let phone = innerWidth < 821

  /* The layer on screen is in the bowl, apart from an approval that hasn't been given and a build that was refused. */
  const filled = () => S.at === 7 && S.late === 'drift' ? 6 : S.at
  function paint(focus) {
    const s = STEP[S.at](), l = LAYERS[S.at]
    $('#rail').innerHTML = LAYERS.map((x, i) => `<li class="${i < S.at ? 'in' : i === S.at ? 'now' : ''}"><button type="button" data-at="${i}" ${i > S.at ? 'disabled' : ''} ${i === S.at ? 'aria-current="step"' : ''} aria-label="${x.name}${i < S.at ? ', done. Go back here' : ''}"><span>${x.name}</span><i>${i < S.at && !(i === 6 && S.late === 'drift') ? tick : ''}</i></button></li>`).join('')
    $('#card').innerHTML = `<p class="role">${S.at ? `Layer ${S.at} of ${TOP}. ` : ''}${WHO[l.who]}</p><h3 tabindex="-1">${s.h}</h3><p>${s.p}</p><div class="bodyc">${s.body}</div><div class="acts">${s.acts}</div>`
    if (focus) $('#card h3').focus({ preventScroll: true }); if (focus && phone && scrollY > demo.offsetTop) scrollTo({ top: demo.offsetTop, behavior: I.still() ? 'instant' : 'smooth' }); if (bowl) { bowl.parts(order().map(p => p.id)); if (inDemo) bowl.record(painted()) } pose(); still()
  }
  async function build() { const run = ++S.run; S.done = 0; paint(true); for (let i = 1; i <= app().parts.length; i++) { await new Promise(r => setTimeout(r, I.still() ? 60 : 420)); if (run !== S.run || S.at !== 7) return; S.done = i; const li = $$('#card .crates li')[i - 1]; li && li.classList.add('up') } paint(document.activeElement === document.body || $('#card').contains(document.activeElement)) }
  const DO = {
    next() { S.at++; if (S.at === 8) S.late = S.what === 'sick' && S.ver === 1 ? 'sick' : '' }, fix() { S.fixed = true }, no() { S.no = true },
    yes() { S.no = false; S.at = 7; S.late = S.what === 'drift' && S.ver === 1 ? 'drift' : ''; if (!S.late) { build(); return true } },
    again() { S.ver = 2; S.at = 6; S.late = '' }, reset() { start(S.what) }, other() { start(S.what === 'well' ? 'drift' : 'well') },
  }
  function start(what) { S.run++; Object.assign(S, { what, at: 0, size: 'now', fixed: false, no: false, ver: 1, done: 0, late: '' }) }
  $('#panel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return
    if (b.dataset.at) { const i = +b.dataset.at; if (i === S.at) return; S.run++; S.at = i; S.no = false; S.late = ''; if (i < 7) S.done = 0; if (i < 6) { S.ver = 1; if (i < 5) S.fixed = false } if (i === 7) S.done = app().parts.length; paint(true) } else if (b.dataset.do && !DO[b.dataset.do]()) paint(true) })
  $('#panel').addEventListener('change', e => { const n = e.target.name; if (!n) return; S[n] = e.target.value; if (n === 'size' || n === 'app') { paint(); const r = $(`#card [name=${n}]:checked`); r && r.focus({ preventScroll: true }) } })
  $('#stops').addEventListener('click', e => { const b = e.target.closest('[data-what]'); if (!b) return; start(b.dataset.what); demo.scrollIntoView({ behavior: I.still() ? 'instant' : 'smooth' }); paint(true) })

  /* ---- Where the bowl sits ---- */
  let inDemo = false; const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
  function pose() {
    if (!bowl) return; const H = innerHeight, y = scrollY, a = lay.offsetTop - H, z = demo.offsetTop, apart = sm(a + H * .25, a + H * 1.05, y) * (1 - sm(z - H * .95, z - H * .25, y)), late = sm(z - H * .8, z - H * .1, y), wide = Math.max(1, 1.55 / (innerWidth / H)), was = inDemo
    inDemo = y > z - H * .5; if (inDemo !== was) bowl.record(inDemo ? painted() : '')
    bowl.fill(inDemo ? filled() : TOP)
    const near = phone ? 27 : 17.5 * wide ** 1.5, k = 1 - apart
    bowl.pose({ apart, side: apart, wait: inDemo && (S.at === 6 || S.late === 'drift') ? 1 : 0, bad: inDemo && S.at === 5 && !S.fixed ? 1 : 0, shiftX: phone ? -.28 * apart : (.22 + .12 * late) * k + .03 * apart, shiftY: phone ? (.23 - .5 * late) * k + .12 * apart : .03 * k + .02 * apart, far: near * k + (phone ? 43 : 30.5) * apart + late * k * (phone ? 9 : 11 * wide) })
  }
  function label() {
    const on = bowl.cur.apart > .93; $('#labels').style.opacity = on ? 1 : 0; if (!on) return; const w = $('#stage').clientWidth, x = phone ? w * .47 : w * .71
    labels.forEach((p, i) => { const [px, py] = bowl.layerPoint(i); p.style.setProperty('--x', x + 'px'); p.style.setProperty('--l', Math.max(8, x - px - 8) + 'px'); p.style.transform = `translateY(${py - 14}px)` })
  }
  const still = () => { if (bowl && I.still()) { bowl.draw(0, true); label() } }
  paint(); I.signIn()
  if (bowl) {
    const size = () => { phone = innerWidth < 821; bowl.size(); pose(); bowl.draw(0, true); label() }; size()
    let last = 0, w0 = innerWidth; const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; if (I.still() || sec.getBoundingClientRect().bottom < 0) return; bowl.draw(dt); label() }; requestAnimationFrame(loop)
    addEventListener('resize', () => { if (innerWidth === w0 && phone) return; w0 = innerWidth; size() }); addEventListener('scroll', () => { pose(); still() }, { passive: true })
    sec.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') bowl.tilt(e.clientX / innerWidth * 2 - 1) }, { passive: true })
  }
  I.motion(() => { pose(); still() })
}
