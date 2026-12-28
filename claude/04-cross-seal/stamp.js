/* Two tools. sealArt() makes one print of the seal, with uneven ink. makeStamp() draws the wooden
   stamp itself, seen from above, by marching rays through a turned profile. */
function sealArt(size, lines, seed = 1) {
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), R = size / 2, u = R / 100; c.width = c.height = size
  const col = getComputedStyle(document.documentElement).getPropertyValue('--violet').trim() || '#4a2cae', face = '"Sofia Sans Extra Condensed","Arial Narrow",sans-serif'
  g.translate(R, R); g.strokeStyle = g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'
  const ring = (r, w) => { g.lineWidth = w * u; g.beginPath(); g.arc(0, 0, r * u, 0, 7); g.stroke() }; ring(93, 5); ring(86, 1.4); ring(60, 1.6)
  const around = (text, r, from, dir) => {
    g.font = `800 ${19 * u}px ${face}`; const w = [...text].map(ch => g.measureText(ch).width + 1.5 * u), full = w.reduce((a, b) => a + b, 0); let a = from - dir * full / 2 / (r * u)
    ;[...text].forEach((ch, i) => { a += dir * w[i] / 2 / (r * u); g.save(); g.rotate(a); g.translate(0, -dir * r * u); g.fillText(ch, 0, 0); g.restore(); a += dir * w[i] / 2 / (r * u) })
  }
  around(lines[0], 73, 0, 1); around(lines[1], 73, 0, -1)
  for (const s of [-1, 1]) { g.save(); g.rotate(s * Math.PI / 2); g.beginPath(); g.arc(0, -73 * u, 3.4 * u, 0, 7); g.fill(); g.restore() }
  g.font = `850 ${36 * u}px ${face}`; g.fillText(lines[2], 0, -10 * u); g.font = `800 ${23 * u}px ${face}`; g.fillText(lines[3], 0, 20 * u)
  // Ink: pressure varies slowly across the print, paper tooth breaks it up, edges hold more.
  const im = g.getImageData(0, 0, size, size), d = im.data, h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return s - Math.floor(s) }
  const soft = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const k = (y * size + x) * 4 + 3; if (!d[k]) continue
    const X = x / u, Y = y / u, press = .60 + .62 * soft(X / 46, Y / 46), tooth = soft(X / 1.7, Y / 1.7) * .6 + soft(X / 4.2 + 9, Y / 4.2) * .4
    d[k] *= Math.max(0, Math.min(1, (press - tooth * .72) * 2.1)) * .94
  }
  g.putImageData(im, 0, 0); return c
}

