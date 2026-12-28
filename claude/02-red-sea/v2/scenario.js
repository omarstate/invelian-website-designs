/* One fictional company, used by every study so the designs can be compared like for like.
   Edit claude/_source/scenario.js, then run claude/_source/sync.sh to copy it into each study.

   Nawwara is an invented online grocery in Cairo with no cloud engineer. Prices are sample
   figures in Egyptian pounds at EGP 48 to the dollar. The three waste rules, the two read-only
   roles and the approval steps follow app/docs. Everything else is made up.

   Invelian.mount({ root, lang, asks, curved, onInspect, onRest })
     root needs [data-thread] and [data-prompts]. [data-map] and [data-agent] are optional. */
(function () {
  // hist is July to December 2026. x/y place an item on a wide map, px/py on a phone.
  const ITEMS = [
    { id: 'web', file: 'shop-web', group: 'production', hist: [240, 250, 270, 290, 300, 310], x: 14, y: 12, px: 17, py: 10, uses: ['api'],
      en: { name: 'Shop website', type: 'Container App', state: 'Running', about: 'This is the site your customers open. It sends orders to the orders API.' },
      ar: { name: 'موقع المتجر', type: 'تطبيق حاويات', state: 'يعمل', about: 'هذا هو الموقع الذي يفتحه عملاؤك، ويرسل الطلبات إلى واجهة الطلبات.' } },
    { id: 'reg', file: 'nawwararegistry', group: 'production', hist: [240, 240, 240, 240, 240, 240], x: 38, y: 12, px: 50, py: 10, uses: [],
      en: { name: 'App images', type: 'Container registry', state: 'In use', about: 'This keeps the packaged versions of your apps. Each release starts from here.' },
      ar: { name: 'نسخ التطبيقات', type: 'سجل حاويات', state: 'مستخدم', about: 'يحفظ النسخ المجهزة من تطبيقاتك، ويبدأ كل إصدار من هنا.' } },
    { id: 'logs', file: 'nawwara-logs', group: 'production', hist: [210, 240, 290, 340, 380, 420], x: 62, y: 12, px: 83, py: 10, uses: [], tag: true,
      en: { name: 'App logs', type: 'Log Analytics', state: 'In use', about: 'Your apps write what they do here. It costs more each month because it keeps growing.' },
      ar: { name: 'سجلات التطبيق', type: 'سجلات', state: 'مستخدم', about: 'تكتب تطبيقاتك هنا ما تفعله، وتزيد التكلفة كل شهر لأن السجلات تكبر.' } },
    { id: 'api', file: 'orders-api', group: 'production', hist: [820, 860, 930, 1010, 1080, 1150], x: 38, y: 37, px: 50, py: 33, uses: ['reg', 'logs', 'db', 'cache', 'files'],
      en: { name: 'Orders API', type: 'Container App', state: 'Running', about: 'This handles every order. It uses the database, the cart cache and the product photos.' },
      ar: { name: 'واجهة الطلبات', type: 'تطبيق حاويات', state: 'يعمل', about: 'تعالج كل طلب، وتستخدم قاعدة البيانات وذاكرة السلة وصور المنتجات.' } },
    { id: 'db', file: 'nawwara-db', group: 'production', hist: [1500, 1560, 1640, 1730, 1810, 1900], x: 14, y: 62, px: 17, py: 57, uses: [], tag: true,
      en: { name: 'Orders database', type: 'PostgreSQL', state: 'Running', about: 'This stores orders and customers. Invelian can see that it exists and what it costs, but not the rows inside.' },
      ar: { name: 'قاعدة الطلبات', type: 'PostgreSQL', state: 'تعمل', about: 'تخزّن الطلبات وبيانات العملاء. يرى Invelian وجودها وتكلفتها فقط، ولا يرى محتواها.' } },
    { id: 'cache', file: 'cart-cache', group: 'production', hist: [0, 0, 0, 0, 0, 780], x: 38, y: 62, px: 50, py: 57, uses: [],
      en: { name: 'Cart cache', type: 'Redis', state: 'Running', about: 'This keeps shopping carts fast. It first appeared on December’s bill.' },
      ar: { name: 'ذاكرة السلة', type: 'Redis', state: 'تعمل', about: 'تجعل سلة المشتريات أسرع. ظهرت لأول مرة في فاتورة ديسمبر.' } },
    { id: 'files', file: 'nawwaraphotos', group: 'production', hist: [150, 165, 185, 205, 225, 245], x: 62, y: 62, px: 83, py: 57, uses: [],
      en: { name: 'Product photos', type: 'Storage account', state: 'In use', about: 'This stores the photos in your shop. Invelian can see the account, not the files inside it.' },
      ar: { name: 'صور المنتجات', type: 'حساب تخزين', state: 'مستخدم', about: 'يخزّن صور متجرك. يرى Invelian الحساب نفسه، ولا يرى الملفات التي بداخله.' } },
    { id: 'stage', file: 'staging-01', group: 'staging', hist: [0, 0, 1450, 1450, 1450, 1450], x: 86, y: 37, px: 83, py: 33, uses: [],
      en: { name: 'Staging server', type: 'Virtual machine', state: 'On all day and night', about: 'Your team tests new versions here. It runs all day and night, even when nobody is testing.' },
      ar: { name: 'خادم الاختبار', type: 'جهاز افتراضي', state: 'يعمل ليلًا ونهارًا', about: 'يختبر فريقك الإصدارات الجديدة هنا. يعمل طوال الوقت، حتى عندما لا يختبر أحد.' } },
    { id: 'disk', file: 'backup-disk', group: 'staging', hist: [240, 240, 240, 240, 240, 240], x: 25, y: 88, px: 17, py: 85, uses: [], idle: true,
      en: { name: 'Backup disk', type: 'Disk', state: 'Not attached to any VM', about: 'No virtual machine uses this disk. You still pay for all 128 GB of it.' },
      ar: { name: 'قرص احتياطي', type: 'قرص', state: 'غير متصل بأي جهاز', about: 'لا يستخدم أي جهاز افتراضي هذا القرص، لكنك تدفع مقابل سعته كاملة: ١٢٨ جيجابايت.' } },
    { id: 'ip', file: 'test-public-ip', group: 'network', hist: [175, 175, 175, 175, 175, 175], x: 50, y: 88, px: 50, py: 85, uses: [], idle: true,
      en: { name: 'Public IP', type: 'Public IP address', state: 'Not attached to anything', about: 'This address is reserved, but nothing answers on it.' },
      ar: { name: 'عنوان IP عام', type: 'عنوان IP عام', state: 'غير متصل بأي شيء', about: 'هذا العنوان محجوز، لكن لا توجد خدمة تستخدمه.' } },
    { id: 'snap', file: 'pre-release-backup', group: 'staging', hist: [0, 0, 0, 25, 95, 95], x: 75, y: 88, px: 83, py: 85, uses: [], idle: true,
      en: { name: 'Old snapshot', type: 'Snapshot', state: '64 days old', about: 'This copy was taken 64 days ago. Invelian flags snapshots older than 30 days.' },
      ar: { name: 'لقطة قديمة', type: 'لقطة', state: 'عمرها ٦٤ يومًا', about: 'أُخذت هذه النسخة قبل ٦٤ يومًا. يشير Invelian إلى اللقطات الأقدم من ٣٠ يومًا.' } },
  ]
  for (const i of ITEMS) { i.cost = i.hist[5]; i.was = i.hist[4] }
  const by = Object.fromEntries(ITEMS.map(i => [i.id, i])), sum = (a, f = i => i.cost) => a.reduce((s, i) => s + f(i), 0)
  const total = sum(ITEMS), before = sum(ITEMS, i => i.was), idle = ITEMS.filter(i => i.idle), waste = sum(idle), all = ITEMS.map(i => i.id)
  const MONTHS = ['July', 'August', 'September', 'October', 'November', 'December'], history = MONTHS.map((m, k) => sum(ITEMS, i => i.hist[k]))

  /* Staging: EGP 1,290 is the machine, EGP 160 is its disk, which you pay for even when it is off. */
  const night = { always: by.stage.cost, hours: 60, week: 168 }; night.after = Math.round(1290 * 60 / 168) + 160; night.saves = night.always - night.after
  /* One release waiting for approval. */
  const plan = { no: 31, repo: 'nawwara/orders-api', branch: 'main', commit: '8f3c21a', title: 'Send order emails in the background', stack: 'Node 22', id: 'c41e9b2',
    adds: [{ name: 'Email worker', type: 'Container App', cost: 460 }, { name: 'Email queue', type: 'Service Bus', cost: 160 }], edits: [{ name: 'Orders API', type: 'New version', cost: 0 }] }
  plan.cost = sum(plan.adds)
  /* Startup credits. Runway counts whole months from today, then the fraction of the next one. */
  const today = new Date(2026, 11, 27), credits = 28020, expiry = new Date(2027, 5, 30)
  function runway(monthly) {
    const m = credits / monthly, w = Math.floor(m + 1e-9), d = new Date(2026, 11 + w, 27)
    d.setDate(d.getDate() + Math.round((m - w) * new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return { months: m, date: d }
  }
  const day = (d, l = 'en') => new Intl.DateTimeFormat(l === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long' }).format(d)
  const OPTIONS = [
    { id: 'now', monthly: total, en: 'Keep things as they are', ar: 'إبقاء كل شيء كما هو' },
    { id: 'clean', monthly: total - waste, en: 'Remove the three unused items', ar: 'حذف العناصر الثلاثة غير المستخدمة' },
    { id: 'night', monthly: total - waste - night.saves, en: 'Also turn staging off at night', ar: 'وإيقاف خادم الاختبار ليلًا أيضًا' },
    { id: 'release', monthly: total + plan.cost, en: 'Approve the email release', ar: 'الموافقة على إصدار البريد' },
  ].map(o => ({ ...o, ...runway(o.monthly) }))

  const nf = (n, l = 'en') => new Intl.NumberFormat(l === 'ar' ? 'ar-EG' : 'en-US').format(n)
  const money = (n, l = 'en') => l === 'ar' ? nf(n, 'ar') + ' ج.م' : 'EGP\u00a0' + nf(n)
  const opt = Object.fromEntries(OPTIONS.map(o => [o.id, o])), top3 = by.db.cost + by.stage.cost + by.api.cost

  /* What exists and what doesn't, taken from app/docs in December 2026. */
  const STATUS = [
    { id: 'now', name: 'Works today', list: ['Sign in with a Microsoft work account', 'Connect an Azure subscription, read-only', 'See every item and its 30-day cost, in US dollars', 'Flag unattached disks, unattached public IPs and snapshots over 30 days old'] },
    { id: 'next', name: 'Next', list: ['Ask questions in English or Arabic', 'Every answer shows its source and dates'] },
    { id: 'later', name: 'After that', list: ['Turn a GitHub release into a plan, priced in pounds', 'Approve that exact plan before anything changes', 'Alerts on WhatsApp and Slack'] },
    { id: 'idea', name: 'Still an idea', list: ['Forecast when startup credits run out', 'Turn staging off at night', 'Show where customer data is stored'] },
  ]

  const cost30 = 'Azure Cost Management, last 30 days. Read 10 minutes ago.', list10 = 'Azure item list. Read 10 minutes ago.'
  const TALK = {
    en: {
      reading: n => 'Reading ' + n, again: 'Ask something else', what: n => 'What is the ' + n.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()) + '?',
      costs: (m, f) => 'It costs about ' + m + ' a month. In Azure it is called ' + f + '.', src: cost30, a: 'a month', until: 'Credits last until',
      ask: {
        paying: { q: 'What am I paying for?', read: all, next: 'why', src: cost30,
          a: ['Eleven items, about ' + money(total) + ' a month. The orders database, the staging server and the orders API make up ' + money(top3) + ' of that.', 'Three of the eleven look unused.'] },
        why: { q: 'Why did December go up?', read: ['cache', 'db', 'api', 'logs', 'files', 'web'], next: 'stop', src: 'Azure Cost Management, November against the last 30 days.',
          a: ['December is ' + money(total - before) + ' higher than November. ' + money(780) + ' of that is the cart cache, which wasn’t on November’s bill.', 'The other ' + money(total - before - 780) + ' is slow growth across five items.'] },
        stop: { q: 'What could I stop paying for?', read: ['disk', 'ip', 'snap'], next: 'how', src: cost30,
          a: ['The backup disk (' + money(240) + '), the public IP (' + money(175) + ') and the old snapshot (' + money(95) + ').', 'That is about ' + money(waste) + ' a month you could save. It only counts as saved once you remove them.'] },
        how: { q: 'How did you get EGP 240?', read: ['disk'], next: 'safe', src: 'Disk size from Azure, price from your last 30 days.',
          a: ['128 GB × EGP 1.875 per GB per month = EGP 240.', 'You pay for the whole disk, however little is on it.'] },
        safe: { q: 'Is the backup disk safe to remove?', read: ['disk'], next: 'paying', card: 'review', src: list10,
          a: ['No virtual machine uses it. I can’t see who created it, or whether you have to keep it. Check these first.'] },
        night: { q: 'Does staging need to run all night?', read: ['stage'], next: 'credits', card: 'night', src: 'Machine and disk prices from your last 30 days. The hours are an example.',
          a: ['It runs 168 hours a week. A team that tests 12 hours a day, five days a week, needs 60 of them.', 'Turning it off the rest of the time could save about ' + money(night.saves) + ' a month. You would still pay for its disk.'] },
        credits: { q: 'When do our credits run out?', read: ['db', 'stage', 'api'], next: 'night', card: 'credits', src: 'Balance and expiry confirmed by you on 20 December. Costs from the last 30 days.',
          a: ['Around ' + day(opt.now.date) + ', if you keep spending ' + money(total) + ' a month. You have ' + money(credits) + ' left, and it expires on ' + day(expiry) + '.', 'After that, you pay the whole bill in cash. Your choices move the date.'] },
        data: { q: 'Where is our customer data?', read: ['db', 'logs'], next: 'paying', src: list10 + ' I read your tags, never the contents.',
          a: ['You tagged two items as holding customer data, the orders database and the app logs. Both are in UAE North, so that data is stored outside Egypt.', 'Egypt’s data protection law has rules about sending personal data abroad. Check with your lawyer whether you need a licence.'] },
        release: { q: 'What would this release change?', read: ['api', 'reg'], next: 'credits', card: 'plan', src: 'Commit ' + plan.commit + ' on ' + plan.branch + ', compared with Azure 2 minutes ago.',
          a: ['It adds two items and updates one. Nothing is deleted.', 'It would add about ' + money(plan.cost) + ' a month.'] },
        incident: { q: 'What happened last night?', read: ['api', 'logs'], next: 'release', card: 'incident', src: 'Azure Monitor and app logs, 21:30 to 22:30.',
          a: ['The orders API ran out of memory and restarted four times. It started one minute after a release.', 'It has been healthy since 21:52, when the previous version was put back.'] },
      },
      review: { title: 'Before you remove the backup disk',
        rows: [['Subscription', 'Nawwara Production'], ['Invelian can', 'Read only'], ['Possible saving', money(240) + ' a month']],
        checks: ['The owner has agreed', 'No other team needs the data', 'You don’t have to keep it for records'],
        go: 'Mark as reviewed', done: 'Reviewed. Nothing in Azure was changed.' },
      night: [['On all day and night', money(night.always)], ['12 hours, 5 days a week', money(night.after)], ['Possible saving', money(night.saves)]],
      incident: [['21:40', 'Release 7b19d04 goes live'], ['21:41', 'First restart, out of memory'], ['21:50', 'Fourth restart'], ['21:52', 'Previous version is back and healthy']],
      plan: { title: 'Plan ' + plan.no, rows: [['Write access', 'Production group only, one hour'], ['Checks', '14 of 14 passed'], ['Approver', 'Salma, co-founder']], go: 'Approve plan ' + plan.no, no: 'Reject',
        yes: 'Approved in this demo. A real approval covers this exact plan and nothing else.', nope: 'Rejected. Nothing in Azure was changed.' },
    },
    ar: {
      reading: n => 'جارٍ قراءة ' + n, again: 'اسأل سؤالًا آخر', what: n => 'ما هو ' + n + '؟',
      costs: (m, f) => 'التكلفة نحو ' + m + ' شهريًا. الاسم في Azure هو \u2066' + f + '\u2069.', src: 'تكاليف Azure لآخر ٣٠ يومًا. قُرئت قبل ١٠ دقائق.', a: 'شهريًا', until: 'يكفي الرصيد حتى',
      ask: {
        paying: { q: 'ما الذي أدفع مقابله؟', read: all, next: 'why', src: 'تكاليف Azure لآخر ٣٠ يومًا. قُرئت قبل ١٠ دقائق.',
          a: ['أحد عشر عنصرًا بتكلفة تقارب ' + money(total, 'ar') + ' شهريًا. قاعدة الطلبات وخادم الاختبار وواجهة الطلبات تمثل ' + money(top3, 'ar') + ' منها.', 'ثلاثة من العناصر تبدو غير مستخدمة.'] },
        why: { q: 'لماذا زادت فاتورة ديسمبر؟', read: ['cache', 'db', 'api', 'logs', 'files', 'web'], next: 'stop', src: 'تكاليف Azure: نوفمبر مقارنة بآخر ٣٠ يومًا.',
          a: ['زادت فاتورة ديسمبر بمقدار ' + money(total - before, 'ar') + ' عن نوفمبر، منها ' + money(780, 'ar') + ' لذاكرة السلة التي لم تكن في فاتورة نوفمبر.', 'أما الباقي، وهو ' + money(total - before - 780, 'ar') + '، فهو زيادة بطيئة في خمسة عناصر.'] },
        stop: { q: 'ما الذي يمكنني التوقف عن دفعه؟', read: ['disk', 'ip', 'snap'], next: 'how', src: 'تكاليف Azure لآخر ٣٠ يومًا. قُرئت قبل ١٠ دقائق.',
          a: ['القرص الاحتياطي (' + money(240, 'ar') + ') وعنوان IP العام (' + money(175, 'ar') + ') واللقطة القديمة (' + money(95, 'ar') + ').', 'أي نحو ' + money(waste, 'ar') + ' شهريًا يمكنك توفيرها. ولا يتحقق التوفير إلا بعد حذفها.'] },
        how: { q: 'كيف حسبت ٢٤٠ ج.م؟', read: ['disk'], next: 'safe', src: 'حجم القرص من Azure، والسعر من آخر ٣٠ يومًا.',
          a: ['١٢٨ جيجابايت × ١٫٨٧٥ ج.م لكل جيجابايت شهريًا = ٢٤٠ ج.م.', 'تدفع مقابل القرص كاملًا مهما كان المستخدم منه قليلًا.'] },
        safe: { q: 'هل حذف القرص الاحتياطي آمن؟', read: ['disk'], next: 'paying', card: 'review', src: 'قائمة عناصر Azure. قُرئت قبل ١٠ دقائق.',
          a: ['لا يستخدمه أي جهاز افتراضي. لكن لا يمكنني معرفة من أنشأه، أو هل يجب الاحتفاظ به. تأكد من هذه النقاط أولًا.'] },
        credits: { q: 'متى ينتهي رصيدنا المجاني؟', read: ['db', 'stage', 'api'], next: 'stop', card: 'credits', src: 'أكدتَ الرصيد وتاريخ الانتهاء في ٢٠ ديسمبر. التكاليف من آخر ٣٠ يومًا.',
          a: ['في ' + day(opt.now.date, 'ar') + ' تقريبًا، إذا استمر الإنفاق عند ' + money(total, 'ar') + ' شهريًا. المتبقي ' + money(credits, 'ar') + '، وينتهي في ' + day(expiry, 'ar') + '.', 'بعد ذلك تدفع الفاتورة كاملة نقدًا. وقراراتك هي التي تغيّر الموعد.'] },
      },
      review: { title: 'قبل حذف القرص الاحتياطي',
        rows: [['الاشتراك', 'Nawwara Production'], ['صلاحية Invelian', 'قراءة فقط'], ['توفير محتمل', money(240, 'ar') + ' شهريًا']],
        checks: ['وافق مالك القرص', 'لا يحتاج أي فريق آخر إلى البيانات', 'لا يلزم الاحتفاظ به للسجلات'],
        go: 'تمت المراجعة', done: 'تمت المراجعة. لم يتغير أي شيء في Azure.' },
    },
  }

  const cyl = '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>'
  const ICONS = {
    web: '<rect x="3" y="4.500" width="18" height="15" rx="1.500"/><path d="M3 9h18M6.500 6.800h.01M9 6.800h.01"/>', reg: '<path d="m12 3 9 4.500-9 4.500-9-4.500zM3 12l9 4.500 9-4.500M3 16.500 12 21l9-4.500"/>',
    logs: '<path d="M5 3h10l4 4v14H5zM8.500 11h7M8.500 14.500h7M8.500 18h4"/>', api: '<path d="M8 6 3 12l5 6M16 6l5 6-5 6M13.500 4l-3 16"/>', db: cyl,
    cache: '<path d="M13 3 5 13.500h6L10 21l8-10.500h-6z"/>', files: '<rect x="3" y="5" width="18" height="14" rx="1.500"/><circle cx="8.500" cy="10" r="1.600"/><path d="m4 18 5.500-5 3.500 3 3-2.500 5 4.500"/>',
    stage: '<rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M9 20h6M12 16v4"/>', disk: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.500"/><path d="m14 14 3.500 3.500"/>',
    ip: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 2.600 4 5.700 4 9s-1 6.400-4 9c-3-2.600-4-5.700-4-9s1-6.400 4-9z"/>', snap: '<path d="M4 8h3l1.500-2.500h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  }
  const icon = (id, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICONS[id]}</svg>`
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b }
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off'
  const narrow = matchMedia('(max-width:820px)')

  function mount({ root, lang = 'en', curved = false, asks, onInspect, onRest }) {
    const thread = root.querySelector('[data-thread]'), prompts = root.querySelector('[data-prompts]')
    const map = root.querySelector('[data-map]'), agent = root.querySelector('[data-agent]')
    let run = 0, t = TALK[lang]
    const keys = () => (asks || ['paying', 'why', 'stop', 'safe']).filter(k => t.ask[k])
    const flip = x => lang === 'ar' ? 100 - x : x, X = i => flip(narrow.matches ? i.px : i.x), Y = i => narrow.matches ? i.py : i.y
    const wait = ms => new Promise(r => setTimeout(r, still() ? 0 : ms))
    thread.setAttribute('aria-live', 'polite'); thread.tabIndex = -1; thread.style.outline = 'none'
    // The control someone just used disappears, so keep keyboard focus in the conversation.
    const held = () => prompts.contains(document.activeElement) || thread.contains(document.activeElement)
    const nodes = () => map ? [...map.querySelectorAll('.node')] : []

    function drawMap() {
      if (!map) return
      map.querySelectorAll('.node,.wires').forEach(n => n.remove())
      const wires = ITEMS.flatMap(i => i.uses.map(u => {
        const b = by[u], x = X(i), y = Y(i), x2 = X(b), y2 = Y(b), mid = (y + y2) / 2, k = (y2 - y) * .5
        return `<path d="${curved ? `M${x} ${y}C${x} ${y + k} ${x2} ${y2 - k} ${x2} ${y2}` : `M${x} ${y}V${mid}H${x2}V${y2}`}" vector-effect="non-scaling-stroke" data-to="${u}" data-from="${i.id}"/>`
      })).join('')
      map.insertAdjacentHTML('afterbegin', `<svg class="wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${wires}</svg>`)
      for (const i of ITEMS) {
        const b = btn('node' + (i.idle ? ' idle' : ''), null, () => about(i.id))
        b.dataset.id = i.id; b.style.left = X(i) + '%'; b.style.top = Y(i) + '%'; b.innerHTML = icon(i.id)
        b.append(el('strong', '', i[lang].name), el('small', '', i[lang].state), el('span', 'cost', money(i.cost, lang))); map.append(b)
      }
    }
    function look(id) {
      nodes().forEach(n => n.classList.toggle('now', n.dataset.id === id))
      if (agent) { agent.style.left = X(by[id]) + '%'; agent.style.top = Y(by[id]) + '%'; agent.classList.add('out') }
      onInspect && onInspect(id, map && map.querySelector(`[data-id="${id}"]`))
    }
    function rest(ids, key) {
      nodes().forEach(n => { n.classList.remove('now'); n.classList.toggle('on', ids.length < 11 && ids.includes(n.dataset.id)) })
      agent && agent.classList.remove('out'); onRest && onRest(ids, key)
    }
    async function say(q, ids, lines, src, key, after) {
      const me = ++run, keep = held()
      prompts.hidden = true; thread.replaceChildren(el('p', 'q', q)); if (keep) thread.focus({ preventScroll: true })
      nodes().forEach(n => n.classList.remove('on'))
      const s = el('p', 'reading'); thread.append(s)
      for (const id of ids) { s.textContent = t.reading(by[id][lang].name); look(id); await wait(ids.length > 6 ? 230 : ids.length > 3 ? 380 : 620); if (me !== run) return }
      s.remove(); rest(ids, key)
      for (const l of lines) { thread.append(el('p', 'a', l)); await wait(140); if (me !== run) return }
      after && after(); src && thread.append(el('p', 'src', src)); const f = thread.querySelector(':scope>.row'); f && thread.append(f)
    }
    function follow(key) {
      const row = el('div', 'row'), k = t.ask[key] ? key : 'paying'
      row.append(btn('next', t.ask[k].q, () => ask(k)), btn('more', t.again, () => { run++; menu() })); thread.append(row)
    }
    const defs = rows => { const dl = el('dl'); for (const [k, v] of rows) { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); dl.append(d) } return dl }
    const settle = (row, text, next) => { row.replaceWith(el('p', 'done', text)); thread.focus({ preventScroll: true }); follow(next) }
    const cards = {
      review(next) {
        const r = t.review, box = el('div', 'review'); box.append(el('h4', '', r.title), defs(r.rows))
        const go = btn('go', r.go, () => { boxes.forEach(b => { b.disabled = true }); settle(go, r.done, next) }); go.disabled = true
        const boxes = r.checks.map((c, i) => {
          const l = el('label'), x = el('input'); x.type = 'checkbox'; x.id = 'check-' + i; x.onchange = () => { go.disabled = !boxes.every(b => b.checked) }
          l.append(x, el('span', '', c)); box.append(l); return x
        })
        box.append(go); thread.append(box)
      },
      plan(next) {
        const p = t.plan, box = el('div', 'review plan'), ul = el('ul', 'diff'); box.append(el('h4', '', p.title))
        for (const [cls, sign, list] of [['add', '+', plan.adds], ['edit', '~', plan.edits]]) for (const i of list) {
          const li = el('li', cls), b = el('b', '', i.name); b.append(el('small', '', i.type)); li.append(el('i', '', sign), b, el('span', '', i.cost ? '+' + money(i.cost) : 'No extra cost')); ul.append(li)
        }
        const row = el('div', 'row'); row.append(btn('go', p.go, () => settle(row, p.yes, next)), btn('more', p.no, () => settle(row, p.nope, next)))
        box.append(ul, defs(p.rows), row); thread.append(box)
      },
      night() { const b = el('div', 'review facts'); b.append(defs(t.night)); thread.append(b) },
      incident() { const b = el('div', 'review facts times'); b.append(defs(t.incident)); thread.append(b) },
      credits() { const b = el('div', 'review facts'); b.append(el('h4', '', t.until), defs(OPTIONS.map(o => [o[lang], day(o.date, lang)]))); thread.append(b) },
    }
    const ask = key => { const k = t.ask[key]; return say(k.q, k.read, k.a, k.src, key, () => { k.card && cards[k.card](k.next); k.card === 'review' || k.card === 'plan' || follow(k.next) }) }
    const about = id => { const i = by[id]; return say(t.what(i[lang].name), [id], [i[lang].about, t.costs(money(i.cost, lang), i.file)], t.src, null, () => follow(i.idle ? 'stop' : 'why')) }
    function menu() {
      const keep = held(); thread.replaceChildren(); prompts.hidden = false; rest([])
      prompts.replaceChildren(...keys().map(k => btn('', t.ask[k].q, () => ask(k)))); if (keep) prompts.firstChild.focus({ preventScroll: true })
    }
    narrow.addEventListener('change', drawMap); drawMap(); menu()
    return { ask, about, menu, setLang(l) { run++; lang = l; t = TALK[l]; drawMap(); menu() } }
  }

  /* Pause control: any [data-pause] button toggles <html data-motion="off">. */
  function motion(onChange) {
    const root = document.documentElement, all = () => document.querySelectorAll('[data-pause]')
    let off = matchMedia('(prefers-reduced-motion: reduce)').matches
    const set = () => {
      root.dataset.motion = off ? 'off' : 'on'
      all().forEach(b => { b.setAttribute('aria-pressed', off); b.textContent = off ? (b.dataset.play || 'Play motion') : (b.dataset.stop || 'Pause motion') })
      onChange && onChange(off)
    }
    all().forEach(b => { b.addEventListener('click', () => { off = !off; set() }) }); set()
    return () => off
  }
  /* Sign-in is not part of a prototype, so say so instead of leaving a dead button. */
  function signIn() {
    document.querySelectorAll('[data-signin]').forEach(b => b.addEventListener('click', () => { const n = b.parentElement.querySelector('[data-signin-note]'); if (n) n.hidden = false }))
  }

  window.Invelian = { ITEMS, by, total, before, waste, idle, MONTHS, history, night, plan, credits, expiry, today, runway, OPTIONS, opt, STATUS, TALK, day, nf, money, icon, mount, motion, signIn, still, el }
})()
