/* One machined platter, ray-traced per pixel. The face is turned on a lathe, so its grooves run
   in circles and light gathers into fans that stay put while the engraving turns beneath them.
   The legend is drawn to a strip of texture and wrapped around the rim, as on a coin. */
window.makeDisk = async function (canvas, legend) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const frag = `#version 300 es
  precision highp float; out vec4 o;
  uniform vec2 res,pos; uniform float R,px,pitch,yaw,spin,fade; uniform sampler2D tx;
  const float H=.05,HOLE=.155,HUB=.40;
  float h1(float x){return fract(sin(x*127.1)*43758.5);} float n1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
  mat3 M;
  float room(vec3 d){ // a grey studio with two long windows
    float a=.30+.34*smoothstep(-.7,.9,d.y);
    a+=.75*smoothstep(.30,.0,abs(d.x+.52-d.y*.2))*smoothstep(-.3,.3,d.y);
    a+=.40*smoothstep(.22,.0,abs(d.x-.66)); return a;
  }
  vec3 metal(vec3 n,vec3 T,vec3 v,vec3 base,float rough){
    vec3 c=base*room(M*reflect(v,n))*.86; float s=0.;
    vec3 Ls[3]; Ls[0]=normalize(vec3(-.55,.75,.72)); Ls[1]=normalize(vec3(.85,.25,.55)); Ls[2]=normalize(vec3(-.2,-.85,.62));
    float w[3]; w[0]=1.05; w[1]=.62; w[2]=.34;
    for(int i=0;i<3;i++){ vec3 h=normalize(Ls[i]*M-v); float th=dot(T,h),nh=max(dot(n,h),0.); s+=w[i]*(pow(max(0.,1.-th*th),rough)*pow(nh,3.)); }
    vec3 x=c*.72+(base*.72+.28)*s*.92; return x*1.12/(1.+x*.30);
  }
  vec4 look(vec2 uv){
    vec3 ro=vec3(0,0,5.6)*M, rd=normalize(vec3(uv,-5.6))*M;
    float best=99.; vec3 col=vec3(0); float a=0.;
    float t=(H-ro.z)/rd.z; vec3 p=ro+rd*t; float r=length(p.xy);
    vec3 steel=vec3(.80,.825,.835), brass=vec3(.87,.665,.27);
    if(rd.z<0.&&r<1.&&r>HOLE){
      vec2 e=p.xy/r; vec3 er=vec3(e,0),et=vec3(-e.y,e.x,0); float th=atan(p.y,p.x)-spin;
      bool hub=r<HUB; vec3 base=hub?brass:steel;
      float g=n1(r*640.)*.6+n1(r*1510.+n1(th*2.)*2.)*.4; vec3 n=vec3(0,0,1)+er*(g-.5)*.085;
      n+=er*(smoothstep(.978,.992,r)*.9-smoothstep(HOLE+.018,HOLE+.004,r)*.9);                 // chamfers
      n+=er*(smoothstep(.012,.0,abs(r-HUB-.008))*.8-smoothstep(.010,.0,abs(r-HUB+.016))*.7);   // step down from the hub
      n+=er*smoothstep(.006,.0,abs(r-.925))*.5-er*smoothstep(.006,.0,abs(r-.60))*.5;            // two scribed lines
      float ink=0.;
      if(r>.62&&r<.91){
        vec2 q=vec2(-th/6.2831853,(r-.62)/.29); float k=1.1/R; vec2 du=vec2(k/(6.283*r),0),dv=vec2(0,k/.29);
        float a0=texture(tx,q).r; ink=a0;
        n+=(et*-(texture(tx,q-du).r-texture(tx,q+du).r)-er*(texture(tx,q+dv).r-texture(tx,q-dv).r))*.85;
      }
      if(hub){ // six screws
        float s=mod(th+.5236,1.0472)-.5236; vec2 c=vec2(r*cos(s)-.285,r*sin(s)); float d=length(c);
        n+=er*0.; if(d<.036){ base=steel*.8; vec2 w=c/max(d,1e-3); n+=(er*w.x+et*w.y)*smoothstep(.022,.034,d)*.8; if(abs(c.x*.5+c.y*.86)<.005&&d<.026)base*=.28; } else base*=mix(.45,1.,smoothstep(.036,.050,d));
      }
      n=normalize(n); vec3 T=normalize(et-n*dot(et,n));
      col=metal(n,T,rd,base,hub?26.:42.)*mix(1.,.34,ink); best=t; a=1.;
    }
    // rim and the wall of the centre hole
    float A=dot(rd.xy,rd.xy);
    for(int i=0;i<2;i++){
      float rad=i==0?1.:HOLE, B=dot(ro.xy,rd.xy), C=dot(ro.xy,ro.xy)-rad*rad, D=B*B-A*C; if(D<0.||A<1e-6)continue;
      float u=(-B+(i==0?-1.:1.)*sqrt(D))/A; vec3 q=ro+rd*u;
      if(abs(q.z)<H&&u<best){ vec3 n=vec3(q.xy/rad,0)*(i==0?1.:-1.); vec3 T=vec3(-n.y,n.x,0); float g=.86+.28*n1(q.z*900.); col=metal(n,vec3(0,0,1),rd,i==0?vec3(.62,.645,.655):vec3(.45,.33,.12),14.)*g*(i==0?.9:.5); best=u; a=1.; }
    }
    return vec4(col,1.)*a;
  }
  void main(){
    vec2 q=vec2(gl_FragCoord.x,res.y*px-gl_FragCoord.y)/px, uv=(q-pos)/R; uv.y=-uv.y;
    if(max(abs(uv.x),abs(uv.y))>1.75){ o=vec4(0); return; }
    float cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw);
    M=mat3(cy,0,-sy,0,1,0,sy,0,cy)*mat3(1,0,0,0,cp,-sp,0,sp,cp);
    vec4 c=vec4(0); for(int i=0;i<4;i++) c+=look(uv+(vec2(i&1,i>>1)-.5)*.5/(R*px)); c*=.25;
    vec2 su=uv-vec2(.13,-.20); vec3 ro=vec3(0,0,5.6)*M, rd=normalize(vec3(su,-5.6))*M; float t=-ro.z/rd.z; float r=length((ro+rd*t).xy);
    float s=.42*mix(.35,1.,smoothstep(.12,.6,r))*smoothstep(1.22,.72,r)*smoothstep(.02,.14,abs(rd.z));
    o=(c+vec4(0,0,0,s)*(1.-c.a))*fade;
  }`
  const sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x }
  const p = gl.createProgram()
  gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 a=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(a*2.-1.,0,1);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(p); gl.useProgram(p)
  gl.bindVertexArray(gl.createVertexArray())
  const u = {}, U = n => u[n] ??= gl.getUniformLocation(p, n)

  // Legend: one full turn of the rim. Letter spacing is solved so the text closes on itself.
  const w = 4096, h = 240, c = document.createElement('canvas'); c.width = w; c.height = h
  try { await Promise.race([document.fonts.load('700 100px Archivo'), new Promise(r => setTimeout(r, 1500))]) } catch {}
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textBaseline = 'middle'
  const line = (text, size, y, weight) => {
    g.font = `${weight} ${size}px Archivo, Arial`; if ('fontStretch' in g) g.fontStretch = 'expanded'
    const all = [...text], width = () => all.reduce((s, ch) => s + g.measureText(ch).width, 0)
    let sum = width(), gap = (w - sum) / all.length
    while (gap < size * .07) { size -= 2; g.font = `${weight} ${size}px Archivo, Arial`; sum = width(); gap = (w - sum) / all.length }
    let x = gap / 2
    for (const ch of all) { g.fillText(ch, x, y); x += g.measureText(ch).width + gap }
  }
  line(legend[0], 120, 84, 650); line(legend[1], 40, 190, 600)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  let W, He, D
  return {
    resize(a, b) { W = a; He = b; D = Math.min(devicePixelRatio || 1, 1.6); canvas.width = Math.round(a * D); canvas.height = Math.round(b * D); gl.viewport(0, 0, canvas.width, canvas.height) },
    draw(s) {
      gl.uniform2f(U('res'), W, He); gl.uniform2f(U('pos'), s.x, s.y); gl.uniform1f(U('px'), canvas.width / W); gl.uniform1f(U('R'), Math.max(1, s.r))
      for (const k of ['pitch', 'yaw', 'spin', 'fade']) gl.uniform1f(U(k), s[k])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
