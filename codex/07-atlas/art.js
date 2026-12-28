const cv=$('canvas'),ctx=cv.getContext('2d')
let W,H,selected=0
const pins=[[.162,.71],[.523,.836],[.829,.681]]
$('#pins').innerHTML=pins.map(([x,y],i)=>`<button class="pin" onclick="inspect(${i+3},true)" style="left:${x*100}%;top:${y*100}%"><b>${data[i+3][0]} ↗</b>EGP ${data[i+3][1]}</button>`).join('')
function scan(n){
 selected=n%3;all('.pin').forEach((el,i)=>el.classList.toggle('active',i===selected))
 $('.readout span').textContent='0'+(selected+1)+' / 03　•　Sample terrain'
}
$('#scan').onclick=()=>scan(selected+1);scan(0)
function size(){
 const d=min(1.65,devicePixelRatio);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)
}
size()
const fog=Array.from({length:380},()=>[Math.random(),Math.random(),Math.random()])
function ridge(t){
 const c=ctx;c.clearRect(0,0,W,H)
 for(let [a,b,r] of fog){c.fillStyle='rgba(187,211,255,'+r*.42+')';c.fillRect(a*W,b*H,r*1.6,r*1.6)}
 const lines=115,cols=min(440,round(W/2.7))
 for(let j=0;j<=lines;j++){
  let z=j/lines
  c.beginPath();c.moveTo(-2,H)
  for(let i=0;i<=cols;i++){
   let u=i/cols,x=u*W,drift=.11*t
   let v=z+.036*sin(12*u+drift)
   let high=.19*exp(-pow((u-.12-v*.08)*5.3,2)-pow((v-.26)*3.2,2))+.23*exp(-pow((u-.93+v*.17)*5.2,2)-pow((v-.32)*3.3,2))
   let ripples=sin(15*u+8*v+drift)*.037+sin(27*u-13*v+drift)*.017+sin(57*u+17*v)*.009+sin(102*u+29*v)*.003
   let y=.677+z*.48-high+ripples-.043*cos(6*u+9*v)
   c.lineTo(x,y*H)
  }
  c.lineTo(W+1,H+3);c.closePath()
  c.fillStyle='hsl(224,84%,'+(9+13*(1-z))+'%)';c.fill()
  let a=pow(.5+.5*cos(16*z-t*.45),6)
  c.strokeStyle='hsla('+(217+10*sin(z*7))+',100%,'+(54+23*a+7*(1-z))+'%,'+(.36+.48*a)+')'
  c.lineWidth=.7+1.05*a;c.stroke()
 }
 const fade=c.createLinearGradient(0,H*.85,0,H)
 fade.addColorStop(0,'#04091600');fade.addColorStop(1,'#040916');c.fillStyle=fade;c.fillRect(0,H*.85,W,H*.15)
}
addEventListener('resize',()=>{size();ridge(clock)})
animate(ridge)
$('#story').innerHTML='<h2>Small peaks add up.</h2><p>Three items look idle. Together they account for 17.2% of this month’s EGP 2,965 estimate. Select a column to investigate.</p><div id="profile">'+data.map(([n,c],i)=>'<button onclick="inspect('+i+',true)" style="height:'+c/20.5+'%"><span><small>'+n+'</small>'+money(c)+'</span></button>').join('')+'</div><p class="caption">EGP / month　·　Acme Production</p>'
sync()
