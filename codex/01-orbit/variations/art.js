const main=document.querySelector('main'),first=$('intro').innerHTML
let look=0,motif=0
const stories=[
 ['Cloud costs, <em>made clear.</em>','See how your services connect, find idle resources, and review potential savings before you make a change.','Explore the map'],
 ['Your cloud, <span>in motion.</span>','Follow your infrastructure from the first request to the last dollar.','Follow the flow'],
 ['Six services. <span>One map.</span>','Trace the connections and see where you could save.','Launch demo']
]
function choose(n,m=n){
 look=n;motif=m;main.dataset.look=n
 $('motif').selectedIndex=m
 document.querySelectorAll('#mix button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 const [head,text,action]=stories[n]||[]
 $('intro').innerHTML=n===3?first:'<h1>'+head+'</h1><p>'+text+'</p><button class="try" onclick="demo(false)">'+action+'　↗</button>'
 saveMix();if(progress>.01)go(0)
 size()
}
function saveMix(){history.replaceState(null,'','#'+look+'-'+motif)}
$('motif').onchange=()=>{motif=$('motif').selectedIndex;saveMix();draw()}
function field(){
 if(look===2){
  sky.fillStyle='#2856b829'
  for(let x=0;x<W;x+=25)for(let y=0;y<H;y+=25)sky.fillRect(x,y,1.4,1.4)
  return
 }
 for(let [x,y,a] of stars){sky.fillStyle='rgba(185,240,255,'+a*.56+')';sky.fillRect(x*W,y*H,a*1.7,a*1.7)}
 if(look===0){
  glow(sky,W*.81,H*.47,W*.36,'#6c40ff4a',.62)
  glow(sky,W*.56,H*.75,W*.26,'#2142ff33',.35)
 }else{
  for(let i=0;i<100;i++){
   sky.beginPath();sky.moveTo(-W*.1,H*(.37+i*.003));sky.bezierCurveTo(.27*W,H*(.83+i*.003),.7*W,H*(.8-i*.003),W*1.1,H*(.27+i*.006))
   sky.strokeStyle='#00f0c40b';sky.stroke()
  }
 }
}
function flare(x,y,s){
 glow(c,x,y,s,'#bceeff');glow(c,x,y,s*3,'#ffffff',.025)
 c.save();c.translate(x,y);c.rotate(PI/2);glow(c,0,0,s*1.7,'#fffaff',.045);c.restore()
}
function prism(){
 const a=t*.34+.35
 const ring=Array.from({length:5},(_,i)=>[93*cos(a+i*TAU/5),-7+29*sin(a+i*TAU/5),sin(a+i*TAU/5)])
 const faces=[]
 for(let i=0;i<5;i++){
  let p=ring[i],q=ring[(i+1)%5]
  for(let h of [-1,1])faces.push([p,q,[0,119*h],h,(p[2]+q[2])/2])
 }
 glow(c,0,0,212,'#7250ff99')
 for(let [p,q,v,h,z] of faces.sort((a,b)=>a[4]-b[4])){
  c.save();c.beginPath();c.moveTo(...v);c.lineTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.closePath()
  let l=abs(p[0]-q[0])
  c.fillStyle=gradient(v[0],v[1],p[0]*.65+q[0]*.35,p[1],h>0?'#7182ff':'#e2fbff','#6554eacc',z>.48?'#1c0a7fba':'#96d2ff88','#874bffe0','#95edff')
  c.fill();c.clip()
  for(let j=0;j<12;j++){
   let f=j/12
   c.beginPath();c.moveTo(0,v[1]);c.lineTo(mix(p[0],q[0],f),mix(p[1],q[1],f));c.strokeStyle='#f4eeff44';c.lineWidth=.46;c.stroke()
  }
  c.fillStyle=gradient(-90,-70,75,70,'#ffffff00','#ffffff11','#afeaffcc','#6742ff11','#eea3ff88','#ffffff00')
  c.fillRect(-120,35*sin(t+z)-65,240,100)
  c.restore()
  c.beginPath();c.moveTo(...v);c.lineTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.closePath();c.strokeStyle=z>0?'#e0fbffde':'#95d5ff55';c.lineWidth=1;c.stroke()
 }
 flare(0,-119,13);flare(0,119,8)
 flare(ring[0][0],ring[0][1],12)
 glow(c,0,0,162,'#d1edffaa',.026)
}
function manta(){
 glow(c,0,0,178,'#00efdb55',.46)
 const rows=compact?36:62,steps=compact?96:170
 for(let j=0;j<=rows;j++){
  const v=j/rows
  c.beginPath()
  for(let i=0;i<=steps;i++){
   const u=i/steps*2-1,b=abs(u),wave=sin(5*b-1.7*t+2*v)
   const x=u*(196-122*v*v)+v*6*sin(t)
   const y=-49+v*104+34*b*cos(v*3)+b*51*wave+14*sin(b*7+v*3-t)-38*pow(b,6)
   if(i===0)c.moveTo(x,y);else c.lineTo(x,y)
   if((i+j)%5===0){c.fillStyle=look===2?'#1631a4aa':'#c4ffffbb';c.fillRect(x,y,1.1,1.1)}
  }
  c.lineWidth=j%7===0?1.2:.65
  c.strokeStyle=look===2?'#115fceb0':j%7===0?'#acfff6':'rgba(70,247,239,'+(.28+.54*pow(cos(v*8-t),6))+')'
  c.stroke()
 }
 for(let i=0;i<4;i++){
  c.beginPath();c.moveTo(0,5);c.bezierCurveTo(0,72,42*sin(t+i*.12),72,20*sin(t+1),110)
  c.strokeStyle=look===2?'#1454bd':'#89ffee88';c.stroke()
 }
 flare(0,0,22)
}
function gyro(){
 glow(c,0,0,156,'#386eff55')
 // Project three independently tilted hoops and depth-sort the tube segments.
 const lines=[]
 for(let j=0;j<3;j++){
  let a=.8*sin(.8*t+j*2)+j*1.04,b=.44+.36*cos(.72*t+j*2),r=112-18*j
  function at(f){return [r*(cos(a)*cos(f)-sin(a)*sin(f)*b),r*(sin(a)*cos(f)+cos(a)*sin(f)*b),r*sin(f)*Math.sqrt(1-b*b)]}
  for(let i=0;i<100;i++)lines.push([at(TAU*i/100),at(TAU*(i+1)/100),j,i])
 }
 lines.push([[0,0,0]])
 for(let [p,q,j,i] of lines.sort((a,b)=>a[0][2]-b[0][2])){
  if(!q){circle(31,gradient(-20,-26,12,30,'#d8feff','#347bff','#06156f'));flare(-10,-14,10);continue}
  const tone=.5+.5*cos(i*.127+t+j)
  c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineCap='round'
  c.lineWidth=15;c.strokeStyle='hsl(227 90% '+(20+tone*39)+'%)';c.stroke()
  c.lineWidth=10;c.strokeStyle='hsl(219 99% '+(38+tone*43)+'%)';c.stroke()
  c.lineWidth=2;c.strokeStyle='#ffffff9c';c.stroke()
 }
}
function symbol(x,y,r){
 if(motif===3)return core(x,y,r)
 c.save();c.translate(x,y);c.scale(r/120,r/120)
 if(motif===1&&progress>.8){c.scale(.78,.78)}
 ;[prism,manta,gyro][motif]();c.restore()
}
