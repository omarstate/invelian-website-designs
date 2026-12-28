function render(c,t){
 const {sin,cos,PI}=Math
 const shadow=c.createRadialGradient(0,0,0,0,0,212)
 shadow.addColorStop(0,'#624e3244');shadow.addColorStop(1,'#87765700')
 c.save();c.translate(0,155);c.scale(1,.11);c.fillStyle=shadow;c.fillRect(-220,-220,440,440);c.restore()
 c.translate(0,-20)
 const sweep=.5-.5*cos(t*.56)
 for(let j=0;j<16;j++){
  let f=j/15,a=(f-.54)*(.68+.61*sweep)-.24
  c.save();c.translate(148*(f-.5),31*(f-.5));c.rotate(a);c.scale(.84+.13*cos(a),1)
  c.beginPath();c.moveTo(0,-157);c.lineTo(156,120);c.lineTo(-156,120);c.closePath()
  let g=c.createLinearGradient(-130,118,120,-35)
  ;['#362f29bd','#fffdf74a','#b2a28549','#ffffffae','#aa865b40','#39332da3'].forEach((s,i)=>g.addColorStop(i/5,s))
  c.fillStyle=g;c.fill();c.lineJoin='round';c.lineWidth=2;c.strokeStyle='#5e55477a';c.stroke()
  c.save();c.clip()
  for(let side of [-1,1]){
   c.beginPath();c.moveTo(0,-157);c.lineTo(side*156,120);c.lineTo(0,42);c.closePath()
   c.fillStyle=side===1?'#fbfcff47':'#86715321';c.fill()
  }
  c.restore();c.translate(-1,1.5);c.beginPath();c.moveTo(-156,120);c.lineTo(0,-157);c.lineTo(156,120);c.closePath();c.strokeStyle='#ffffffeb';c.lineWidth=1.45;c.stroke();c.restore()
 }
}
