{
  const I = Invelian, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]

  /* ---- The bill, mirrored on the crease ---- */
  const nf = l => new Intl.NumberFormat(l === 'ar' ? 'ar-EG' : 'en-US')
  const row = (c, en, enS, ar, arS, n) => `<li class="${c}"><div class="s"><b>${en}</b><small>${enS}</small></div><div class="n"><span>${nf('en').format(n)}</span><span lang="ar">${nf('ar').format(n)}</span></div><div class="s" lang="ar" dir="rtl"><b>${ar}</b><small>${arS}</small></div></li>`
  $('#ledger').innerHTML = [...I.ITEMS].sort((a, b) => !!a.extra - !!b.extra || b.cost - a.cost).map(i => row(i.extra ? 'extra' : '', i.en.name, i.en.type, i.ar.name, i.ar.type, i.cost)).join('') +
    row('sum', 'Total', `${nf('en').format(I.core)} without the three that can wait`, 'الإجمالي', `${nf('ar').format(I.core)} من دون الثلاثة المؤجلة`, I.total)

  /* ---- Six agents ---- */
  const AG = { code: ['يقرأ المستودع ويعرف ما يحتاجه تطبيقك.', 'لا يغيّر الكود.'], plan: ['يختار الأجزاء من مكوّنات مجرّبة، ويحدد ما يمكن تأجيله.', 'لا يخترع جزءًا جديدًا.'], cost: ['يعرض التكلفة الشهرية قبل موافقتك، ويقترح خيارًا أصغر.', 'لا يختلق الأسعار.'],
    safety: ['يشرح لك أي قاعدة خالفتها الخطة، وكيف تُصلح.', 'لا يتجاوز أي قاعدة.'], release: ['ينفذ الخطة التي وافقت عليها، ثم يتأكد من سلامة النسخة الجديدة.', 'لا يبدأ من دونك.'], watch: ['يقرأ السجلات بعد الإطلاق، ويجد السبب، ويجهّز الحل لتوافق عليه.', 'لا يطبّق الحل بنفسه.'] }
  $('#crew').innerHTML = I.AGENTS.map(a => `<li><div><b>${a.name}</b><p>${a.does} ${a.cant}.</p></div><div lang="ar" dir="rtl"><b>${a.ar}</b><p>${AG[a.id].join(' ')}</p></div></li>`).join('')

  /* ---- Words ---- */
  $('#gloss').innerHTML = [
    ['Repository', 'The folder on GitHub where your code lives.', 'مستودع', 'المجلد الذي يوجد فيه الكود على GitHub.'],
    ['Deploy', 'Put your app somewhere people can use it.', 'نشر', 'وضع تطبيقك في مكان يستطيع الناس استخدامه.'],
    ['Plan', 'The exact list of what will be built, before it is.', 'خطة', 'قائمة دقيقة بما سيُنشأ قبل إنشائه.'],
    ['Release', 'One version of your app, going live.', 'إصدار', 'نسخة واحدة من تطبيقك تبدأ العمل.'],
    ['Health check', 'A quick test that the app opens and takes an order.', 'فحص الحالة', 'اختبار سريع للتأكد من أن التطبيق يفتح ويستقبل الطلبات.'],
    ['Roll back', 'Return to the version that worked.', 'رجوع', 'العودة إلى النسخة التي كانت تعمل.'],
  ].map(w => `<li><div><b>${w[0]}</b><p>${w[1]}</p></div><div lang="ar" dir="rtl"><b>${w[2]}</b><p>${w[3]}</p></div></li>`).join('')

  /* ---- What exists, in both languages ---- */
  const AR = {
    now: ['يعمل اليوم', 'تسجيل الدخول بحساب عمل من Microsoft', 'ربط حسابك في Azure للقراءة فقط', 'عرض كل ما فيه وتكلفته'],
    next: ['التالي', 'أسئلة بالعربية أو الإنجليزية', 'كل إجابة تعرض مصدرها وتواريخها'],
    later: ['بعد ذلك', 'ربط مستودع GitHub والحصول على خطة مسعّرة', 'الموافقة على هذه الخطة بعينها ثم نشرها', 'فحوص الحالة والتنبيهات وطريق الرجوع'],
    idea: ['ما زالت فكرة', 'حساب المدة التي يكفيها الرصيد المجاني', 'إيقاف نسخ الاختبار ليلًا', 'الاستعداد مسبقًا ليوم مزدحم'] }
  const lis = a => `<ul>${a.map(t => `<li>${t}</li>`).join('')}</ul>`
  $('#sheets').innerHTML = I.STATUS.map(s => { const [n, ...l] = AR[s.id]; return `<article class="s-${s.id}">${lis(s.list)}<h3>${s.name}<span lang="ar" dir="rtl">${n}</span></h3>${lis(l).replace('<ul>', '<ul lang="ar" dir="rtl">')}</article>` }).join('')

  /* ---- Demo in either direction ---- */
  const T = { en: { h: 'Pick a language, then deploy.', note: 'Sample data. Nothing is really deployed.', wait: 'Waiting for you', read: 'Working', dir: 'ltr' }, ar: { h: 'اختر اللغة، ثم انشر.', note: 'بيانات تجريبية. لا يُنشر أي شيء فعليًا.', wait: 'في انتظارك', read: 'يعمل الآن', dir: 'rtl' } }
  let lang = 'en', reading = false, t = .6, last = 0, dirty = true
  const wake = () => { dirty = true }
  const state = () => { $('#state').textContent = T[lang][reading ? 'read' : 'wait'] }
  const app = $('#app'), demo = I.mount({ root: app, asks: ['launch', 'repo', 'cheaper', 'safe', 'release', 'bad'], onInspect() { reading = true; state(); wake() }, onRest() { reading = false; state(); wake() } })
  function speak(l) {
    lang = l; const t = T[l]
    for (const e of [app, $('.head')]) { e.dir = t.dir; e.lang = l }
    $('#dh').textContent = t.h; $('#note').textContent = t.note; $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l)); demo.setLang(l); state()
  }
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => speak(b.dataset.lang))); $$('[data-go]').forEach(b => b.addEventListener('click', () => speak(b.dataset.go)))
  speak('en'); I.signIn()

  /* ---- Every fold on the page shares one clock ---- */
  const born = performance.now(), soft = f => { f = Math.max(0, Math.min(1, f)); return f * f * f * (f * (6 * f - 15) + 10) }
  const look = {
    hero: (t, s, c) => { const o = I.still() ? 1 : soft((s - .5) / 1.9), p = c.W <= 820; return { open: o, t, amp: I.still() ? .25 : soft((s - 1.8) / 1.2), x: .5, y: p ? .46 : c.H < 800 ? .33 : .385, size: p ? Math.min(c.W * .36, 170) : (Math.min(c.W * .265, c.H * .45)) * (c.H < 800 ? .80 : 1), spin: (1 - o) * -.5, roll: .035 * Math.sin(t * .5) * o, shadow: .10 + .22 * o } },
    agent: (t, s, c) => ({ open: c.k, t: t * 2.1, amp: 1.1, y: .5 + .05 * c.k, size: c.W * (.60 - .17 * c.k), spin: (1 - c.k) * .35, shadow: 0 }),
    shut: (t, s, c) => ({ open: 0, t, y: .52, size: c.H * .54, spin: .42 + .16 * Math.sin(t * .4), shadow: .16 }),
    open: (t, s, c) => ({ open: 1, t, y: .47, size: Math.min(c.H * .44, c.W * .37), roll: .24, shadow: .34 }),
    end: (t, s, c) => ({ open: c.k, t, amp: c.k, y: c.W <= 820 ? .43 : .50, size: Math.min(c.H * (c.W <= 820 ? .43 : .5), c.W * .38), spin: (1 - c.k) * .5, shadow: .10 + .2 * c.k }),
  }
  const inks = { open: { ground: [120, 60, 60], drop: 'rgba(158,34,14,.55)' }, shut: { drop: 'rgba(5,16,74,.6)' } }
  const folds = $$('[data-fold]').map(el => ({ el, name: el.dataset.fold, f: makeFold(el, inks[el.dataset.fold]), k: 0, seen: false }))
  const size = c => { c.W = c.el.clientWidth; c.H = c.el.clientHeight; if (c.W) c.f.size(c.W, c.H) }
  function frame(now) {
    requestAnimationFrame(frame); const still = I.still(), dt = Math.min(60, now - last) / 1000; last = now
    if (still && !dirty) return
    if (!still) t += dt; dirty = false
    for (const c of folds) {
      if (!c.seen || !c.W) continue
      const want = c.name === 'agent' ? +reading : c.name === 'end' ? 1 : 0; c.k = still ? want : c.k + (want - c.k) * (1 - Math.exp(-dt * (c.name === 'end' ? 2 : 9)))
      c.f.draw(look[c.name](t, (now - born) / 1000, c))
    }
  }
  const io = new IntersectionObserver(es => { for (const e of es) { const c = folds.find(c => c.el === e.target); c.seen = e.isIntersecting; if (!c.seen && c.name === 'end') c.k = 0 } wake() }, { threshold: 0.02 })
  const ro = new ResizeObserver(() => { folds.forEach(size); wake() }); folds.forEach(c => { size(c); io.observe(c.el); ro.observe(c.el) })
  I.motion(wake); requestAnimationFrame(frame)
}
