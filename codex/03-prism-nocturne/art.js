// Two tapered crowns share a beveled equator. Project faces from far to near.
function render(c,t){
 const {cos,sin,PI}=Math
 c.rotate(.24+.043*sin(t*.43))
 const phase=.43+.34*sin(.37*t),pitch=.22+.07*cos(.36*t)
 function point(r,y,a){return [r*cos(a),y*cos(pitch)+r*sin(a)*sin(pitch),r*sin(a)*cos(pitch)-y*sin(pitch)]}
 const tiers=[[0,-221],[130,-18],[130,10],[0,221]]
 const mesh=tiers.map(([r,h])=>Array.from({length:6},(_,i)=>point(r,h,i*PI/3+phase)))
 let faces=[]
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){
  let b=(i+1)%6,points=[mesh[j][i],mesh[j][b],mesh[j+1][b],mesh[j+1][i]]
  faces.push({points,z:points.reduce((s,p)=>s+p[2],0),i,j})
 }
 const palettes=[['#cadfff','#4779ca','#122c6a','#060d26','#9dc8fe'],['#e0f5ff','#74aaff','#173563','#395fa5','#e6f9ff'],['#233754','#111d35','#0e1d39','#0f2c72','#9ec4ff'],['#effaff','#2d69ac','#102d67','#729ff2','#081738']]
 function face(ps){
  c.beginPath();for(const [x,y] of ps)c.lineTo(x,y);c.closePath()
 }
 for(const {points:p,i,j,z} of faces.sort((a,b)=>a.z-b.z)){
  const [a,b,d,e]=p,tip=j===0?a:d,base=j===0?d:a
  face(p);c.save();c.clip()
  let g=c.createLinearGradient(tip[0],tip[1],base[0],base[1])
  const cols=palettes[(i+2*j)%4]
  cols.forEach((s,k)=>g.addColorStop([0,.29,.64,.93,1][k],s))
  c.fillStyle=g;c.globalAlpha=z<0?.65:.85;c.fill()
  if(j!==1){
   let left=j===0?e:a,right=j===0?d:b
   for(let k=1;k<=8;k++){
    const f=k/9
    face([tip,[left[0]*(1-f)+right[0]*f,left[1]*(1-f)+right[1]*f],right])
    c.fillStyle=k===6?'#cef3ff44':'#00092a1a';c.fill()
   }
  }
  let shift=55*sin(t*.42)+i*12
  let sheen=c.createLinearGradient(-85,-120+shift,40,39+shift)
  for(let [n,color] of [[0,'#738aff00'],[.49,'#83bfff33'],[.5,'#e5fcff99'],[.52,'#99c9ff66'],[1,'#04153900']])sheen.addColorStop(n,color)
  c.fillStyle=sheen;c.fillRect(-200,-240,400,480);c.restore()
  face(p);c.strokeStyle=z<0?'#87beff72':'#d6f6ffce';c.lineWidth=.85;c.stroke()
 }
}
