const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const {PI,sin,cos,abs,max,min,exp,pow,sqrt,round}=Math,TAU=PI*2
const money=n=>n.toLocaleString('en-US'),clamp=n=>min(1,max(0,n))
const data=[
 ['API server',2050,'Running','This server runs the application. It needs both the system disk and the app files. Its estimated monthly cost is EGP 2,050.','M3 3h18v7H3zM3 14h18v7H3zM7 6h2M7 17h2'],
 ['System disk',160,'Attached','The operating system for the API server lives here. Removing this disk could stop the app. Its monthly estimate is EGP 160.','M3 5h18v14H3zM3 13h18M7 16h2'],
 ['App files',245,'In use','The API reads files from this storage account. Invelian reads metadata only. File contents stay private. Estimated cost is EGP 245 a month.','M2 5h8l3 3h9v12H2zM2 11h20'],
 ['Backup disk',240,'Unattached','No machine is attached to this 128 GB disk. At EGP 1.875 per GB each month, that’s EGP 240. Confirm the owner and recovery needs before considering removal.','M3 5h18v14H3zM3 13h18M7 16h2'],
 ['Public IP',175,'Unassigned','This reserved address has no attached resource. The sample rate is EGP 175 a month. Check DNS and external allowlists before releasing it.','M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20q9-10 0-20'],
 ['Old snapshot',95,'64 days old','This restore point is 64 days old. That passes the 30-day review threshold. It costs EGP 95 a month. Check your retention policy first.','M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5']
]
const svg=(path,s=21)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="'+path+'"/></svg>'
const arrow=svg('M4 12h16m-6-6 6 6-6 6')
const logo=$('template').innerHTML
const brand='<a class="brand" href="#home">'+logo+'Invelian</a>'
const id=+document.body.dataset.id
const folders=['07-atlas','08-paper-trail','09-switchboard','10-noctiluca']
const names=['Atlas','Paper Trail','Switchboard','Noctiluca']
const next=(id+1)%4
const trials=['Read the landscape','Check the receipt','Run a simulation','Follow the signal']
const starts=['Where does the money go?','What’s on the bill?','What’s safe to switch off?','What did you find?']
const answers=['The sample account runs one API server with two attached services. Three other items need a closer look. Select a resource to inspect it.','Azure lists six items at EGP 2,965 a month. Three charges worth EGP 510 look avoidable. Pick a line to see the evidence.','The three flagged services need owner checks first. The server, system disk and app files are in use. Nothing has been switched off.','I found two resources without connections and a snapshot past its review date. Together they cost an estimated EGP 510 a month.']
document.body.insertAdjacentHTML('afterbegin','<header id="home">'+brand+'<nav><a href="#demo">Live demo</a><a href="#plan">Savings</a><a href="#access">Access</a><button class="play"></button></nav></header>')
$('.cta').innerHTML+=arrow
document.body.insertAdjacentHTML('beforeend',`
<section class="block" id="demo"><div class="eyebrow">Interactive demo · Azure</div><h2>${['Explore the terrain.','Question every line.','Trace the circuit.','A closer look.'][id]}</h2>
<p>Select any resource to see what uses it, what it costs and what to check next.</p>
<div class="workspace"><div class="bar">${svg('M3 19 10 4h5l6 15h-6l-2-4H9l4-4 2 5M3 19h5l4-10')} Acme Production <span>Sample data · Read only</span></div>
<aside><div class="agent">${logo} Invelian Agent</div><div id="question"></div><p id="answer" aria-live="polite"></p><div class="prompts"><button onclick="inspect(-1)">Overview</button><button onclick="inspect(-2)">What could I save?</button><button onclick="inspect(3)">Is the disk safe to remove?</button></div></aside>
<div id="map"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 15V30H25V46M50 30H75V46" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke"/><path d="M5 64H95" stroke="currentColor" stroke-dasharray="1 1" stroke-width=".22"/></svg>
${data.map(([n,c,s,a,path],i)=>`<button class="node" style="--x:${[50,25,75,17,50,83][i]}%;--y:${[16,46,46,82,82,82][i]}%" onclick="inspect(${i})">${svg(path)}${i>2?'<i>Review</i>':''}${n}<small>EGP ${money(c)}/mo</small></button>`).join('')}</div></div></section>
<section class="block plan-grid" id="plan"><div><div class="eyebrow">Estimate · Monthly</div><h2>${['Plot a lower bill.','Do the math.','Set your target.','What could you keep?'][id]}</h2><p>Choose the items you’d like to review. The estimate assumes a full month without those charges. Your subscription stays untouched.</p><a href="#demo">Inspect the resources ↑</a></div>
<div>${data.slice(3).map(([n,c],i)=>`<button class="option" aria-pressed="true" onclick="toggleItem(${i})"><i></i><b>${n}</b><span>EGP ${c}</span></button>`).join('')}
<div class="total" aria-live="polite"></div><div id="math"></div></div></section>
<section id="access" class="block"><div><div class="eyebrow">Access</div><h2>Yours to decide.</h2></div><div>
<details open><summary>What can Invelian read?</summary><p>This demo uses fictional resource names, connections and monthly cost estimates. It never signs in to Azure or reads your files.</p></details>
<details><summary>Can it change anything?</summary><p>No. Every interaction on this page is a simulation. Reviewing an item adds its cost to an estimate. Nothing is deleted, resized or disconnected.</p></details>
<details><summary>How reliable is the estimate?</summary><p>These sample rates illustrate the calculation. Real bills depend on region, discounts and usage. A missing connection alone doesn’t prove a resource is safe to remove.</p></details>
</div></section>
<footer>${brand}<div><a href="../collection/index.html">All four studies</a><a href="../${folders[next]}/index.html">Next · ${names[next]} ↗</a></div><a href="#home">Back to top ↑</a></footer>`)
let choice=[true,true,true]
function total(){return choice.reduce((s,b,i)=>s+(b?data[i+3][1]:0),0)}
function sync(){
 all('.option').forEach((b,i)=>{b.setAttribute('aria-pressed',choice[i]);b.firstChild.textContent=choice[i]?'✓':''})
 $('.total').textContent='EGP '+total()+' potential savings'
 $('#math').textContent='EGP 2,965 − '+total()+' = EGP '+money(2965-total())+' / month'
 if(typeof syncArt==='function')syncArt()
}
function toggleItem(i){choice[i]=!choice[i];sync()}
function inspect(i,jump=false){
 $('#question').textContent=i===-1?starts[id]:i===-2?'What could I save?':'Tell me about the '+data[i][0].toLowerCase()+'.'
 $('#answer').textContent=i===-1?answers[id]:i===-2?'Up to EGP 510 a month. The backup disk accounts for EGP 240, the public IP for EGP 175 and the snapshot for EGP 95. Review each before counting it as savings.':data[i][3]
 all('.node').forEach((n,j)=>{n.classList.toggle('active',j===i||i===-2&&j>2);n.setAttribute('aria-pressed',n.classList.contains('active'))})
 if(jump)$('#demo').scrollIntoView()
}
inspect(-1)
let pause=matchMedia('(prefers-reduced-motion:reduce)').matches,clock=0
function motion(){
 $('.play').innerHTML=svg(pause?'M7 4 20 12 7 20Z':'M9 6v12M15 6v12',17)
 $('.play').title=pause?'Play motion':'Pause motion'
 $('.play').setAttribute('aria-label',$('.play').title)
 document.body.classList.toggle('paused',pause)
}
$('.play').onclick=()=>{pause=!pause;motion()}
motion()
function animate(draw){
 let last=0,visible=true
 new IntersectionObserver(([e])=>visible=e.isIntersecting).observe($('.hero'))
 function run(now){
  requestAnimationFrame(run)
  if(!visible||pause||document.hidden){last=now;return}
  if(now-last<30)return
  clock+=min(.05,(now-last)*.001);last=now;draw(clock)
 }
 draw(0);requestAnimationFrame(run)
}
