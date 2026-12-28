const cv=$('canvas'),c=cv.getContext('2d'),ticket=document.createElement('canvas')
ticket.width=840;ticket.height=1600
function print(){
 const b=ticket.getContext('2d');b.scale(2,2)
 b.fillStyle='#fffef7';b.fillRect(0,0,420,800)
 for(let j=0;j<160000;j++){
  b.fillStyle='rgba(92,72,55,'+Math.random()*.12+')';b.fillRect(Math.random()*420,Math.random()*800,.85,.85)
 }
 const pen='#dd341b'
 function text(str,x,y,size=16,align='left',bold=false){
  b.fillStyle='#24241f';b.font=(bold?'bold ':'')+size+'px Menlo,monospace';b.textAlign=align;b.fillText(str,x,y)
 }
 function rule(y){b.strokeStyle='#333';b.setLineDash([5,4]);b.lineWidth=1.4;b.beginPath();b.moveTo(26,y);b.lineTo(394,y);b.stroke();b.setLineDash([])}
 text('INVELIAN',210,71,41,'center',true)
 text('A Z U R E   /   S T A T E M E N T',210,102,14,'center')
 rule(124);text('ACME PRODUCTION',26,156,16);text('SAMPLE',394,156,15,'right')
 text('RESOURCE',26,206,15);text('EGP / MO',394,206,15,'right')
 data.forEach(([n,cost],i)=>{
  let y=250+i*44;text('0'+(i+1)+'  '+n,26,y,18);text(money(cost),394,y,19,'right',true)
 })
 function loop(x,y,w,h){
  for(let j=0;j<2;j++){
   b.beginPath();b.strokeStyle=pen;b.lineWidth=j?1.3:2.9
   for(let k=0;k<103;k++){let a=k/15+j*2;b.lineTo(x+cos(a)*(w+j*3)+3*sin(2*a),y+h*sin(a)-4*cos(a)+j*3)}
   b.stroke()
  }
 }
 loop(369,418,41,66)
 rule(505);text('TOTAL',26,549,26,'left',true);text('EGP 2,965',394,549,26,'right',true)
 rule(577)
 b.save();b.translate(208,625);b.rotate(-.052);b.strokeStyle=pen;b.lineWidth=2.5;b.strokeRect(-150,-25,300,49);b.fillStyle=pen;b.font='bold 24px Menlo,monospace';b.textAlign='center';b.fillText('REVIEW   EGP 510',0,8);b.restore()
 b.fillStyle='#27261f';for(let x=53;x<368;){let w=1+Math.random()*4;b.fillRect(x,696,w,44);x+=w+1+Math.random()*3}
 text('INV  /  006   •   READ ONLY',210,766,13,'center')
}
print()
let W,H,s,drag=null,offset=0,goal=0
function resize(){
 W=cv.clientWidth;H=cv.clientHeight;let d=min(devicePixelRatio,2);cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);s=min(W/670,H/(innerWidth<=820?960:1070))
}
function render(t){
 c.clearRect(0,0,W,H);c.save()
 const compact=innerWidth<=820
 c.translate(W*.49,H*(compact?.48:.55)+s*offset);c.rotate(.135+.014*sin(t*.68));c.scale(s,s)
 function point(y){
  const f=y/800
  return [21*cos(f*6.4+.34*t)+15*sin(9*f+t*.4)+38*sin(f*4+t*.3)*f, y-402+6*cos(13*f+.43*t),1+.026*sin(10*f+.5*t)+.04*cos(6*f)]
 }
 c.save();c.filter='blur('+max(5,s*19)+'px)';c.fillStyle='#54330b52'
 c.beginPath()
 for(let i=0;i<2;i++)for(let k=0;k<=50;k++){
  let y=(i?50-k:k)*16,[x,h,w]=point(y);c.lineTo(x+(i?209:-209)*w+22,h+30+16*sin(y*.015))
 }
 c.fill();c.restore()
 for(let y=0;y<800;y++){
  let [x,h,w]=point(y),l=x-210*w
  c.drawImage(ticket,0,2*y,840,3,l,h,420*w,1.85)
  let depth=pow(.5+.5*cos(y*.016+t*.42),3)*.084+.10*exp(-pow((y-540-35*sin(t*.6))/42,2))+.025
  c.fillStyle='rgba(94,75,56,'+depth*.69+')';c.fillRect(l,h,420*w,1.8)
 }
 let [x,h,w]=point(799);c.beginPath()
 for(let i=0;i<=84;i++)c.lineTo(x+(-210+i*5)*w,h+(i%2?6:0))
 c.fillStyle='#ebe5d8';c.fill();c.restore()
}
function adjust(n){goal=max(-140,min(115,n));if(pause){offset=goal;render(clock)}}
cv.onpointerdown=e=>{drag=e.clientY-offset*s;cv.setPointerCapture(e.pointerId)}
cv.onpointermove=e=>{if(drag!==null)adjust((e.clientY-drag)/s)}
cv.onlostpointercapture=()=>drag=null
$('#pull').onclick=()=>{adjust(goal>0?-100:99);$('#pull').textContent=goal>0?'↑　Lift receipt':'↓　Pull receipt'}
resize();animate(t=>{offset+=(goal-offset)*.15;render(t)})
addEventListener('resize',()=>{resize();render(clock)})
$('#story').innerHTML='<div><div class="eyebrow">Statement 006</div><h2>Six charges.<br><em>Three questions.</em></h2><p>Is the backup disk still needed? Who owns the public IP? How long should you keep the snapshot?</p></div><div id="lines">'+data.map(([n,c],i)=>'<button onclick="inspect('+i+',true)"><span>0'+(i+1)+'</span>'+n+' ↗<b>'+money(c)+'</b></button>').join('')+'<p class="caption">EGP / month</p></div>'
sync()
// Invert the paper's screen transform to find a printed line after a pull.
let startPoint
cv.addEventListener('pointerdown',e=>{startPoint=[e.clientX,e.clientY]})
cv.addEventListener('pointerup',e=>{
 if(!startPoint||Math.hypot(e.clientX-startPoint[0],e.clientY-startPoint[1])>7)return
 const bounds=cv.getBoundingClientRect(),a=.135+.014*sin(clock*.68)
 const dx=(e.clientX-bounds.left-W*.49)/s,dy=(e.clientY-bounds.top-H*(innerWidth<=820?.48:.55))/s-offset
 const y=-dx*sin(a)+dy*cos(a)+402,x=dx*cos(a)+dy*sin(a)
 const i=round((y-243)/44)
 if(i>=0&&i<6&&abs(x)<255)inspect(i,true)
})
