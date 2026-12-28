const cv=$('canvas'),c=cv.getContext('2d')
let W,H,R,small,active=0,X,Y,tx,ty
const signals=[[.579,.717],[.819,.75],[.688,.187]]
const stars=Array.from({length:900},()=>[Math.random(),Math.random(),Math.random()])
const motes=Array.from({length:5500},()=>[Math.random()*2-1,Math.random(),Math.random()])
$('#story').innerHTML='<div><div class="eyebrow">Three signals</div><h2>Still on the bill.</h2><p>Even after a connection disappears, a charge can remain. Follow each signal to see what Invelian found in this sample account.</p></div><div id="echoes">'+data.slice(3).map(([n,c,s],i)=>`<button onclick="inspect(${i+3},true)"><span>${n}</span><small>${s}</small><b>${c} ↗</b></button>`).join('')+'<p>Estimated EGP per month</p></div>'
function target(i){
 active=i%3
 const [x,y]=signals[active]
 $('#signal').style.left=(small?[24,58,37][active]:x*100)+'%'
 $('#signal').style.top=(small?88:y*100)+'%'
 $('#signal span').innerHTML=data[active+3][0]+' ↗<br>EGP '+data[active+3][1]+' / mo'
 $('.soundings span').textContent='0'+(active+1)+' — 03　/　SAMPLE'
 all('#echoes button').forEach((el,k)=>el.classList.toggle('focus',k===active))
 tx=W*(small?.52:[.739,.75,.73][active]);ty=H*(small?.652:[.428,.48,.54][active])
 if(pause){X=tx;Y=ty;draw(clock)}
}
$('.soundings button').onclick=()=>target(active+1);$('#signal').onclick=()=>inspect(active+3,true)
function resize(){
 W=cv.clientWidth;H=cv.clientHeight;small=W<=820
 const d=min(devicePixelRatio,1.75);cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0)
 R=small?min(W*.433,H*.192):min(W*.222,H*.38)
 target(active);X=tx;Y=ty
}
function draw(t){
 c.clearRect(0,0,W,H)
 X+=(tx-X)*.055;Y+=(ty-Y)*.055
 c.save()
 for(const [x,y,a] of stars){
  let v=(y+.005*t*a)%1
  c.fillStyle='rgba(203,201,255,'+a*a*(x<.42?.24:.68)+')';c.fillRect(x*W,v*H,a*1.65,a*1.65)
 }
 c.translate(X,Y+sin(.76*t)*R*.036);c.scale(R,R);c.rotate(-.28+.085*sin(t*.53));c.globalCompositeOperation='lighter'
 const beat=sin(t*1.05),rise=cos(t*1.05)
 function wing(u,v){
  const a=abs(u),s=1-a
  const edge=pow(s,.74)
  let x=u*(1-.095*sin(v*PI)*s+.055*rise*a)+.09*v*v*s
  let front=-.38+.29*pow(a,.6)-.22*pow(a,4)-.074*exp(-pow((a-.14)*13,2))
  let y=front+v*edge*(.95-.37*sin(a*PI))+.055*cos(5*a+3*v+t)*s
  let z=.27*sin(5.2*a-1.2*t-1.65*v)*a+.22*beat*a*a+.11*sin(v*PI)*s+.135*exp(-a*a*58)*cos(v*3)
  return [x+.12*z,y*.81+z*.79+.05*sin(u*4+t),z]
 }
 let g=c.createLinearGradient(-1,-.2,1,.15)
 ;['#5071cc','#5ae1ff','#919bff','#ede9ff','#9580ff','#a488fc','#ffbfef'].forEach((s,i)=>g.addColorStop(i/6,s))
 c.strokeStyle=g
 for(let j=0;j<10;j++){
  c.beginPath();c.moveTo(.058+.005*j,.32);c.bezierCurveTo(.07,.84,.49+.08*sin(t),.96,.34+.11*sin(t+j*.01),1.62)
  c.lineWidth=.002;c.globalAlpha=.14;c.stroke()
 }
 for(let j=0;j<=122;j++){
  c.beginPath()
  for(let i=-115;i<=115;i++){let [x,y]=wing(i/115,j/122);c.lineTo(x,y)}
  c.globalAlpha=j===0||j===122?.9:.07+.2*pow(cos(j*.17+.25*t),10);c.lineWidth=.0022;c.stroke()
 }
 for(let j=-68;j<=68;j++){
  c.beginPath()
  for(let i=0;i<=46;i++){let [x,y]=wing(j/68,i/46);c.lineTo(x,y)}
  c.globalAlpha=.09+.1*pow(cos(j*.33),6);c.lineWidth=.0017;c.stroke()
 }
 c.fillStyle=g
 for(const [a,b,q] of motes){
  let [x,y]=wing(a,b),r=.001+pow(q,7)*.007
  c.globalAlpha=.25+.69*q;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
 }
 for(let d of [-1,1]){
  for(let i=0;i<18;i++){
   let [x,y]=wing(d*(.13+i*.003),0)
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+.05*d,y-.06,x+.02*d,y-.15,x-.024*d,y-.16+i*.001)
   c.globalAlpha=.32;c.lineWidth=.0025;c.stroke()
  }
 }
 c.restore()
}
resize();addEventListener('resize',resize);animate(draw);sync()
$('#map').insertAdjacentHTML('beforeend','<div id="guide">'+logo+'</div>')
function track(){
 const el=$('.node.active')||$('.node')
 $('#guide').style.left=el.style.getPropertyValue('--x')
 $('#guide').style.top='calc('+el.style.getPropertyValue('--y')+' - '+(el.offsetHeight/2+12)+'px)'
}
new MutationObserver(track).observe($('#map'),{subtree:true,attributes:true,attributeFilter:['class']})
addEventListener('resize',track);track()
