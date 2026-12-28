/* The sea floor, the ray and its shadow. Everything is placed in CSS pixels from the
   top left, so page.js can steer the ray with ordinary layout measurements.
   The outline functions lead() and trail() also draw the flat glyph used as the logo. */
window.RayShape = {
  lead: s => .41 - .02 * s - .56 * Math.pow(s, 2.5),
  trail: s => -.50 + .33 * (1 - Math.pow(1 - s, 2.3)),
  glyph(k = 100) {
    const p = [], n = 26, f = (x, y) => (x * k).toFixed(1) + ' ' + (-y * k).toFixed(1)
    for (let i = 0; i <= n; i++) { const s = i / n; if (s > .19) p.push(f(s, this.lead(s))) }
    for (let i = n; i >= 0; i--) p.push(f(i / n, this.trail(i / n)))
    for (let i = 0; i <= n; i++) p.push(f(-i / n, this.trail(i / n)))
    for (let i = n; i >= 0; i--) { const s = i / n; if (s > .19) p.push(f(-s, this.lead(s))) }
    const horn = d => `L${f(d * .19, .40)}Q${f(d * .20, .56)} ${f(d * .10, .62)}Q${f(d * .115, .48)} ${f(d * .08, .39)}`
    return 'M' + p.join('L') + horn(-1) + horn(1).replace(/L(.*?)Q(.*?) (.*? .*?)Q(.*? .*?) (.*)/, '') +
      `L${f(.08, .39)}Q${f(.115, .48)} ${f(.10, .62)}Q${f(.20, .56)} ${f(.19, .40)}Z` +
      `M${f(-.022, -.47)}Q${f(-.02, -.85)} ${f(.07, -1.2)}Q${f(.05, -.85)} ${f(.022, -.47)}Z`
  },
}
window.makeSea = function (canvas, top) {
  const G = canvas.getContext('webgl', { antialias: false, alpha: false }), T = top.getContext('webgl', { antialias: true, alpha: true })
  if (!G || !T) return null
  const water = `
  precision highp float;
  vec2 h2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
  float web(vec2 p,float t){            // light gathered into a net: distance to the nearest cell wall
    vec2 g=floor(p),f=fract(p); float a=9.,b=9.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y),r=h2(g+o); r=.5+.42*sin(t+6.283*r); float d=length(o+r-f); if(d<a){b=a;a=d;}else if(d<b)b=d; }
    return b-a;
  }
  float sun(vec2 p,float t){
    p+=.22*vec2(sin(p.y*1.7+t*.7),cos(p.x*1.5-t*.6));
    float a=web(p,t*.9), b=web(p*1.63+vec2(3.1,1.7)+.12*sin(t*.5),t*1.1+2.);
    return pow(1.-smoothstep(0.,.30,a),3.4)*.62+pow(1.-smoothstep(0.,.26,b),3.4)*.46+.10*(1.-a)*(1.-b);
  }`
  const FLOOR = water + `
  uniform vec2 res; uniform float t,deep,dpr; uniform sampler2D sh;
  float n1(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y); }
  void main(){
    vec2 q=vec2(gl_FragCoord.x,res.y*dpr-gl_FragCoord.y)/dpr, uv=q/res;
    float k=min(res.x,1500.)/1360.; vec2 p=q/(212.*max(k,.6));
    vec3 sand=mix(vec3(.74,.90,.83),vec3(.33,.74,.78),clamp(uv.y*.75+uv.x*.38-.12,0.,1.));
    float rip=sin(p.y*22.+p.x*6.+5.*n1(p*2.4)); sand*=1.+.018*rip*(1.-deep);
    vec3 c=mix(sand,vec3(.045,.42,.55),smoothstep(0.,.5,deep)); c=mix(c,vec3(.02,.145,.27)*(1.15-uv.y*.45),smoothstep(.42,1.,deep));
    float s=0.; vec2 su=vec2(uv.x,1.-uv.y); for(int i=0;i<12;i++){ float a=float(i)*2.4,r=sqrt(float(i)+.5)*4.4*k; s+=texture2D(sh,su+vec2(cos(a),sin(a))*r*1.5/res,3.2).r; } s/=12.;
    float g=sun(p,t)*mix(1.,.16,smoothstep(0.,.95,deep));
    float calm=(1.-deep)*smoothstep(.62,.12,uv.x)*.55;
    c+=vec3(.95,1.,.90)*g*.34*(1.-s*.94)*(1.-calm);
    c=mix(c,c*vec3(.30,.52,.60),s*mix(.86,.5,deep));
    gl_FragColor=vec4(c,1.);
  }`
  const VERT = `
  attribute vec3 a; uniform vec2 res,pos,off; uniform float size,head,beat,amp; varying vec3 nrm; varying vec2 skin,at; varying float part;
  float lead(float s){return .41-.02*s-.56*pow(s,2.5);} float trail(float s){return -.50+.33*(1.-pow(1.-s,2.3));}
  vec3 surf(vec2 q,float k){
    if(k>1.5){ float v=q.y; return vec3(q.x*.013*(1.-v*.85)+.10*v*v*sin(beat*.5-v*2.2),-.47-.86*v,.03); }
    if(abs(k)>.5){ float v=q.y; return vec3(k*(.135+.055*sin(v*2.5)-.05*v+q.x*.042*(1.-.62*v)),.33+.29*v,.05+.05*sin(v*2.)); }
    float s=abs(q.x), y=mix(trail(s),lead(s),q.y), arc=pow(s,1.55);
    float w=sin(beat-1.5*s), z=amp*arc*(.36*w+.05)+.17*exp(-s*s*24.)*pow(max(sin(3.1416*clamp(q.y*.94+.03,0.,1.)),0.),.7)+.05*(1.-s);
    return vec3(q.x*(1.-.15*amp*arc*w*w-.05*amp*arc), y-.05*arc*amp*cos(beat-1.5*s), z);
  }
  void main(){
    vec3 p=surf(a.xy,a.z); part=a.z; skin=vec2(abs(a.x),mix(trail(abs(a.x)),lead(abs(a.x)),a.y));
    float e=.012; vec3 du=surf(a.xy+vec2(e,0),a.z)-surf(a.xy-vec2(e,0),a.z),dv=surf(a.xy+vec2(0,e),a.z)-surf(a.xy-vec2(0,e),a.z);
    nrm=abs(a.z)>.5?vec3(0,0,1):normalize(cross(du,dv)); if(nrm.z<0.)nrm=-nrm;
    float c=cos(head),s=sin(head); mat2 R=mat2(c,s,-s,c);
    vec2 w=R*p.xy*(1.+p.z*.42); nrm.xy=R*nrm.xy; w.y=-w.y;
    at=pos+w*size+off*(1.+p.z*1.4); gl_Position=vec4(at/res*vec2(2,-2)+vec2(-1,1),0.,1.);
  }`
  const SKIN = water + `
  uniform float t,deep,k; varying vec3 nrm; varying vec2 skin,at; varying float part;
  float lead(float s){return .41-.02*s-.56*pow(s,2.5);} float trail(float s){return -.50+.33*(1.-pow(1.-s,2.3));}
  void main(){
    vec3 L=normalize(vec3(-.45,.5,.8)); float d=max(dot(normalize(nrm),L),0.);
    vec3 dark=vec3(.030,.085,.135), c=dark*(.55+.9*d)+vec3(.05,.12,.16)*pow(d,5.)*1.5;
    if(abs(part)<.5){
      float s=skin.x,y=skin.y, le=lead(s)-y, tr=y-trail(s);
      float patch_=smoothstep(.03,.085,le)*smoothstep(-.03,.05,y-.10-(s-.1)*.36)*smoothstep(.07,.17,s)*smoothstep(.62,.30,s);
      c=mix(c,vec3(.56,.70,.74)*(.42+.62*d),patch_*.72);
      c+=vec3(.16,.28,.32)*smoothstep(.05,.0,tr)*.5*smoothstep(.1,.3,s);
      c+=vec3(.20,.34,.38)*smoothstep(.02,.0,le)*.55;
      float gill=0.; for(int i=0;i<4;i++){ float g=.02-.055*float(i); gill+=smoothstep(.007,.0,abs(y-g-s*.16))*smoothstep(.07,.09,s)*smoothstep(.17,.14,s); } c*=1.-gill*.35;
    }
    c+=vec3(.55,.75,.72)*sun(at/(212.*max(k,.6))*1.2+7.,t*1.1)*.30*d*(1.-deep*.8);
    c=mix(c,vec3(.03,.22,.36),deep*.45);
    gl_FragColor=vec4(c,1.);
  }`
  const kit = gl => {
    const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o }
    const buf = a => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return b }
    gl.enableVertexAttribArray(0)
    return { buf, prog(v, f) { const p = gl.createProgram(), u = {}; gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p, u: n => u[n] ??= gl.getUniformLocation(p, n) } },
      bind(b) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0) } }
  }
  const mesh = []
  const sheet = (nu, nv, k) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = a => a / nu * 2 - 1, v = b => b / nv, q = [[i, j], [i + 1, j], [i, j + 1], [i, j + 1], [i + 1, j], [i + 1, j + 1]]; q.forEach(([a, b]) => mesh.push(u(a), v(b), k)) } }
  sheet(4, 24, 2); sheet(6, 14, 1); sheet(6, 14, -1); sheet(120, 26, 0)
  const low = kit(G), high = kit(T), S = 512
  const floor = low.prog('attribute vec3 a;void main(){gl_Position=vec4(a.xy,0,1);}', FLOOR), dark = low.prog(VERT, 'precision mediump float;void main(){gl_FragColor=vec4(1);}'), ray = high.prog(VERT, SKIN)
  const tri = low.buf([-1, -1, 0, 3, -1, 0, -1, 3, 0]), shape = low.buf(mesh), shape2 = high.buf(mesh)
  const tex = G.createTexture(), fbo = G.createFramebuffer()
  G.bindTexture(G.TEXTURE_2D, tex); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, S, S, 0, G.RGBA, G.UNSIGNED_BYTE, null)
  for (const [a, b] of [[G.TEXTURE_MIN_FILTER, G.LINEAR_MIPMAP_LINEAR], [G.TEXTURE_MAG_FILTER, G.LINEAR], [G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE]]) G.texParameteri(G.TEXTURE_2D, a, b)
  G.bindFramebuffer(G.FRAMEBUFFER, fbo); G.framebufferTexture2D(G.FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.TEXTURE_2D, tex, 0)
  let W = 1, H = 1
  function body(gl, K, P, b, s, off) {
    gl.useProgram(P.p); K.bind(b)
    gl.uniform2f(P.u('res'), W, H); gl.uniform2f(P.u('pos'), s.x, s.y); gl.uniform2f(P.u('off'), off[0], off[1])
    gl.uniform1f(P.u('size'), s.size); gl.uniform1f(P.u('head'), s.head); gl.uniform1f(P.u('beat'), s.beat); gl.uniform1f(P.u('amp'), s.amp)
    gl.uniform1f(P.u('t'), s.t); gl.uniform1f(P.u('deep'), s.deep); gl.uniform1f(P.u('k'), Math.min(W, 1500) / 1360)
    gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 3)
  }
  return {
    resize(w, h) {
      W = w; H = h; const d = devicePixelRatio || 1, a = Math.min(d, 1.25), b = Math.min(d, 2)
      canvas.width = Math.round(w * a); canvas.height = Math.round(h * a); top.width = Math.round(w * b); top.height = Math.round(h * b)
    },
    draw(s) {
      const on = s.x > -s.size * 2 && s.x < W + s.size * 2 && s.y > -s.size * 2 && s.y < H + s.size * 2
      G.bindFramebuffer(G.FRAMEBUFFER, fbo); G.viewport(0, 0, S, S); G.clearColor(0, 0, 0, 1); G.clear(G.COLOR_BUFFER_BIT)
      if (on) body(G, low, dark, shape, s, [s.size * .20 * s.lift, s.size * .34 * s.lift])
      G.generateMipmap(G.TEXTURE_2D)
      G.bindFramebuffer(G.FRAMEBUFFER, null); G.viewport(0, 0, canvas.width, canvas.height)
      G.useProgram(floor.p); low.bind(tri); G.uniform2f(floor.u('res'), W, H); G.uniform1f(floor.u('dpr'), canvas.width / W); G.uniform1f(floor.u('t'), s.t); G.uniform1f(floor.u('deep'), s.deep)
      G.drawArrays(G.TRIANGLES, 0, 3)
      T.viewport(0, 0, top.width, top.height); T.clearColor(0, 0, 0, 0); T.clear(T.COLOR_BUFFER_BIT)
      if (on) body(T, high, ray, shape2, s, [0, 0])
    },
  }
}
