/* One fictional company, used by every study so the designs can be compared like for like.
   Edit claude/_source/scenario.js, then run claude/_source/sync.sh to copy it into each study.

   The story: Nawwara, an invented online grocery in Cairo with no cloud engineer, puts its app in
   its own Azure account through Invelian. Six agents do the work and a person approves it.
   Prices are sample figures in Egyptian pounds. The approval rules follow app/docs/INVELIAN-PLAN.md.
   The six agent names are a design suggestion: the docs describe the jobs, not the names.

   An item marked `extra` is one the Plan agent says can wait until after launch.

   Invelian.mount({ root, lang, asks, curved, onInspect, onRest })
     root needs [data-thread] and [data-prompts]. [data-map] and [data-agent] are optional. */
(function () {
  // x/y place an item on a wide map, px/py on a phone.
  const ITEMS = [
    { id: 'web', file: 'shop-web', cost: 310, x: 14, y: 12, px: 17, py: 10, uses: ['api'], from: 'apps/web/next.config.js',
      en: { name: 'Shop website', type: 'Container App', about: 'This is the Next.js site your customers open. It turns itself down when nobody is visiting.' },
      ar: { name: 'موقع المتجر', type: 'تطبيق حاويات', about: 'هذا هو موقع Next.js الذي يفتحه عملاؤك، ويقلل استهلاكه عندما لا يزوره أحد.' } },
    { id: 'reg', file: 'nawwararegistry', cost: 240, x: 38, y: 12, px: 50, py: 10, uses: [], from: 'added for every app',
      en: { name: 'App versions', type: 'Container registry', about: 'This keeps a packaged copy of every version you release, so you can go back to an earlier one.' },
      ar: { name: 'نسخ التطبيق', type: 'سجل حاويات', about: 'يحفظ نسخة جاهزة من كل إصدار تنشره، حتى تتمكن من الرجوع إلى إصدار سابق.' } },
    { id: 'logs', file: 'nawwara-logs', cost: 420, x: 62, y: 12, px: 83, py: 10, uses: [], from: 'added for every app',
      en: { name: 'App logs', type: 'Log Analytics', about: 'Your app writes what it does here. The Watch agent reads it when something goes wrong.' },
      ar: { name: 'سجلات التطبيق', type: 'سجلات', about: 'يكتب تطبيقك هنا ما يفعله، ويقرؤه وكيل المراقبة عند حدوث مشكلة.' } },
    { id: 'api', file: 'orders-api', cost: 1150, x: 38, y: 37, px: 17, py: 33, uses: ['reg', 'logs', 'db', 'files', 'cache', 'queue'], from: 'apps/api/server.js',
      en: { name: 'Orders API', type: 'Container App', about: 'This is your Node 22 code. It handles every order, and Azure adds copies of it when the shop gets busy.' },
      ar: { name: 'واجهة الطلبات', type: 'تطبيق حاويات', about: 'هذا هو كود Node 22 الخاص بك. يعالج كل طلب، ويضيف Azure نسخًا منه عندما يزدحم المتجر.' } },
    { id: 'queue', file: 'email-queue', cost: 160, x: 62, y: 37, px: 50, py: 33, uses: ['worker'], from: 'apps/api/jobs/email.js',
      en: { name: 'Email queue', type: 'Service Bus', about: 'This holds emails until the worker is free, so a busy hour never loses one.' },
      ar: { name: 'قائمة انتظار البريد', type: 'Service Bus', about: 'تحتفظ بالرسائل حتى يتفرغ عامل البريد، فلا تضيع رسالة في ساعات الازدحام.' } },
    { id: 'worker', file: 'email-worker', cost: 460, x: 86, y: 37, px: 83, py: 33, uses: [], from: 'apps/api/jobs/email.js',
      en: { name: 'Email worker', type: 'Container App', about: 'This sends order emails in the background, so customers don’t wait for them at checkout.' },
      ar: { name: 'عامل البريد', type: 'تطبيق حاويات', about: 'يرسل رسائل الطلبات في الخلفية، فلا ينتظرها العميل عند الدفع.' } },
    { id: 'db', file: 'nawwara-db', cost: 1900, x: 14, y: 62, px: 17, py: 57, uses: ['backup'], from: 'apps/api/migrations/',
      en: { name: 'Orders database', type: 'PostgreSQL', about: 'This stores orders and customers. It is private, backed up every day, and the agents can’t read the rows inside.' },
      ar: { name: 'قاعدة الطلبات', type: 'PostgreSQL', about: 'تخزّن الطلبات وبيانات العملاء. هي خاصة، ولها نسخة احتياطية يومية، ولا يستطيع الوكلاء قراءة محتواها.' } },
    { id: 'files', file: 'nawwaraphotos', cost: 245, x: 38, y: 62, px: 50, py: 57, uses: [], from: 'apps/web/app/upload/route.ts',
      en: { name: 'Product photos', type: 'Storage account', about: 'This stores the photos your team uploads. The agents can see that it exists, not the files inside it.' },
      ar: { name: 'صور المنتجات', type: 'حساب تخزين', about: 'يخزّن الصور التي يرفعها فريقك. يرى الوكلاء وجوده فقط، ولا يرون الملفات التي بداخله.' } },
    { id: 'cache', file: 'cart-cache', cost: 780, x: 62, y: 62, px: 83, py: 57, uses: [], extra: true, from: 'redis in package.json', when: 'Add it when pages feel slow at busy times.',
      en: { name: 'Cart cache', type: 'Redis', about: 'This keeps shopping carts fast. Your code can use it, but it works without it, so it can wait.' },
      ar: { name: 'ذاكرة السلة', type: 'Redis', about: 'تجعل سلة المشتريات أسرع. يعمل الكود من دونها، لذلك يمكن تأجيلها.' } },
    { id: 'stage', file: 'nawwara-test', cost: 620, x: 62, y: 88, px: 50, py: 85, uses: [], extra: true, from: 'suggested by the Plan agent', when: 'Add it when a second person starts pushing code.',
      en: { name: 'Test copy', type: 'Second copy of the app', about: 'This is a smaller copy of the shop where your team can try a change before customers see it.' },
      ar: { name: 'نسخة الاختبار', type: 'نسخة ثانية من التطبيق', about: 'نسخة أصغر من المتجر يجرّب فيها فريقك أي تغيير قبل أن يراه العملاء.' } },
    { id: 'backup', file: 'long-backups', cost: 190, x: 14, y: 88, px: 17, py: 85, uses: [], extra: true, from: 'suggested by the Plan agent', when: 'Add it before your accountant needs last month’s orders.',
      en: { name: 'Long backups', type: 'Backup storage', about: 'This keeps 35 days of database backups. The database already keeps seven.' },
      ar: { name: 'نسخ احتياطية أطول', type: 'تخزين احتياطي', about: 'تحفظ نسخ قاعدة البيانات لمدة ٣٥ يومًا، بينما تحفظ القاعدة نفسها سبعة أيام.' } },
  ]
  const by = Object.fromEntries(ITEMS.map(i => [i.id, i])), sum = a => a.reduce((s, i) => s + i.cost, 0), ids = a => a.map(i => i.id)
  const extras = ITEMS.filter(i => i.extra), launch = ITEMS.filter(i => !i.extra), total = sum(ITEMS), core = sum(launch), later = sum(extras), all = ids(ITEMS)
  const BUILD = ['reg', 'logs', 'db', 'files', 'queue', 'api', 'worker', 'web', 'cache', 'stage', 'backup']    // the order Azure can create them in

  /* Six agents. Prices, checks and the build itself come from fixed code, not from a model. */
  const AGENTS = [
    { id: 'code', name: 'Code agent', ar: 'وكيل الكود', job: 'Reads your repository', does: 'Finds the frameworks, the database, the background jobs and every setting your app expects.', did: 'Read 214 files. Found a Next.js site, a Node 22 API, a PostgreSQL database and an email job.', cant: 'Can’t change your code' },
    { id: 'plan', name: 'Plan agent', ar: 'وكيل الخطة', job: 'Chooses the parts', does: 'Matches what your app needs to tested blocks, connects them and says which ones can wait.', did: 'Eight parts to launch with. Three more that can wait.', cant: 'Can’t invent a part' },
    { id: 'cost', name: 'Cost agent', ar: 'وكيل التكلفة', job: 'Prices every choice', does: 'Shows the monthly cost before you approve, and finds a smaller option when you ask for one.', did: 'EGP 4,885 a month for eight parts. EGP 6,475 for all eleven.', cant: 'Can’t make up a price' },
    { id: 'safety', name: 'Safety agent', ar: 'وكيل الأمان', job: 'Explains the checks', does: 'Tells you in plain words which of the fixed rules a plan broke, and what fixes it.', did: 'One of 14 rules failed because the database was open to the internet. It’s private now.', cant: 'Can’t skip a rule' },
    { id: 'release', name: 'Release agent', ar: 'وكيل النشر', job: 'Takes it live', does: 'Follows the plan you approved, checks the new version is healthy, then sends customers to it.', did: 'Live 25 minutes after Salma approved. Three of three health checks passed.', cant: 'Can’t start without you' },
    { id: 'watch', name: 'Watch agent', ar: 'وكيل المراقبة', job: 'Stays after launch', does: 'Reads logs and health checks, finds the likely cause of a problem and writes a fix for you to approve.', did: 'Release 12 ran out of memory in its first minute. Customers never saw it.', cant: 'Can’t apply its own fix' },
  ]
  const agent = Object.fromEntries(AGENTS.map(a => [a.id, a]))

  const plan = { no: 1, repo: 'nawwara/shop', branch: 'main', commit: '8f3c21a', id: 'c41e9b2', url: 'shop.nawwara.example', title: 'First launch', region: 'UAE North' }
  /* From an empty Azure account to a working shop, Sunday 27 December. */
  const LAUNCH = [
    ['14:02', 'You connect the repository', 'Salma picks nawwara/shop and the main branch.', 'you'],
    ['14:03', 'The Code agent reads it', '214 files. A Next.js site, a Node 22 API, PostgreSQL migrations, photo uploads and an email job.', 'code'],
    ['14:05', 'It asks for two settings', 'The payment key and the email password. Salma puts them in her own Key Vault. The agents see their names, never their values.', 'you'],
    ['14:08', 'The Plan agent chooses eight parts', 'It also lists three that can wait, and says when to add each one.', 'plan'],
    ['14:09', 'The Cost agent prices them', 'EGP 4,885 a month, from Azure’s own price list.', 'cost'],
    ['14:10', 'Fourteen rules check the plan', 'One fails: the database is open to the internet. The plan is corrected and all 14 pass.', 'safety'],
    ['14:31', 'You approve plan 1', 'Salma reads what gets built, what it costs and what the agents may touch.', 'you'],
    ['14:32', 'The Release agent starts building', 'In one resource group, in Nawwara’s own Azure account. Every step is logged.', 'release'],
    ['14:49', 'The database is ready', 'It’s the slowest part. The other seven were waiting for it.', 'release'],
    ['14:56', 'The shop is live', 'Three of three health checks pass, and shop.nawwara.example opens to customers.', 'release'],
  ]
  /* The month after launch. Release 12 never reached customers. */
  const RELEASES = [
    [1, '27 December', 'First launch', '8f3c21a'], [2, '29 December', 'Faster product search', '2b7e0c4'], [3, '31 December', 'Checkout in Arabic', 'a95d1f8'], [4, '3 January', 'Delivery slots', '61c40be'],
    [5, '5 January', 'Discount codes', 'e07a392'], [6, '6 January', 'Correct tax on receipts', '3fd8b15'], [7, '10 January', 'New product page', 'c2264ea'], [8, '12 January', 'Saved addresses', '9ab03d7'],
    [9, '14 January', 'Low stock warnings', '47e1c60'], [10, '17 January', 'Order again in one tap', 'd8350fa'], [11, '19 January', 'Loyalty points', '1c9f7b2'], [12, '21 January', 'Search as you type', '7b19d04'],
  ].map(([no, date, title, commit]) => ({ no, date, title, commit, bad: no === 12 }))

  /* Other apps, priced from the same blocks. */
  const BLOCK = { web: 310, api: 1150, worker: 460, db: 1900, cache: 780, files: 245, queue: 160 }
  const EXAMPLES = [
    { id: 'clinic', name: 'A clinic’s booking site', stack: 'Laravel', parts: ['web', 'db', 'cache', 'files'], who: 'safety', moment: 'The first plan left patient files public. The Safety agent stopped it and explained why.' },
    { id: 'routes', name: 'A delivery route planner', stack: 'Python and Celery', parts: ['web', 'db', 'queue', 'worker'], who: 'code', moment: 'The Code agent found a nightly job in tasks.py that nobody had mentioned.' },
    { id: 'school', name: 'A school fees portal', stack: 'Next.js', parts: ['web', 'db', 'files'], who: 'cost', moment: 'The Cost agent suggested a smaller database until term starts.' },
    { id: 'desk', name: 'A support desk', stack: 'Node 22', parts: ['api', 'db', 'cache', 'queue', 'worker'], who: 'plan', moment: 'The Plan agent split the slow email job from the site, so replies load at once.' },
  ].map(e => ({ ...e, cost: e.parts.reduce((s, p) => s + BLOCK[p], 0) }))

  /* Test copy: EGP 540 is running time, EGP 80 is storage you pay for even while it sleeps. */
  const night = { always: by.stage.cost, hours: 60, week: 168 }; night.after = Math.round(540 * 60 / 168) + 80; night.saves = night.always - night.after
  const sale = { cost: 350 }, small = { saves: 600 }
  /* Startup credits. Runway counts whole months from today, then the fraction of the next one. */
  const today = new Date(2026, 11, 27), credits = 28020, expiry = new Date(2027, 7, 31)
  function runway(monthly) {
    const m = credits / monthly, w = Math.floor(m + 1e-9), d = new Date(2026, 11 + w, 27)
    d.setDate(d.getDate() + Math.round((m - w) * new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return { months: m, date: d }
  }
  const day = (d, l = 'en') => new Intl.DateTimeFormat(l === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long' }).format(d)
  const OPTIONS = [
    { id: 'small', monthly: core - small.saves, en: 'Eight parts, smaller database', ar: 'ثمانية أجزاء وقاعدة بيانات أصغر' },
    { id: 'now', monthly: core, en: 'Eight parts, as planned', ar: 'ثمانية أجزاء كما في الخطة' },
    { id: 'all', monthly: total, en: 'All eleven parts', ar: 'الأجزاء الأحد عشر كلها' },
    { id: 'busy', monthly: total + sale.cost, en: 'All eleven, and busy every Friday', ar: 'الأحد عشر كلها مع ازدحام كل جمعة' },
  ].map(o => ({ ...o, ...runway(o.monthly) }))

  const nf = (n, l = 'en') => new Intl.NumberFormat(l === 'ar' ? 'ar-EG' : 'en-US').format(n)
  const money = (n, l = 'en') => l === 'ar' ? nf(n, 'ar') + ' ج.م' : 'EGP\u00a0' + nf(n)
  const opt = Object.fromEntries(OPTIONS.map(o => [o.id, o]))

  /* What exists and what doesn't, taken from app/docs in December 2026. */
  const STATUS = [
    { id: 'now', name: 'Works today', list: ['Sign in with a Microsoft work account', 'Connect your Azure account, read-only', 'See every item in it and what it costs'] },
    { id: 'next', name: 'Next', list: ['Ask questions in English or Arabic', 'Every answer shows its source and dates'] },
    { id: 'later', name: 'After that', list: ['Connect a GitHub repository and get a priced plan', 'Approve that exact plan, then deploy it', 'Health checks, alerts and a way back'] },
    { id: 'idea', name: 'Still an idea', list: ['Work out how long startup credits last', 'Put test copies to sleep at night', 'Prepare for a busy day in advance'] },
  ]

  const repoSrc = 'Repository ' + plan.repo + ', commit ' + plan.commit + '. Prices from Azure’s price list.'
  const TALK = {
    en: {
      reading: n => 'Looking at ' + n, crew: a => a.name, building: n => 'Building ' + n, live: 'Live', again: 'Ask something else', what: n => 'What is the ' + n.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()) + ' for?',
      costs: (m, f) => 'It costs about ' + m + ' a month. In Azure it is called ' + f + '.', src: repoSrc, until: 'Credits last until',
      ask: {
        launch: { q: 'Deploy my app from GitHub', card: 'launch', next: 'release', src: repoSrc,
          crew: [['code', ['web', 'api', 'worker'], 'It’s a Next.js site and a Node 22 API. It needs PostgreSQL, stores photos and sends emails.'], ['plan', ['db', 'files', 'queue', 'reg', 'logs'], 'That takes eight parts. Three more would help later.'],
            ['cost', ['cache', 'stage', 'backup'], 'Eight parts cost about ' + money(core) + ' a month. The other three would add ' + money(later) + '.'], ['safety', ['db'], 'The database was open to the internet. I closed it, and all 14 checks pass.']], a: [] },
        repo: { q: 'What did you find in our code?', card: 'found', next: 'launch', src: '214 files in ' + plan.repo + ', commit ' + plan.commit + '.',
          crew: [['code', ['web', 'api', 'db', 'files', 'worker'], 'Two apps in one repository, and five things they depend on.']], a: ['Two settings in .env.example have no value: the payment key and the email password. You add those yourself. I only see their names.'] },
        cheaper: { q: 'Can we start smaller?', card: 'cheaper', next: 'credits', src: 'Azure’s price list, UAE North.',
          crew: [['cost', ['cache', 'stage', 'backup', 'db'], 'Yes. Three parts can wait, and the database can start one size down.']], a: ['The smaller database is enough for about 300 orders a day. Moving up later takes a few minutes and needs your approval.'] },
        safe: { q: 'What can the agents touch?', card: 'touch', next: 'launch', src: 'The rules for plan 1.',
          crew: [['safety', ['api', 'db', 'files'], 'Before you approve, nothing. They only read.']], a: ['After you approve, they can write in one resource group, for one hour, and only what the plan says.'] },
        release: { q: 'Ship the new delivery slots', card: 'plan', next: 'bad', src: 'Commit 61c40be on main, compared with what is live now.',
          crew: [['code', ['web', 'api'], 'Four files changed. The API needs one new table.'], ['plan', ['db'], 'No new parts. I’ll add the table first, then the new version.'], ['cost', ['api'], 'The monthly cost stays the same.']], a: [] },
        bad: { q: 'What if a release breaks?', card: 'incident', next: 'busy', src: 'Health checks and app logs, 21 January, 21:30 to 22:00.',
          crew: [['watch', ['api', 'logs', 'db'], 'This happened with release 12. Customers never saw it.']], a: ['The new search loaded every product at once and ran out of memory. I can load 50 at a time, or add memory for EGP 95 a month. You choose.'] },
        busy: { q: 'Can we handle a big sale on Friday?', card: 'busy', next: 'credits', src: 'Order numbers from your last four Fridays.',
          crew: [['watch', ['api', 'db'], 'Last Friday you peaked at 40 orders a minute. The API was at 70% of its limit.'], ['plan', ['api', 'cache'], 'I’d run six copies of the API instead of two, and add the cart cache.']], a: ['The extra copies start on Thursday at 6 p.m. and stop on Saturday at 2 a.m. Nothing runs until you approve it.'] },
        credits: { q: 'How long will our credits last?', card: 'credits', next: 'cheaper', src: 'You confirmed the balance on 20 December. Prices from Azure’s price list.',
          crew: [['cost', ['db', 'api', 'cache'], 'Until about ' + day(opt.now.date) + ', if you launch with eight parts.']], a: ['You have ' + money(credits) + ' left, and it expires on ' + day(expiry) + '. What you deploy moves the date.'] },
        night: { q: 'Does the test copy need to run all night?', card: 'night', next: 'busy', src: 'Azure’s price list. The working hours are an example.',
          crew: [['cost', ['stage'], 'No. It’s on for 168 hours a week, and a team that tests 12 hours a day needs 60.']], a: ['Putting it to sleep outside those hours could save about ' + money(night.saves) + ' a month.'] },
        data: { q: 'Where will our customer data live?', next: 'safe', src: 'Plan 1. The agents read settings, never the contents.',
          crew: [['safety', ['db', 'files', 'backup'], 'In your own Azure account, in UAE North. Azure has no region in Egypt.']], a: ['Egypt’s data protection law has rules about sending personal data abroad. Check with your lawyer whether you need a licence.'] },
      },
      found: [['next.config.js', 'Shop website'], ['server.js', 'Orders API, port 3000'], ['migrations/', 'PostgreSQL database'], ['upload/route.ts', 'Photo storage'], ['jobs/email.js', 'Worker and queue'], ['.env.example', '9 settings, 2 missing']],
      cheaper: [['All eleven parts', money(total)], ['The eight you need', money(core)], ['With a smaller database', money(core - small.saves)]],
      touch: [['Your code', 'Read only'], ['Your Azure account', 'One group, one hour'], ['Passwords and keys', 'Names only'], ['Rows in your database', 'Never'], ['Deleting anything', 'You type its name']],
      night: [['On all week', money(night.always)], ['12 hours, 5 days a week', money(night.after)], ['Possible saving', money(night.saves)]],
      busy: [['Copies of the API', '2 to 6'], ['From', 'Thursday, 6 p.m.'], ['Until', 'Saturday, 2 a.m.'], ['Extra cost, if every Friday', money(sale.cost) + ' a month']],
      incident: [['21:40', 'Release 12 starts next to release 11'], ['21:41', 'It runs out of memory and fails its check'], ['21:41', 'Customers stay on release 11'], ['21:44', 'The Watch agent finds the cause'], ['21:46', 'Two fixes are ready for you to read']],
      launch: { title: 'Plan 1, first launch', pick: ['Eight parts now', 'All eleven parts'], cost: 'Cost a month', until: 'Credits last until', rows: [['Goes into', 'Your Azure, UAE North'], ['Checks', '14 of 14 passed'], ['Deletes', 'Nothing']], go: 'Approve and deploy', no: 'Not yet',
        yes: 'Live at ' + plan.url + '. All three health checks pass.', fine: 'This is a demo, so nothing was really deployed.', nope: 'Nothing was built. The plan stays here until you’re ready.' },
      plan: { title: 'Release 4, delivery slots', list: [['~', 'Orders database', 'One new table', 'EGP 0'], ['~', 'Orders API', 'New version', 'EGP 0'], ['~', 'Shop website', 'New version', 'EGP 0']], rows: [['Checks', '14 of 14 passed'], ['If it fails', 'Customers stay on release 3']], go: 'Approve release 4', no: 'Not yet',
        yes: 'Release 4 is live, and release 3 is kept in case you need it.', nope: 'Not shipped. Customers still see release 3.' },
    },
    ar: {
      reading: n => 'يراجع ' + n, crew: a => a.ar, building: n => 'جارٍ إنشاء ' + n, live: 'يعمل', again: 'اسأل سؤالًا آخر', what: n => 'ما فائدة ' + n + '؟',
      costs: (m, f) => 'التكلفة نحو ' + m + ' شهريًا. الاسم في Azure هو \u2066' + f + '\u2069.', src: 'المستودع \u2066' + plan.repo + '\u2069. الأسعار من قائمة أسعار Azure.', until: 'يكفي الرصيد حتى',
      ask: {
        launch: { q: 'انشر تطبيقي من GitHub', card: 'launch', next: 'release', src: 'المستودع \u2066' + plan.repo + '\u2069. الأسعار من قائمة أسعار Azure.',
          crew: [['code', ['web', 'api', 'worker'], 'موقع Next.js وواجهة Node 22. يحتاج التطبيق إلى PostgreSQL، ويخزّن صورًا ويرسل بريدًا.'], ['plan', ['db', 'files', 'queue', 'reg', 'logs'], 'هذا يحتاج إلى ثمانية أجزاء. وهناك ثلاثة أخرى مفيدة لاحقًا.'],
            ['cost', ['cache', 'stage', 'backup'], 'تكلفة الأجزاء الثمانية نحو ' + money(core, 'ar') + ' شهريًا، والثلاثة الأخرى تضيف ' + money(later, 'ar') + '.'], ['safety', ['db'], 'كانت قاعدة البيانات مفتوحة على الإنترنت. أغلقتها، والفحوص الأربعة عشر كلها ناجحة.']], a: [] },
        repo: { q: 'ماذا وجدت في الكود؟', card: 'found', next: 'launch', src: '٢١٤ ملفًا في \u2066' + plan.repo + '\u2069.',
          crew: [['code', ['web', 'api', 'db', 'files', 'worker'], 'تطبيقان في مستودع واحد، وخمسة أشياء يعتمدان عليها.']], a: ['هناك إعدادان بلا قيمة: مفتاح الدفع وكلمة مرور البريد. تضيفهما بنفسك، ولا أرى سوى اسميهما.'] },
        cheaper: { q: 'هل يمكن أن نبدأ بتكلفة أقل؟', card: 'cheaper', next: 'safe', src: 'قائمة أسعار Azure، منطقة شمال الإمارات.',
          crew: [['cost', ['cache', 'stage', 'backup', 'db'], 'نعم. يمكن تأجيل ثلاثة أجزاء، والبدء بقاعدة بيانات أصغر.']], a: ['القاعدة الأصغر تكفي نحو ٣٠٠ طلب يوميًا. تكبيرها لاحقًا يستغرق دقائق ويحتاج إلى موافقتك.'] },
        safe: { q: 'ما الذي يستطيع الوكلاء تغييره؟', card: 'touch', next: 'launch', src: 'قواعد الخطة ١.',
          crew: [['safety', ['api', 'db', 'files'], 'لا شيء قبل موافقتك. هم يقرؤون فقط.']], a: ['بعد موافقتك، يمكنهم الكتابة في مجموعة موارد واحدة لمدة ساعة، وفي حدود الخطة فقط.'] },
        release: { q: 'انشر مواعيد التوصيل الجديدة', card: 'plan', next: 'bad', src: 'الإصدار \u206661c40be\u2069 مقارنة بما يعمل الآن.',
          crew: [['code', ['web', 'api'], 'تغيّرت أربعة ملفات، وتحتاج الواجهة إلى جدول جديد.'], ['plan', ['db'], 'لا أجزاء جديدة. أضيف الجدول أولًا، ثم النسخة الجديدة.'], ['cost', ['api'], 'التكلفة الشهرية لا تتغير.']], a: [] },
        bad: { q: 'ماذا لو تعطّل إصدار؟', card: 'incident', next: 'cheaper', src: 'فحوص الحالة وسجلات التطبيق، ٢١ يناير.',
          crew: [['watch', ['api', 'logs', 'db'], 'حدث هذا مع الإصدار ١٢، ولم يشعر به العملاء.']], a: ['حمّل البحث الجديد كل المنتجات مرة واحدة فنفدت الذاكرة. يمكنني تحميل ٥٠ منتجًا في كل مرة، أو زيادة الذاكرة مقابل ٩٥ ج.م شهريًا. القرار لك.'] },
      },
      found: [['next.config.js', 'موقع المتجر'], ['server.js', 'واجهة الطلبات'], ['migrations/', 'قاعدة بيانات PostgreSQL'], ['upload/route.ts', 'تخزين الصور'], ['jobs/email.js', 'عامل وقائمة انتظار'], ['.env.example', '٩ إعدادات، ينقصها ٢']],
      cheaper: [['الأجزاء الأحد عشر كلها', money(total, 'ar')], ['الثمانية التي تحتاجها', money(core, 'ar')], ['مع قاعدة بيانات أصغر', money(core - small.saves, 'ar')]],
      touch: [['الكود', 'قراءة فقط'], ['حسابك في Azure', 'مجموعة واحدة لمدة ساعة'], ['كلمات المرور والمفاتيح', 'الأسماء فقط'], ['محتوى قاعدة البيانات', 'أبدًا'], ['حذف أي شيء', 'تكتب اسمه بنفسك']],
      incident: [['٢١:٤٠', 'يبدأ الإصدار ١٢ بجانب الإصدار ١١'], ['٢١:٤١', 'تنفد ذاكرته ويفشل فحصه'], ['٢١:٤١', 'يبقى العملاء على الإصدار ١١'], ['٢١:٤٤', 'يجد وكيل المراقبة السبب'], ['٢١:٤٦', 'حلّان جاهزان لمراجعتك']],
      launch: { title: 'الخطة ١: الإطلاق الأول', pick: ['ثمانية أجزاء الآن', 'الأجزاء الأحد عشر كلها'], cost: 'التكلفة شهريًا', until: 'يكفي الرصيد حتى', rows: [['المكان', 'حسابك في Azure، شمال الإمارات'], ['الفحوص', 'نجحت ١٤ من ١٤'], ['الحذف', 'لا شيء']], go: 'وافق وانشر', no: 'ليس الآن',
        yes: 'المتجر يعمل على \u2066' + plan.url + '\u2069، وفحوص الحالة الثلاثة ناجحة.', fine: 'هذا عرض تجريبي، ولم يُنشر أي شيء فعليًا.', nope: 'لم يُنشأ أي شيء. تبقى الخطة هنا حتى تكون جاهزًا.' },
      plan: { title: 'الإصدار ٤: مواعيد التوصيل', list: [['~', 'قاعدة الطلبات', 'جدول جديد', money(0, 'ar')], ['~', 'واجهة الطلبات', 'نسخة جديدة', money(0, 'ar')], ['~', 'موقع المتجر', 'نسخة جديدة', money(0, 'ar')]], rows: [['الفحوص', 'نجحت ١٤ من ١٤'], ['إذا فشل', 'يبقى العملاء على الإصدار ٣']], go: 'وافق على الإصدار ٤', no: 'ليس الآن',
        yes: 'الإصدار ٤ يعمل الآن، والإصدار ٣ محفوظ إذا احتجت إليه.', nope: 'لم يُنشر. ما زال العملاء يرون الإصدار ٣.' },
    },
  }

  const cyl = '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>'
  const ICONS = {
    web: '<rect x="3" y="4.500" width="18" height="15" rx="1.500"/><path d="M3 9h18M6.500 6.800h.01M9 6.800h.01"/>', reg: '<path d="m12 3 9 4.500-9 4.500-9-4.500zM3 12l9 4.500 9-4.500M3 16.500 12 21l9-4.500"/>',
    logs: '<path d="M5 3h10l4 4v14H5zM8.500 11h7M8.500 14.500h7M8.500 18h4"/>', api: '<path d="M8 6 3 12l5 6M16 6l5 6-5 6M13.500 4l-3 16"/>', db: cyl,
    cache: '<path d="M13 3 5 13.500h6L10 21l8-10.500h-6z"/>', files: '<rect x="3" y="5" width="18" height="14" rx="1.500"/><circle cx="8.500" cy="10" r="1.600"/><path d="m4 18 5.500-5 3.500 3 3-2.500 5 4.500"/>',
    stage: '<rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M9 20h6M12 16v4"/>', backup: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.500"/><path d="m14 14 3.500 3.500"/>',
    queue: '<rect x="3" y="6" width="4" height="12" rx="1"/><rect x="10" y="6" width="4" height="12" rx="1"/><path d="M17 12h5M19.500 9.500 22 12l-2.500 2.500"/>',
    worker: '<rect x="3" y="5" width="18" height="14" rx="1.500"/><path d="m3.500 6.500 8.500 7 8.500-7"/>',
  }
  const icon = (id, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICONS[id]}</svg>`
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b }
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off'
  const narrow = matchMedia('(max-width:820px)')

  function mount({ root, lang = 'en', curved = false, asks, onInspect, onRest }) {
    const thread = root.querySelector('[data-thread]'), prompts = root.querySelector('[data-prompts]')
    const map = root.querySelector('[data-map]'), swimmer = root.querySelector('[data-agent]'), up = new Set()
    let run = 0, t = TALK[lang]
    const keys = () => (asks || ['launch', 'repo', 'cheaper', 'safe']).filter(k => t.ask[k])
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
        const b = btn('node' + (i.extra ? ' extra' : '') + (up.has(i.id) ? ' up' : ''), null, () => about(i.id))
        b.dataset.id = i.id; b.style.left = X(i) + '%'; b.style.top = Y(i) + '%'; b.innerHTML = icon(i.id)
        b.append(el('strong', '', i[lang].name), el('small', '', up.has(i.id) ? t.live : i[lang].type), el('span', 'cost', money(i.cost, lang))); map.append(b)
      }
    }
    function look(id) {
      nodes().forEach(n => n.classList.toggle('now', n.dataset.id === id))
      if (swimmer) { swimmer.style.left = X(by[id]) + '%'; swimmer.style.top = Y(by[id]) + '%'; swimmer.classList.add('out') }
      onInspect && onInspect(id, map && map.querySelector(`[data-id="${id}"]`))
    }
    function rest(ids, key) {
      nodes().forEach(n => { n.classList.remove('now'); n.classList.toggle('on', ids.length < 9 && ids.includes(n.dataset.id)) })
      swimmer && swimmer.classList.remove('out'); onRest && onRest(ids, key)
    }
    async function say(q, crew, lines, src, key, after) {
      const me = ++run, keep = held()
      prompts.hidden = true; thread.replaceChildren(el('p', 'q', q)); if (keep) thread.focus({ preventScroll: true })
      nodes().forEach(n => n.classList.remove('on'))
      const s = el('p', 'reading'); thread.append(s)
      for (const [who, ids, text] of crew) {
        for (const id of ids) { s.replaceChildren(...(who ? [el('b', '', t.crew(agent[who])), ' '] : []), t.reading(by[id][lang].name)); look(id); await wait(ids.length > 3 ? 330 : 480); if (me !== run) return }
        if (text) { const p = el('p', 'crew'); p.append(el('b', '', t.crew(agent[who])), ' ', text); s.before(p) }
      }
      s.remove(); rest([...new Set(crew.flatMap(c => c[1]))], key)
      for (const l of lines) { thread.append(el('p', 'a', l)); await wait(140); if (me !== run) return }
      after && after(me); src && thread.append(el('p', 'src', src)); const f = thread.querySelector(':scope>.row'); f && thread.append(f)
    }
    function follow(key) {
      const row = el('div', 'row'), k = t.ask[key] ? key : 'launch'
      row.append(btn('next', t.ask[k].q, () => ask(k)), btn('more', t.again, () => { run++; menu() })); thread.append(row)
    }
    const defs = rows => { const dl = el('dl'); for (const [k, v] of rows) { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); dl.append(d) } return dl }
    const settle = (row, text, next) => { row.replaceWith(el('p', 'done', text)); thread.focus({ preventScroll: true }); follow(next) }
    const cards = {
      launch(next, me) {
        const p = t.launch, box = el('div', 'review plan launch'), rows = el('div'), name = 'size-' + me; box.append(el('h4', '', p.title)); let full = false
        const facts = () => { const m = full ? total : core; rows.replaceChildren(defs([[p.cost, money(m, lang)], [p.until, day(runway(m).date, lang)], ...p.rows])) }
        const picks = p.pick.map((label, n) => { const l = el('label'), x = el('input'); x.type = 'radio'; x.name = name; x.checked = !n; x.onchange = () => { full = !!n; facts() }; l.append(x, el('span', '', label)); box.append(l); return x }); facts()
        const row = el('div', 'row'); row.append(btn('go', p.go, () => { picks.forEach(x => { x.disabled = true }); row.remove(); build(full) }), btn('more', p.no, () => settle(row, p.nope, next)))
        // Nodes switch to Live in the order Azure can create them.
        async function build(full) {
          thread.focus({ preventScroll: true }); const mine = ++run, s = el('p', 'reading'), list = BUILD.filter(id => full || !by[id].extra); box.after(s); up.clear(); drawMap()
          for (const id of list) {
            s.replaceChildren(el('b', '', t.crew(agent.release)), ' ', t.building(by[id][lang].name)); look(id); await wait(id === 'db' ? 900 : 420)
            if (mine !== run) { list.forEach(id => up.add(id)); drawMap(); return }
            up.add(id); const n = map && map.querySelector(`[data-id="${id}"]`); if (n) { n.classList.add('up'); n.querySelector('small').textContent = t.live }
          }
          rest([]); const done = el('p', 'done', p.yes); s.replaceWith(done); done.after(el('p', 'a', p.fine)); follow(next)
        }
        box.append(rows, row); thread.append(box)
      },
      plan(next) {
        const p = t.plan, box = el('div', 'review plan'), ul = el('ul', 'diff'); box.append(el('h4', '', p.title))
        for (const [sign, name, what, cost] of p.list) { const li = el('li', 'edit'), b = el('b', '', name); b.append(el('small', '', what)); li.append(el('i', '', sign), b, el('span', '', cost)); ul.append(li) }
        const row = el('div', 'row'); row.append(btn('go', p.go, () => settle(row, p.yes, next)), btn('more', p.no, () => settle(row, p.nope, next)))
        box.append(ul, defs(p.rows), row); thread.append(box)
      },
      credits() { const b = el('div', 'review facts'); b.append(el('h4', '', t.until), defs(OPTIONS.map(o => [o[lang], day(o.date, lang)]))); thread.append(b) },
    }
    for (const k of ['found', 'cheaper', 'touch', 'night', 'busy', 'incident']) cards[k] = () => { const b = el('div', 'review facts' + (k === 'incident' ? ' times' : '') + (k === 'found' ? ' files' : '')); b.append(defs(t[k])); thread.append(b) }
    const ask = key => { const k = t.ask[key]; return say(k.q, k.crew, k.a, k.src, key, me => { k.card && cards[k.card](k.next, me); k.card === 'launch' || k.card === 'plan' || follow(k.next) }) }
    const about = id => { const i = by[id]; return say(t.what(i[lang].name), [[null, [id]]], [i[lang].about, t.costs(money(i.cost, lang), i.file)], t.src, null, () => follow(i.extra ? 'cheaper' : 'launch')) }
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

  window.Invelian = { ITEMS, by, total, core, later, extras, launch, AGENTS, agent, LAUNCH, RELEASES, EXAMPLES, BLOCK, night, sale, small, plan, credits, expiry, today, runway, OPTIONS, opt, STATUS, TALK, day, nf, money, icon, mount, motion, signIn, still, el }
})()
