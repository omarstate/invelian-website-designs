const $=s=>document.querySelector(s), art=$('#art'),ctx=art.getContext('2d')
const id=Number(document.body.dataset.id), light=id%2===1
history.scrollRestoration='manual'
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=0,progress=0,goal,raf
const services=[
 ['What is running?','The Azure subscription includes one running API server and two disks. The system disk is attached. The backup disk appears unattached.','Review backup disk →',2],
 ['What does the system disk do?','This disk holds the API server’s operating system. Its estimated cost is EGP 160 per month. It is in use.','Review backup disk →',2],
 ['Where could I save?','The backup disk appears unattached. Estimated savings if removed are EGP 240 per month.\n\nLast checked 10 minutes ago. No changes made.','Check the estimate →',3],
 ['How was this calculated?','128 GB × EGP 1.875 per GB per month = EGP 240.\n\nConfirm ownership, dependencies and retention requirements before removal. These savings are potential.','Back to the map →',0]
]
function select(n){
 const [q,a,b,next]=services[n]
 $('#query').textContent=q;$('#answer').textContent=a;$('#review').textContent=b;$('#review').onclick=()=>select(next)
 document.querySelectorAll('.node').forEach((el,i)=>el.classList.toggle('active',i===Math.min(n,2)))
 $('aside').scrollTop=0
}
document.querySelectorAll('.node').forEach((el,i)=>el.onclick=()=>select(i))
select(0)
function motion(){
 $('#toggle').innerHTML=paused?'▷ <span>Play motion</span>':'Ⅱ <span>Pause motion</span>'
 $('#toggle').setAttribute('aria-label',paused?'Play motion':'Pause motion')
}
motion();$('#toggle').onclick=()=>{paused=!paused;motion();last=0;cancelAnimationFrame(frame);frame=requestAnimationFrame(loop)}
function go(to){
 cancelAnimationFrame(raf)
 const start=performance.now(),y=scrollY,end=to*(document.documentElement.scrollHeight-innerHeight)
 function step(now){
  const f=paused?1:Math.min(1,(now-start)/1350)
  scrollTo(0,y+(end-y)*(.5-.5*Math.cos(Math.PI*f)))
  if(f<1)raf=requestAnimationFrame(step)
  else if(to)$('#review').focus({preventScroll:true})
 }
 raf=requestAnimationFrame(step)
}
for(const e of ['wheel','touchstart','keydown'])addEventListener(e,()=>cancelAnimationFrame(raf))
$('#launch').onclick=()=>{select(0);go(1)}
$('#top').onclick=()=>go(progress>.6?0:1)
$('.logo').onclick=()=>go(0)
const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>clamp(n)**2*(3-2*clamp(n)),lerp=(a,b,f)=>a+(b-a)*f
let w,h,x,y,size,scale
function resize(){
 w=innerWidth;h=$('.stage').clientHeight
 const centered=light||w<=760
 x=w*(centered?.5:.708);y=h*(centered?(w<=760?.293:.309):.473)
 size=centered?Math.min(w*.94,h*(id===3?.52:.62)):Math.min(w*(id===2?.47:.52),h*.82)
 scale=Math.min(2,devicePixelRatio)
 art.width=art.height=Math.round(size*scale)
 update()
}
function update(){
 progress=clamp(scrollY/(document.documentElement.scrollHeight-innerHeight))
 const k=ease((progress-.12)/.84),b=$('#dock').getBoundingClientRect()
 const s=lerp(size,id>=2?46:65,k)
 art.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(lerp(x,b.x,k)-s/2)+'px;top:'+(lerp(y,b.y,k)-s/2)+'px'
 $('#copy').style.opacity=1-ease(progress*3.1);$('#copy').inert=progress>.32
 $('#demo').style.opacity=ease((progress-.31)/.56);$('#demo').inert=progress<.88
 $('#halo').style.opacity=1-k
 $('#top').textContent=progress>.6?'↑ Overview':'Try demo ↗'
 $('#map svg').style.clipPath='inset(0 0 '+(100-100*ease((progress-.55)/.4))+'% 0)'
 document.querySelectorAll('.node').forEach((n,i)=>n.style.opacity=ease((progress-.53-i*.105)/.21))
 if(paused)paint()
}
function paint(){
 const z=art.width/600
 ctx.setTransform(z,0,0,z,art.width/2,art.height/2);ctx.clearRect(-300,-300,600,600)
 ctx.save();render(ctx,time);ctx.restore()
}
let frame
function loop(now){
 cancelAnimationFrame(frame)
 if(last&&!paused&&now-last<30){frame=requestAnimationFrame(loop);return}
 if(last&&!paused)time+=Math.min(60,now-last)/1000
 last=now;paint()
 if(!paused)frame=requestAnimationFrame(loop)
}
addEventListener('scroll',update);addEventListener('resize',resize);resize();loop(performance.now())
