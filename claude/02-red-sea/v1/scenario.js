/* One sample subscription and one conversation, the same in every Claude study so
   the designs can be compared like for like. All names and figures are fictional.
   Names, findings and the three waste rules follow app/frontend/src/Demo.tsx.

   Invelian.mount({ root, lang, onInspect, onRest })
     root needs [data-thread], [data-prompts], [data-map]; [data-agent] is optional
     and is moved over whichever resource is being read. */
(function () {
  const ITEMS = [
    { id: 'api',    file: 'api-01',             cost: 2050, group: 'production', x: 50, y: 17, uses: ['os', 'assets'],
      en: { name: 'API server',   type: 'Virtual machine', state: 'Running',  about: 'This runs your app. It uses the system disk and the storage account.' },
      ar: { name: 'خادم API',     type: 'جهاز افتراضي',     state: 'يعمل',     about: 'هذا الخادم يشغّل تطبيقك، ويستخدم قرص النظام وحساب التخزين.' } },
    { id: 'os',     file: 'api-01-os',          cost: 160,  group: 'production', x: 25, y: 50, uses: [],
      en: { name: 'System disk',  type: 'Disk',            state: 'Attached', about: 'This holds the API server’s operating system. The server needs it.' },
      ar: { name: 'قرص النظام',   type: 'قرص',             state: 'متصل',     about: 'يحتوي هذا القرص على نظام تشغيل الخادم، ولا يعمل الخادم بدونه.' } },
    { id: 'assets', file: 'appassets',          cost: 245,  group: 'production', x: 75, y: 50, uses: [],
      en: { name: 'App files',    type: 'Storage account', state: 'In use',   about: 'This stores files for the API server. Invelian can see the account, not the files inside it.' },
      ar: { name: 'ملفات التطبيق', type: 'حساب تخزين',      state: 'مستخدم',   about: 'يخزّن ملفات الخادم. يرى Invelian الحساب نفسه، ولا يرى الملفات التي بداخله.' } },
    { id: 'disk',   file: 'backup-disk',        cost: 240,  group: 'staging',    x: 18, y: 83, uses: [], idle: true,
      en: { name: 'Backup disk',  type: 'Disk',            state: 'Not attached to any VM', about: 'No virtual machine uses this disk. You still pay for all 128 GB of it.' },
      ar: { name: 'قرص احتياطي',  type: 'قرص',             state: 'غير متصل بأي جهاز', about: 'لا يستخدم أي جهاز افتراضي هذا القرص، لكنك تدفع مقابل سعته كاملة: ١٢٨ جيجابايت.' } },
    { id: 'ip',     file: 'test-public-ip',     cost: 175,  group: 'network',    x: 50, y: 83, uses: [], idle: true,
      en: { name: 'Public IP',    type: 'Public IP',       state: 'Not attached to anything', about: 'This address is reserved, but nothing answers on it.' },
      ar: { name: 'عنوان IP عام', type: 'عنوان IP عام',    state: 'غير متصل بأي شيء', about: 'هذا العنوان محجوز، لكن لا توجد خدمة تستخدمه.' } },
    { id: 'snap',   file: 'pre-release-backup', cost: 95,   group: 'staging',    x: 82, y: 83, uses: [], idle: true,
      en: { name: 'Old snapshot', type: 'Snapshot',        state: '64 days old', about: 'This copy was taken 64 days ago. Invelian flags snapshots older than 30 days.' },
      ar: { name: 'لقطة قديمة',   type: 'لقطة',            state: 'عمرها ٦٤ يومًا', about: 'أُخذت هذه النسخة قبل ٦٤ يومًا. يشير Invelian إلى اللقطات الأقدم من ٣٠ يومًا.' } },
  ]
  const by = Object.fromEntries(ITEMS.map(i => [i.id, i]))
  const total = ITEMS.reduce((s, i) => s + i.cost, 0)
  const idle = ITEMS.filter(i => i.idle)
  const waste = idle.reduce((s, i) => s + i.cost, 0)

  const money = (n, lang = 'en') => lang === 'ar'
    ? new Intl.NumberFormat('ar-EG').format(n) + ' ج.م'
    : 'EGP ' + new Intl.NumberFormat('en-US').format(n)

  const TALK = {
    en: {
      reading: n => 'Reading ' + n, again: 'Ask something else', what: n => 'What is the ' + n.toLowerCase() + '?',
      costs: (m, f) => 'It costs about ' + m + ' a month. In Azure it is called ' + f + '.',
      ask: [
        { q: 'What am I paying for?', read: ['api', 'os', 'assets', 'disk', 'ip', 'snap'],
          a: ['Six items, about ' + money(total) + ' a month. The API server is most of it, at ' + money(2050) + '.',
              'Three of the six look unused. Nothing on your map connects to them.'], next: 1 },
        { q: 'What could I stop paying for?', read: ['disk', 'ip', 'snap'],
          a: ['The backup disk (' + money(240) + '), the public IP (' + money(175) + ') and the old snapshot (' + money(95) + ').',
              'That is about ' + money(waste) + ' a month you could save. It only counts as saved once you remove them.'], next: 2 },
        { q: 'How did you get EGP 240?', read: ['disk'],
          a: ['128 GB × EGP 1.875 per GB per month = EGP 240.', 'Read from Azure 10 minutes ago.'], next: 3 },
        { q: 'Is the backup disk safe to remove?', read: ['disk'], review: true,
          a: ['No virtual machine uses it. I can’t see who created it, or whether you have to keep it. Check these first.'], next: 0 },
      ],
      review: { title: 'Before you remove the backup disk',
        rows: [['Account', 'Acme Production, Azure'], ['Invelian can', 'Read only'], ['Possible saving', money(240) + ' a month']],
        checks: ['The owner has agreed', 'No other team needs the data', 'You don’t have to keep it for records'],
        go: 'Mark as reviewed', done: 'Reviewed. Nothing in Azure was changed.' },
    },
    ar: {
      reading: n => 'جارٍ قراءة ' + n, again: 'اسأل سؤالًا آخر', what: n => 'ما هو ' + n + '؟',
      costs: (m, f) => 'تكلفته نحو ' + m + ' شهريًا. اسمه في Azure هو \u2066' + f + '\u2069.',
      ask: [
        { q: 'ما الذي أدفع مقابله؟', read: ['api', 'os', 'assets', 'disk', 'ip', 'snap'],
          a: ['ستة عناصر بتكلفة تقارب ' + money(total, 'ar') + ' شهريًا. الجزء الأكبر هو خادم API: ' + money(2050, 'ar') + '.',
              'ثلاثة منها تبدو غير مستخدمة، ولا يتصل بها أي شيء على الخريطة.'], next: 1 },
        { q: 'ما الذي يمكنني التوقف عن دفعه؟', read: ['disk', 'ip', 'snap'],
          a: ['القرص الاحتياطي (' + money(240, 'ar') + ') وعنوان IP العام (' + money(175, 'ar') + ') واللقطة القديمة (' + money(95, 'ar') + ').',
              'أي نحو ' + money(waste, 'ar') + ' شهريًا يمكنك توفيرها. ولا يتحقق التوفير إلا بعد حذفها.'], next: 2 },
        { q: 'كيف حسبت ٢٤٠ ج.م؟', read: ['disk'],
          a: ['١٢٨ جيجابايت × ١٫٨٧٥ ج.م لكل جيجابايت شهريًا = ٢٤٠ ج.م.', 'آخر قراءة من Azure قبل ١٠ دقائق.'], next: 3 },
        { q: 'هل حذف القرص الاحتياطي آمن؟', read: ['disk'], review: true,
          a: ['لا يستخدمه أي جهاز افتراضي. لكن لا يمكنني معرفة من أنشأه، أو هل يجب الاحتفاظ به. تأكد من هذه النقاط أولًا.'], next: 0 },
      ],
      review: { title: 'قبل حذف القرص الاحتياطي',
        rows: [['الحساب', 'Acme Production، Azure'], ['صلاحية Invelian', 'قراءة فقط'], ['توفير محتمل', money(240, 'ar') + ' شهريًا']],
        checks: ['وافق مالك القرص', 'لا يحتاج أي فريق آخر إلى البيانات', 'لا يلزم الاحتفاظ به للسجلات'],
        go: 'تمت المراجعة', done: 'تمت المراجعة. لم يتغير أي شيء في Azure.' },
    },
  }

  const ICONS = {
    api: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
    os: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>',
    assets: '<path d="M3 7.500 12 3l9 4.500v9L12 21l-9-4.500zM3 7.500l9 4.500 9-4.500M12 12v9"/>',
    disk: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>',
    ip: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 2.600 4 5.700 4 9s-1 6.400-4 9c-3-2.600-4-5.700-4-9s1-6.400 4-9z"/>',
    snap: '<path d="M4 8h3l1.500-2.500h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  }
  const icon = (id, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICONS[id]}</svg>`

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off'

  function mount({ root, lang = 'en', curved = false, onInspect, onRest }) {
    const thread = root.querySelector('[data-thread]'), prompts = root.querySelector('[data-prompts]')
    const map = root.querySelector('[data-map]'), agent = root.querySelector('[data-agent]')
    let run = 0, t = TALK[lang]
    const flip = x => lang === 'ar' ? 100 - x : x
    const wait = ms => new Promise(r => setTimeout(r, still() ? 0 : ms))
    thread.setAttribute('aria-live', 'polite'); thread.tabIndex = -1; thread.style.outline = 'none'
    // The control someone just used disappears, so keep keyboard focus in the conversation.
    const held = () => prompts.contains(document.activeElement) || thread.contains(document.activeElement)

    function drawMap() {
      map.querySelectorAll('.node,.wires').forEach(n => n.remove())
      const wires = ITEMS.flatMap(i => i.uses.map(u => {
        const a = i, b = by[u], mid = (a.y + b.y) / 2
        const d = curved ? `M${flip(a.x)} ${a.y}C${flip(a.x)} ${mid + 8} ${flip(b.x)} ${mid - 8} ${flip(b.x)} ${b.y}` : `M${flip(a.x)} ${a.y}V${mid}H${flip(b.x)}V${b.y}`
        return `<path d="${d}" vector-effect="non-scaling-stroke" data-to="${u}"/>`
      })).join('')
      map.insertAdjacentHTML('afterbegin', `<svg class="wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${wires}</svg>`)
      for (const i of ITEMS) {
        const b = el('button', 'node' + (i.idle ? ' idle' : ''))
        b.type = 'button'; b.dataset.id = i.id; b.style.left = flip(i.x) + '%'; b.style.top = i.y + '%'
        b.innerHTML = icon(i.id)
        b.append(el('strong', '', i[lang].name), el('small', '', i[lang].state), el('span', 'cost', money(i.cost, lang)))
        b.onclick = () => about(i.id)
        map.append(b)
      }
    }
    const node = id => map.querySelector(`[data-id="${id}"]`)
    function look(id) {
      map.querySelectorAll('.node').forEach(n => n.classList.toggle('now', n.dataset.id === id))
      if (agent) { agent.style.left = flip(by[id].x) + '%'; agent.style.top = by[id].y + '%'; agent.classList.add('out') }
      onInspect && onInspect(id, node(id))
    }
    function rest(ids) {
      map.querySelectorAll('.node').forEach(n => { n.classList.remove('now'); n.classList.toggle('on', ids.includes(n.dataset.id)) })
      agent && agent.classList.remove('out')
      onRest && onRest(ids)
    }
    async function say(q, ids, lines, after) {
      const me = ++run, keep = held()
      prompts.hidden = true
      thread.replaceChildren(el('p', 'q', q)); if (keep) thread.focus({ preventScroll: true })
      map.querySelectorAll('.node').forEach(n => n.classList.remove('on'))
      const s = el('p', 'reading'); thread.append(s)
      for (const id of ids) {
        s.textContent = t.reading(by[id][lang].name); look(id)
        await wait(ids.length > 3 ? 480 : 640); if (me !== run) return
      }
      s.remove(); rest(ids)
      for (const l of lines) { thread.append(el('p', 'a', l)); await wait(160); if (me !== run) return }
      after && after()
    }
    function follow(n) {
      const b = el('button', 'next', t.ask[n].q); b.type = 'button'; b.onclick = () => ask(n)
      const m = el('button', 'more', t.again); m.type = 'button'; m.onclick = () => { run++; menu() }
      const row = el('div', 'row'); row.append(b, m); thread.append(row)
    }
    function review() {
      const r = t.review, box = el('div', 'review'); box.append(el('h4', '', r.title))
      const dl = el('dl'); for (const [k, v] of r.rows) { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); dl.append(d) }
      box.append(dl)
      const go = el('button', 'go', r.go); go.type = 'button'; go.disabled = true
      const boxes = r.checks.map((c, i) => {
        const l = el('label'), x = el('input'); x.type = 'checkbox'; x.id = 'check-' + i
        x.onchange = () => { go.disabled = !boxes.every(b => b.checked) }
        l.append(x, el('span', '', c)); box.append(l); return x
      })
      go.onclick = () => { go.replaceWith(el('p', 'done', r.done)); boxes.forEach(b => { b.disabled = true }); thread.focus({ preventScroll: true }); follow(0) }
      box.append(go); thread.append(box)
    }
    const ask = n => { const k = t.ask[n]; return say(k.q, k.read, k.a, () => k.review ? review() : follow(k.next)) }
    const about = id => { const i = by[id]; return say(t.what(i[lang].name), [id], [i[lang].about, t.costs(money(i.cost, lang), i.file)], () => follow(i.idle ? 1 : 0)) }
    function menu() {
      const keep = held(); thread.replaceChildren(); prompts.hidden = false; rest([])
      prompts.replaceChildren(...t.ask.map((k, n) => { const b = el('button', '', k.q); b.type = 'button'; b.onclick = () => ask(n); return b }))
      if (keep) prompts.firstChild.focus({ preventScroll: true })
    }
    drawMap(); menu()
    return { ask, about, menu, setLang(l) { run++; lang = l; t = TALK[l]; drawMap(); menu() } }
  }

  /* Pause control: any [data-pause] button toggles <html data-motion="off">. */
  function motion(onChange) {
    const root = document.documentElement
    let off = matchMedia('(prefers-reduced-motion: reduce)').matches
    const set = () => {
      root.dataset.motion = off ? 'off' : 'on'
      document.querySelectorAll('[data-pause]').forEach(b => { b.setAttribute('aria-pressed', off); b.textContent = off ? (b.dataset.play || 'Play motion') : (b.dataset.stop || 'Pause motion') })
      onChange && onChange(off)
    }
    document.querySelectorAll('[data-pause]').forEach(b => { b.addEventListener('click', () => { off = !off; set() }) })
    set()
    return () => off
  }

  /* Sign-in is not part of a prototype, so say so instead of leaving a dead button. */
  function signIn() {
    document.querySelectorAll('[data-signin]').forEach(b => b.addEventListener('click', () => {
      const n = b.parentElement.querySelector('[data-signin-note]'); if (n) n.hidden = false
    }))
  }

  window.Invelian = { ITEMS, by, total, waste, idle, money, icon, mount, motion, signIn, still }
})()
