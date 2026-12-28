// Contours run wingtip to wingtip. Phase lag increases toward the flexible edges.
function render(c,t){
 const {sin,cos,abs,pow,exp}=Math
 c.rotate(-.18+.048*sin(t*.4));c.translate(-5,-15)
 const lines=progress>.94?19:90
 const g=c.createLinearGradient(-250,-110,216,128)
 ;['#89d9c3','#cffdf0','#43aa9f','#9dfce9','#edfffc','#65c8c2','#22847e'].forEach((s,i)=>g.addColorStop(i/6,s))
 c.strokeStyle=g
 for(let j=0;j<=lines;j++){
  const f=j/lines
  c.beginPath()
  for(let i=-120;i<=120;i++){
   const u=i/120,b=abs(u),w=1-b
   let x=259*u*(1-.025*sin(4*f+t)+.04*u)+18*f
   let y= -92+181*f+32*exp(-b*b*34)*f-115*pow(b,2.5)*f
   y+=34*sin(b*5.4+f*2-.7*t)*b+25*cos(b*6-f*3+t*.52)*w
   y-=42*pow(b,6)+38*pow(b,1.5)*cos(1.05*t-2*b+2*f)
   y+=28*sin(u*4+t*.43)+f*f*28*sin(b*6+.6*t)
   y+=pow(b,6)*(1-f)*45
   c.lineTo(x,y)
  }
  c.lineWidth=lines<20?3:j%15===0?1.35:.8
  c.globalAlpha=.46+.43*pow(cos(f*6-.6*t),2);c.stroke()
 }
 c.globalAlpha=.7
 for(let j=0;j<4;j++){
  c.beginPath();c.moveTo(12+j,61);c.bezierCurveTo(25,140,-72+24*sin(t*.66),145,-68+26*sin(t*.64+j*.06),219)
  c.lineWidth=.8;c.stroke()
 }
}
