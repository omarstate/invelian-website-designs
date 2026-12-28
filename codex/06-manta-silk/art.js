// A continuous folded sheet. Surface normals determine the satin highlights.
function render(c,t){
 const {sin,cos,abs,pow,exp,PI}=Math
 c.rotate(-.16+.06*sin(t*.44));c.translate(0,20)
 const rows=progress>.94?30:86,cols=progress>.94?40:110
 let last
 for(let j=0;j<=rows;j++){
  const v=j/rows
  let row=[]
  for(let i=0;i<=cols;i++){
   const u=i/cols*2-1,b=abs(u)
   const phase=4.4*u-2.55*v+.76*sin(t*.74)+.35
   const wave=sin(phase),lift=cos(phase)
   const x=261*u*(1-.65*v*v)+28*sin(3.5*v+t*.6)+21*v
   const y= -85+195*v-42*b*b+wave*(39+39*b)+20*sin(t*.83+5*b)*b+v*v*30*cos(6*u+t*.62)
   const z=lift*76+v*62+29*sin(7*u+1.1*v+t*.37)
   row.push([x,y,z])
   if(!j||!i)continue
   const a=last[i-1],d=last[i],e=row[i-1]
   const dx=d[0]-a[0],dy=d[1]-a[1],dz=d[2]-a[2],ex=e[0]-a[0],ey=e[1]-a[1],ez=e[2]-a[2]
   let nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex
   const norm=Math.sqrt(nx*nx+ny*ny+nz*nz)||1
   let light=abs((nx*.52+ny*.53+nz*.67)/norm)
   let l=21+light*59+12*pow(light,12)+6*sin(6*v+u*4)+2.1*cos(j*2.4)
   c.fillStyle=c.strokeStyle='hsl('+(213+12*v)+' 57% '+l+'%)'
   c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(d[0],d[1]);c.lineTo(x,y);c.lineTo(e[0],e[1]);c.closePath();c.fill();c.lineWidth=.85;c.stroke()
  }
  last=row
 }
}
