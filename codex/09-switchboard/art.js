choice=[true,false,false]
$('.toggles').innerHTML=['DISK','IP','SNAPSHOT'].map((n,i)=>`<button onclick="toggleItem(${i})" aria-label="Simulate removing ${data[i+3][0]}"><span>${n}</span><i></i><small></small></button>`).join('')
$('#story').innerHTML='<div><div class="eyebrow">Simulation · Acme Production</div><strong></strong><p>Estimated monthly savings</p></div><div><h2>Nothing went offline.</h2><p id="formula"></p><a href="#demo">Check dependencies ↓</a></div>'
function syncArt(){
 const bill=2965-total(),digits=String(bill)
 const out=$('output')
 if(!out.children.length)out.innerHTML='<span></span>'.repeat(4)
 Array.from(out.children).forEach((d,i)=>{
  if(d.textContent!==digits[i]&&!pause)d.animate([{transform:'rotateX(-85deg)',opacity:.25},{transform:'rotateX(0)',opacity:1}],{duration:330,delay:i*42})
  d.textContent=digits[i]
 })
 out.setAttribute('aria-label','EGP '+bill+' per month')
 all('.toggles button').forEach((b,i)=>{
  b.setAttribute('aria-pressed',choice[i]);b.querySelector('small').textContent=(choice[i]?'−':'')+data[3+i][1]+' EGP'
 })
 $('#saved').textContent='− EGP '+total()+' / MO'
 $('#story strong').textContent='EGP '+total()
 $('#formula').textContent='EGP 2,965 less EGP '+total()+' leaves EGP '+money(bill)+' a month. The orange switches model a full month without those items. Check their owners before acting.'
}
$('#reset').onclick=()=>{choice=[false,false,false];sync()}
$('.board').onpointermove=e=>{
 if(pause||e.pointerType==='touch')return
 const b=$('.board').getBoundingClientRect()
 $('.plate').style.transform='rotateX('+(10-6*(e.clientY-b.y)/b.height)+'deg) rotateY('+((e.clientX-b.x)/b.width-.5)*10+'deg) rotateZ(5deg)'
}
$('.board').onpointerleave=()=>$('.plate').style.transform=''
sync()