function makeStamp(host) {
  const c = document.createElement('canvas'); c.className = 'stamp'; host.append(c)
  const gl = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); if (!gl) return null
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', fs = `precision highp float;
  uniform vec2 res,mid;uniform float unit,H,tilt,fade;
  const float E=15.;
  float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
  vec3 turn(vec3 p){float a=tilt;p.z-=H;float s=sin(a),k=cos(a);vec2 d=normalize(vec2(.62,-.78));float u=dot(p.xy,d);vec2 v=p.xy-d*u;float z=p.z*k+u*s;u=u*k-p.z*s;return vec3(v+d*u,z);}
  vec2 map(vec3 q){vec3 p=turn(q);vec2 r=vec2(length(p.xy),p.z);
    float rub=box(r-vec2(0.,.09),vec2(1.,.09),.02);
    float base=box(r-vec2(0.,.42),vec2(1.07,.23),.09);
    float brass=box(r-vec2(0.,.71),vec2(.80,.07),.03);
    float neck=box(r-vec2(0.,1.30),vec2(.27,.62),.1);
    float knob=length((r-vec2(0.,2.42))*vec2(1.,.86))-.72;
    float wood=smin(smin(base,neck,.34),knob,.36);
    vec2 m=vec2(wood,1.);if(rub<m.x)m=vec2(rub,2.);if(brass<m.x)m=vec2(brass,3.);return m;}
  float n1(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=vec4(0.,57.,113.,170.)+dot(i,vec3(1.,57.,113.));vec4 a=fract(sin(h)*43758.5),b=fract(sin(h+1.)*43758.5);vec4 x=mix(a,b,f.x);vec2 y=mix(x.xz,x.yw,f.y);return mix(y.x,y.y,f.z);}
  void main(){vec2 px=(gl_FragCoord.xy-mid)/unit;vec3 o=vec3(-1.6,1.2,E),d=normalize(vec3(px,0.)-o),L=normalize(vec3(-.55,.62,.95));
    float t=E-4.8-H;vec2 m;float hit=0.;
    for(int i=0;i<72;i++){m=map(o+d*t);if(m.x<.003){hit=1.;break;}t+=m.x*.9;if((o+d*t).z<0.)break;}
    if(hit>.5){vec3 p=o+d*t;vec2 e=vec2(.004,0.);vec3 n=normalize(vec3(map(p+e.xyy).x,map(p+e.yxy).x,map(p+e.yyx).x)-m.x);
      vec3 q=turn(p),h=normalize(L-d);float df=max(dot(n,L),0.),sh=1.,s=.06;
      for(int i=0;i<20;i++){float k=map(p+L*s).x;sh=min(sh,9.*k/s);s+=clamp(k,.05,.4);if(sh<.01)break;}sh=clamp(sh,0.,1.);
      float ao=clamp(map(p+n*.22).x/.22,0.,1.),fr=pow(1.-max(dot(n,-d),0.),4.);vec3 col;
      if(m.y<1.5){float g=n1(vec3(q.xy*2.2,q.z*.45)+3.),fine=n1(vec3(q.xy*26.,q.z*2.2));float ring=.5+.5*sin((q.x+.35*g)*21.+q.z*.9+g*6.);col=mix(vec3(.36,.155,.06),vec3(.74,.43,.20),smoothstep(.1,.95,ring)*.62+g*.30);col*=.86+.24*fine;
        col=col*(.20+.18*n.z)*(.4+.6*ao)+col*df*sh*1.02+vec3(1.,.95,.86)*(pow(max(dot(n,h),0.),38.)*.30*sh+smoothstep(.86,.97,dot(reflect(d,n),normalize(vec3(.35,.75,.7))))*.13)+fr*.10;}
      else if(m.y<2.5)col=vec3(.12,.07,.26)*(.4+df*sh)+fr*.05;
      else col=vec3(.86,.62,.22)*(.25+.8*df*sh)+vec3(1.,.9,.6)*(pow(max(dot(n,h),0.),36.)*.9*sh+smoothstep(.5,.95,dot(reflect(d,n),normalize(vec3(.35,.75,.7))))*.5);
      col=pow(clamp(col,0.,1.),vec3(.88));gl_FragColor=vec4(col,1.)*fade;return;}
    vec3 p=vec3(px,.001);float sh=1.,s=.04;
    for(int i=0;i<34;i++){float k=map(p+L*s).x;sh=min(sh,(5.5-min(H,3.)*1.1)*k/s);s+=clamp(k*.8,.05,.5);if(sh<.005||s>9.)break;}
    float a=(1.-clamp(sh,0.,1.))*.46;a=max(a,.55*exp(-max(length(px)-1.,0.)*9.)*exp(-H*7.)*step(.999,length(px)));gl_FragColor=vec4(vec3(.01,.09,.06)*a,a)*fade;}`
  const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h) }
  gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'p'), 2, gl.FLOAT, false, 0, 0)
  const U = n => gl.getUniformLocation(p, n), u = Object.fromEntries(['res', 'mid', 'unit', 'H', 'tilt', 'fade'].map(n => [n, U(n)])); let r = 1, W = 0, k = 1
  return {
    size(radius) { r = radius; W = r * 7.6; k = Math.min(2, Math.max(1.6, devicePixelRatio || 1)); c.style.width = c.style.height = W + 'px'; c.width = c.height = Math.round(W * k); gl.viewport(0, 0, c.width, c.height) },
    draw({ x, y, h, tilt, fade }) {
      c.style.transform = `translate(${x - W / 2}px,${y - W / 2}px)`; c.style.visibility = fade > .01 ? 'visible' : 'hidden'; if (fade <= .01) return
      gl.uniform2f(u.mid, c.width / 2, c.height / 2); gl.uniform1f(u.unit, r * k); gl.uniform1f(u.H, h); gl.uniform1f(u.tilt, tilt); gl.uniform1f(u.fade, fade); gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
