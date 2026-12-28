const $=id=>document.getElementById(id),ctx=$('stage').getContext('2d'),sky=$('sky').getContext('2d')
const icons=paths.map(p=>new Path2D(p))
const data=[
 ['AWS','Cloud','#ffad36',-.65,-.32,1,1,'Hosts the production cluster and its two data services.'],
 ['Docker','Images','#43baff',-.91,.06,0,0,'Builds the application image used by the API.'],
 ['Kubernetes','Cluster','#518cff',-.55,.39,1,0,'Runs three API replicas. Two could handle the recent peak with capacity to spare.'],
 ['Terraform','Config','#a486ff',.61,-.34,0,1,'Defines the AWS resources. Review any proposed changes before applying them.'],
 ['PostgreSQL','Database','#90caff',.91,.04,2,0,'Stores application data. Storage is at 54% capacity.'],
 ['Redis','Cache','#ff575d',.59,.39,2,1,'Caches API responses. Peak memory use was 18% of capacity this week.']
]
let W,H,mobile,compact,targets,dock,t=0,progress=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,saving=false
const nodes=data.map(([name,role],i)=>{
 const b=document.createElement('button');b.className='node';b.innerHTML=name+'<small>'+role+'</small>'
 b.onclick=()=>{select([i]);$('question').textContent='What does '+name+' do?';$('answer').textContent=data[i][7];$('ask').textContent='Show potential savings →';saving=false;nav()}
 $('map').append(b);return b
})
function select(ids){nodes.forEach((n,i)=>n.classList.toggle('sel',ids.includes(i)))}
function message(s){
 saving=s;select(s?[2,5]:[])
 $('question').textContent=s?'Where could I save?':'How is production set up?'
 $('answer').textContent=s?'Estimated savings of $86/month.\n\nReduce the API from three replicas to two ($62) and resize Redis ($24). Review peak traffic and redundancy first. No changes made.':'I mapped six services. Your API runs on Kubernetes in AWS, with PostgreSQL for storage and Redis for caching.\n\nSelect a service to inspect it.'
 $('ask').textContent=s?'Back to architecture →':'Show potential savings →';nav()
}
$('ask').onclick=()=>message(!saving)
function demo(s){message(s);go(1)}
function go(v){
 gsap.killTweensOf(scrollState);scrollState.y=scrollY
 gsap.to(scrollState,{y:v*(document.documentElement.scrollHeight-innerHeight),duration:paused?0:1.85,ease:'power2.inOut',onUpdate:()=>scrollTo(0,scrollState.y)})
}
const scrollState={y:0}
for(const ev of ['wheel','touchstart','keydown'])addEventListener(ev,()=>gsap.killTweensOf(scrollState))
function nav(){document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('on',i===(progress<.65?0:saving?2:1)))}
const original=$('open').innerHTML
$('open').onclick=()=>progress>.75?go(0):demo(false)
function pause(){ $('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'Play motion':'Pause motion');$('pause').title=$('pause').ariaLabel }
$('pause').onclick=()=>{paused=!paused;pause()};pause();message(false)
const {sin,cos,PI,abs,min,max,pow}=Math,TAU=PI*2
const mix=(a,b,p)=>a+(b-a)*p
function smooth(a,b,x){let k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const stars=Array.from({length:660},()=>[Math.random(),Math.random(),Math.random()])
function size(){
 W=innerWidth;H=innerHeight;mobile=W<=760&&H>550;compact=mobile||H<=550
 let ratio=min(devicePixelRatio,2)
 for(let c of [sky,ctx]){c.canvas.width=W*ratio;c.canvas.height=H*ratio;c.setTransform(ratio,0,0,ratio,0,0)}
 for(let i=0;i<6;i++){
  const n=nodes[i],d=data[i]
  n.style.left=(mobile?[18,50,82][d[5]]:[19,50,81][d[5]])+'%'
  n.style.top=(mobile?[27,73][d[6]]:[33,68][d[6]])+'%'
 }
 targets=nodes.map(n=>{let r=n.getBoundingClientRect();return [r.x+(compact?r.width/2:28),r.y+(compact?13:r.height/2)]})
 let b=$('dock').getBoundingClientRect();dock=[b.x,b.y]
 backdrop();draw()
}
function glow(c,x,y,r,color,stretch=1){
 c.save();c.translate(x,y);c.scale(1,stretch)
 const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function backdrop(){
 sky.clearRect(0,0,W,H);if(look!==3)return field()
 for(let side of [-1,1]){
  sky.save();sky.translate(W/2,H*.6);sky.scale(side*W/1000,H/800)
  for(let i=0;i<170;i++){
   let k=i/170
   sky.beginPath();sky.moveTo(-320,480+k*110)
   sky.bezierCurveTo(160,180-145*k,280,25-385*k+side*68,570,-172-175*k+side*60)
   sky.strokeStyle='rgba('+ (side<0?'12,172,255,':'54,96,255,')+(.004+.045*pow(sin(k*PI),4)+.045*pow(abs(sin(k*10)),20))+')'
   sky.lineWidth=6;sky.stroke()
  }
  sky.restore()
 }
 sky.globalCompositeOperation='destination-in'
 const fade=sky.createLinearGradient(0,0,0,H)
 fade.addColorStop(0,'#fff');fade.addColorStop(.5,'#fff');fade.addColorStop(.9,'#ffffff00')
 sky.fillStyle=fade;sky.fillRect(0,0,W,H);sky.globalCompositeOperation='source-over'
 for(let [x,y,a] of stars){sky.fillStyle='rgba(179,219,255,'+a*.6+')';sky.fillRect(x*W,y*H,a*1.55,a*1.55)}
}
const c=ctx
function circle(r,fill,stroke,width=1){
 c.beginPath();c.arc(0,0,r,0,TAU)
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function gradient(x,y,u,v,...colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
function coin(i,x,y,r,k){
 c.save();c.translate(x,y);c.scale(r/40,r/40)
 if(k>.1)glow(c,0,0,82,'#358cff44')
 c.rotate(k*(.36*sin(i*13+1)+.11*sin(t+i)));c.scale(1,1-k*(.14+.09*sin(i*6+t*.65)))
 const rim=gradient(-40,0,40,0,'#7ba4ed','#14264e','#506ea6','#0d1941','#02091c','#5885cc')
 for(let j=7;j>0;j--) {c.translate(0,j*k);circle(40,rim);c.translate(0,-j*k)}
 circle(40,gradient(-24,-38,20,36,'#e0f3ff','#557cb8','#121d38','#7a99bd','#14254b'))
 circle(38.4,gradient(-12,-40,10,40,'#30446b','#101c39','#050d23'))
 circle(34,null,'#9ccaff30',.8)
 const s=i===0?2:1.82;c.scale(s,s);c.translate(-12,-12);c.fillStyle=data[i][2];c.fill(icons[i]);c.restore()
}
// Orthographic projection of rounded glass plates, including their beveled vertical edges.
function core(x,y,r){
 c.save();c.translate(x,y);c.scale(r/128,r/128)
 glow(c,0,8,260,'#105fff69',.78)
 const a=.70+.18*sin(t*.42),tilt=.43+.035*sin(t*.63)
 function plane(z){
  c.translate(0,z);c.scale(1,tilt);c.rotate(a)
 }
 function plate(z,sz,alpha){
  c.save();c.globalAlpha=alpha
  for(let j=12;j>=0;j--){
   c.save();plane(z+j);c.beginPath();c.roundRect(-sz,-sz,2*sz,2*sz,17)
   c.fillStyle=j?gradient(-sz,sz,sz,-sz,'#2860cb','#0c348a','#82eaff','#1443b1','#2f92ff'):gradient(-sz,-sz,sz,sz,'#bcfaffc9','#2879ff75','#072584b8','#4baeff9e')
   c.fill()
   if(j===0||j===12||j===3){c.strokeStyle=j===0?'#e1ffff':j===3?'#67baff':'#54dcff';c.lineWidth=j===0?2.2:1.1;c.stroke()}
   if(!j){
    c.strokeStyle='#b2edff77';c.lineWidth=1;c.beginPath();c.roundRect(6-sz,6-sz,2*sz-12,2*sz-12,13);c.stroke()
    for(let l=0;l<4;l++){c.rotate(PI/2);for(let m=-3;m<=3;m++){c.beginPath();c.moveTo(m*7,sz-9);c.lineTo(m*7,sz-17-abs(m)*3);c.lineTo(m*10,sz-23-abs(m)*3);c.stroke()}}
    circle(45,null,'#91f5ff99',2);circle(56,null,'#9ad7ff66')
   }
   c.restore()
  }
  c.restore()
 }
 const spread=5*sin(t*1.1)
 plate(55+spread,93,1);plate(25+spread*.45,93,.91)
 glow(c,0,14,170,'#008aff',.45);glow(c,0,13,105,'#6ffaff',.32)
 plate(-43-spread,93,.6)
 c.globalCompositeOperation='lighter'
 glow(c,0,-9,96,'#007eff');glow(c,0,-9,57,'#00efff');glow(c,0,-9,36+4*sin(t*2),'#ffffff')
 glow(c,0,-9,174,'#79faff98',.045)
 for(let j=0;j<90;j++){
  let b=j*13.51+t*.42,q=27+(j*17%61)
  c.fillStyle='#8cecff';c.fillRect(q*cos(b),-12+q*sin(b)*.41+15*sin(t+j),1.5,1.5)
 }
 c.restore()
}
/*ART*/
function draw(){
 c.clearRect(0,0,W,H)
 const p=progress,k=smooth(.13,.96,p),u=1-k
 const split=look===0&&!mobile&&W>760, light=look===2
 const cx=W*(split?.719:.5),cy=H*(split?.463:look===3?.565:.605)
 const s=split?min(W*.26,H*.45):min(W*.431,H*(light?.535:.575))
 const r=s*(split?.426:mobile?.338:look===1?.365:.303)*(motif===1&&split?.85:1)
 const rad=min(s*(light?.087:.105),H*.047)
 const route=[[-.83,-.35],[-.83,0],[-.83,.35],[.83,-.35],[.83,0],[.83,.35]]
 const path=look===3?data.map(d=>d.slice(3,5)):look===0?[[ -.58,-.56],[-.92,.02],[-.53,.54],[.54,-.56],[.9,-.04],[.64,.5]]:
 look===1?[[-.82,-.26],[-.92,.16],[-.43,.34],[.82,-.26],[.92,.16],[.43,.34]]:route
 const shift=light?.17*sin(t*.93):0
  let X=mix(cx+shift*s,dock[0],smooth(.28,.98,p)),Y=mix(cy+sin(t)*5,dock[1],smooth(.28,.98,p))
 let pts=data.map((d,i)=>{
  let q=smooth(.08+i*.022,.84+i*.022,p)
  return [mix(cx+path[i][0]*s+cos(t*.47+i)*s*(light?0:.022),targets[i][0],q),mix(cy+path[i][1]*s*(mobile&&look!==0?1.47:split?1:look===0?.79:1)+sin(t*.87+i*2)*s*(light?0:.023),targets[i][1],q)]
 })
 c.save();c.globalAlpha=u
 if(look===0){
 for(let j=0;j<5;j++){
  c.beginPath();c.ellipse(cx,cy,s*(.96+j*.031),s*(.57+j*.016),.15*sin(t*.24+j*.19),0,TAU)
  c.strokeStyle=j===0?'#bdb2ff66':'#9a9aff24';c.lineWidth=.85;c.stroke()
 }
 }else if(light){
 for(let j=-1;j<=1;j++){
  c.beginPath();c.moveTo(cx-s,cy+j*6);c.lineTo(cx+s,cy+j*6);c.strokeStyle='#437fff33';c.stroke()
 }
 }else if(look===3){
 glow(c,cx,cy,s*1.15,'#126bff38',.42)
 for(let j=0;j<4;j++){
  c.beginPath();c.ellipse(cx,cy,s*(.73+j*.11),s*(.32+j*.05)*(mobile?1.55:1),.055*sin(t*.25+j*2),0,TAU)
  c.strokeStyle=j===2?'#6fafff64':'#7eafff31';c.lineWidth=.85
  if(j===1)c.setLineDash([2,6]);c.stroke();c.setLineDash([])
 }
 for(let j=0;j<32;j++){
  const a=j*2.4+t*.08
  glow(c,cx+s*(.76+j%4*.1)*cos(a),cy+s*(.32+j%4*.05)*(mobile?1.55:1)*sin(a),j%3?3:7,'#6abaff')
 }
 }
 c.restore()
 const links=[3,2,0,0,2,4]
 pts.forEach(([x,y],i)=>{
  if(i===3&&k===1)return
  let end=pts[links[i]],x0=mix(X,end[0],k),y0=mix(Y,end[1],k)
  if(k>.76){
   let start=[x,y,x0,y0],f=smooth(.76,1,k)
   const a=nodes[i].getBoundingClientRect(),b=nodes[links[i]].getBoundingClientRect()
   x=a.x+a.width/2;y=a.y+a.height/2;x0=b.x+b.width/2;y0=b.y+b.height/2
   if(abs(x-x0)>5){let d=Math.sign(x-x0)*a.width/2;x-=d;x0+=d}
   else{let d=Math.sign(y-y0)*a.height/2;y-=d;y0+=d}
   ;[x,y,x0,y0]=[x,y,x0,y0].map((v,j)=>mix(start[j],v,f))
  }
  c.globalAlpha=(i===3?u:1)*(look===1?.45+.55*k:1)
  let bend=u*s*.14*(i%3===0?-1:1)
  const point=f=>{
   const direct=[mix(x0,x,f),mix(y0,y,f)+2*f*(1-f)*bend]
   if(!light)return direct
   const tx=mix(x0,x,.61),fixed=[f<.42?mix(x0,tx,f/.42):f<.72?tx:mix(tx,x,(f-.72)/.28),mix(y0,y,min(1,max(0,(f-.42)/.3)))]
   return fixed.map((v,i)=>mix(v,direct[i],k))
  }
  c.beginPath();c.moveTo(x0,y0);if(light){c.lineTo(...point(.42));c.lineTo(...point(.72));c.lineTo(x,y)}else c.quadraticCurveTo((x0+x)/2,(y0+y)/2+bend,x,y)
  c.strokeStyle=look===0?'#b6a2ffac':look===1?'#61ffdcaa':'#4386e7aa';c.lineWidth=1.25;c.stroke()
  const f=(t*.32+i*.37)%1
  for(let l=0;l<18;l++){let a=f-l*.009;if(a<0)break;let [xx,yy]=point(a);glow(c,xx,yy,l?4:11,l?'#388bff77':'#5cdfff')}
  glow(c,...point(f),3,'#ffffff')
 })
 if(light&&u>0){
  c.save();c.globalAlpha=u;c.font='500 '+(compact?10:13)+'px Geist';c.textBaseline='middle'
  pts.forEach(([x,y],i)=>{
   c.fillStyle='#223765'
   if(mobile){c.textAlign='center';c.fillText(data[i][0],x,y+rad+11)}
   else{let left=i<3;c.textAlign=left?'right':'left';c.fillText(data[i][0],x+(left?-1:1)*(rad+13),y)}
  })
  c.restore()
 }
 c.globalAlpha=1;pts.forEach(([x,y],i)=>coin(i,x,y,mix(rad*(i%3===1?1.1:.96),compact?10:18,k),u))
 symbol(X,Y,mix(r,20,smooth(.2,.98,p)))
}
function update(p){
 progress=p
 $('intro').style.opacity=1-smooth(0,.32,p);$('intro').style.transform='translateY('+(-p*150)+'px)'
 $('app').style.opacity=smooth(.43,.9,p);$('app').inert=p<.95
 $('cue').style.opacity=1-smooth(0,.16,p);$('cue').inert=p>.15
 $('sky').style.opacity=.88-.64*p
 $('open').innerHTML=p>.75?'↑ Overview':original;nav();draw()
}
const saved=location.hash.match(/^#([0-3])-([0-3])$/)
choose(saved?+saved[1]:0,saved?+saved[2]:0);addEventListener('resize',size)
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.create({start:0,end:'max',onUpdate:self=>update(self.progress)})
gsap.ticker.add((_,delta)=>{
 if(paused||document.hidden)return
 t+=min(delta,64)/1000
 $('sky').style.transform='scale(1.12) translate('+2*sin(.27*t)+'%,'+4*cos(.36*t)+'%)'
 if(progress<1||t%0.033<delta/1000)draw()
})
