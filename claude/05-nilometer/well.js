/* The well, drawn as an oblique section: the front wall is cut away and the front edge of every
   surface sits at its true height, so a level on screen is a level on the scale.

   Stone doesn't move, so one seven-mark turn of the stairs is ray-marched once into a texture
   (colour, plus depth in alpha) and repeated. Only the water is worked out on every frame.
   One unit is one mark on the column, or EGP 1,000. */
function makeWell(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return null
  const AX = .30, AY = .36, P = 7
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
  const common = `precision highp float;const float AX=${AX.toFixed(2)},AY=${AY.toFixed(2)},P=7.;uniform float W,D,R;
  float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}`
  const bake = common + `uniform vec2 res;uniform float px;
  const float N=13.,TH=.46;
  float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
  float wy(float y){return y-P*floor(y/P+.5);}
  // One flight: i counts steps down from y0, s is the distance along the wall, w the distance off it.
  float flight(float s,float len,float w,float y,float y0){float tr=len/N,wd=min(.95,W*.34),i=clamp(floor(s/tr),0.,N-1.),d=9.;
    for(float k=-1.;k<=1.;k++){float j=clamp(i+k,0.,N-1.);d=min(d,bx(vec3(s-(j+.5)*tr,wy(y-(y0-j*P*.25/N)+TH*.5),w-wd*.5),vec3(tr*.5,TH*.5,wd*.5)));}return d;}
  float oct(vec2 p,float r){p=abs(p);return max(max(p.x,p.y),(p.x+p.y)*.7071)-r;}
  float niche(vec3 p){float hw=min(.95,W*.30),x=abs(p.x-W*.16),y=wy(p.y+4.05);float top=y>.55?length(vec2(x+hw*.9,y-.55))-hw*1.9:x-hw;return max(max(top,-(y+1.45)),0.)>0.?max(top,-(y+1.45)):max(max(top,-(y+1.45)),-(p.z+D+.75));}
  vec2 map(vec3 p){
    float back=p.z+D;float n=niche(p);back=max(back,-n);
    float wall=min(back,W-p.x);wall=min(wall,p.x+W);
    float st=flight(p.x+W,2.*W,back<p.z+D?p.z+D:p.z+D,p.y,0.);
    st=min(st,flight(p.z+D,D,W-p.x,p.y,-P*.25));
    st=min(st,flight(p.x+W,2.*W,p.z+D,p.y,0.));
    float col=oct(vec2(p.x,p.z+D*.5),R);
    vec2 m=vec2(wall,1.);if(st<m.x)m=vec2(st,2.);if(col<m.x)m=vec2(col,3.);return m;}
  vec3 nor(vec3 p){vec2 e=vec2(.006,0.);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
  float joint(vec2 q,out float id){q.y/=.5;float r=floor(q.y);q.x=q.x/1.15+h2(vec2(mod(r,14.),3.))*3.;float c=floor(q.x);id=h2(vec2(c,mod(r,14.)));vec2 f=fract(q);vec2 e=min(f,1.-f)*vec2(1.15,.5);return smoothstep(.0,.022,min(e.x,e.y));}
  void main(){vec2 uv=(gl_FragCoord.xy)/px;vec3 o=vec3(W-uv.x,uv.y,0.),d=vec3(AX,-AY,-1.);float k=1./length(d),t=0.;vec2 m;
    for(int i=0;i<150;i++){m=map(o+d*t);if(m.x<.0025)break;t+=m.x*k*.86;if(t>D+1.)break;}
    vec3 p=o+d*t,n=nor(p),L=normalize(vec3(-.42,.92,.70));
    float id=0.,j=1.;vec2 q=abs(n.x)>.6?p.zy:p.xy;if(m.y<1.5)j=joint(q,id);else if(m.y<2.5)id=h2(floor(p.xz*1.3)+floor(p.y*7.));
    float grain=n2(q*vec2(26.,31.))*.5+n2(q*vec2(7.,9.)+4.)*.5;
    float sh=1.,s=.03;for(int i=0;i<46;i++){float h=map(p+n*.012+L*s).x;sh=min(sh,10.*h/s);s+=clamp(h,.03,.4);if(sh<.01||p.z+L.z*s>.05)break;}sh=clamp(sh,0.,1.);
    float ao=0.,a=1.;for(int i=1;i<6;i++){float h=.14*float(i);ao+=(h-map(p+n*h).x)*a;a*=.66;}ao=clamp(1.-ao*.95,0.,1.);
    vec3 alb=mix(vec3(.84,.82,.71),vec3(.95,.925,.83),id)*(.90+.15*grain);
    if(m.y>2.5){float v=n2(vec2(p.x*2.+n2(p.xy*3.)*1.6,p.y*1.4));alb=mix(vec3(.93,.93,.90),vec3(.80,.83,.80),smoothstep(.52,.75,v)*.6);
      float f=abs(fract(p.y+.5)-.5),g=abs(fract(p.y*4.+.5)-.5)/4.;float side=atan(p.x,p.z+D*.5);
      float major=smoothstep(.030,.018,f),minor=smoothstep(.020,.010,g)*step(.35,fract(side*1.27+.18))*.75;alb=mix(alb,vec3(.13,.17,.09),max(major,minor));}
    float df=max(dot(n,L),0.)*sh;float up=.5+.5*n.y;
    vec3 col=alb*(df*vec3(1.02,.99,.88)*.92+ao*(vec3(.40,.45,.41)*(.60+.40*up)+vec3(.24,.21,.14)*max(n.z,0.)));
    col*=mix(.70,1.,j);
    gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(.82)),clamp(t/(D+1.),0.,1.));}`
  const draw = common + `uniform sampler2D tile;uniform vec2 res;uniform float px,v0,lev,T,rough,tw,th;
  vec4 tx(vec2 q){return texture2D(tile,vec2(clamp(q.x*px/tw,.0,1.),fract(q.y/P)));}
  float rip(vec2 p){float v=0.,a=.5;mat2 m=mat2(.80,-.60,.60,.80);p.y*=1.5;for(int i=0;i<4;i++){float f=float(i);v+=a*sin(p.x*1.9+T*(1.1+f*.3)+1.3*sin(p.y*1.3+T*.7+f*2.1));p=m*p*1.83+1.7;a*=.56;}return v;}
  float net(vec2 p){float v=0.;for(int i=0;i<3;i++){float f=float(i);p=mat2(.8,.6,-.6,.8)*p;v+=abs(sin(p.x*2.3+T*.7+f+1.6*sin(p.y*1.9+T*.5+f*2.)));}return pow(clamp(1.-v/2.1,0.,1.),2.);}
  void main(){vec2 uv=gl_FragCoord.xy/px;float v=v0+uv.y;vec2 q=vec2(uv.x,v);vec4 c=tx(q);float t=c.a*(D+1.),y=v-AY*t;vec3 col=c.rgb;
    // Below the last mark there is a paved floor.
    float tf=v/AY;if(y<0.){t=min(tf,D);y=0.;vec2 f=vec2(W-uv.x+AX*t,t);vec2 g=fract(f*vec2(.9,.9));float e=min(min(g.x,1.-g.x),min(g.y,1.-g.y));float cr=smoothstep(.0,.03,e);float r=length(vec2(f.x,f.y-D*.5));
      col=vec3(.77,.73,.60)*(.80+.2*n2(f*9.)+.06*h2(floor(f*.9)))*mix(.62,1.,cr)*mix(.5,1.,smoothstep(R*.9,R*2.4,r))*mix(.55,1.,smoothstep(0.,1.2,D-t));}
    vec3 sun=vec3(1.);
    if(y>lev){float a=y-lev;col*=mix(vec3(.62,.66,.55),vec3(1.),smoothstep(.05,.75,a+.12*n2(vec2(uv.x*3.,y*2.))));
      float x=W-uv.x+AX*t;col+=vec3(.95,1.,.62)*net(vec2(x*1.5+t*.8,a*1.6-t))*exp(-a*.9)*.20*smoothstep(.2,1.,lev);}
    else{float ts=max((v-lev)/AY,0.);bool top=v>lev;float amp=.010+.03*rough;vec2 sp=vec2(uv.x-AX*ts,ts);float r=rip(sp*1.6)*.6+rip(sp*3.7+3.)*.4;
      vec2 off=vec2(r,rip(sp.yx*2.3+7.))*amp*(1.+ts*.3);vec4 c2=tx(q+off*2.2);float t2=c2.a*(D+1.),y2=v+off.y-AY*t2;if(y2<lev&&y2>0.){col=c2.rgb;t=t2;y=y2;}
      float path=min(max(t-ts,0.),5.),dep=max(lev-y,0.);float x=W-uv.x+AX*t;
      col+=vec3(.9,1.,.55)*net(vec2(x*1.3+y*.5,t*1.3+y*.6))*exp(-dep*.55)*.34;
      vec3 fog=mix(vec3(.30,.42,.10),vec3(.095,.165,.035),clamp((lev-v)*.42+.25,0.,1.));
      float k=1.-exp(-(path*.27+dep*.40));col=mix(col*vec3(.74,.86,.46),fog,k);
      if(top){float ex=dot(vec2(rip(sp*1.6+vec2(.05,0.))-rip(sp*1.6),rip(sp*1.6+vec2(0.,.05))-rip(sp*1.6)),vec2(.6,.8));
        vec3 re=tx(vec2(uv.x+off.x*3.,2.*(lev+AY*D)-v+off.y*5.)).rgb;float fr=clamp(.20+.34*smoothstep(0.,D,ts)+ex*1.1,.06,.8);col=mix(col,re*vec3(.86,.94,.74),fr);col+=vec3(1.,1.,.8)*smoothstep(.085,.15,ex)*(.22+.25*rough);
        col+=smoothstep(.035,.0,v-lev)*.35;}
      else col=mix(col,vec3(.62,.76,.30),smoothstep(.055,.0,lev-v)*.75);}
    gl_FragColor=vec4(col,1.);}`
  const prog = fs => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h) } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const c = {}; return { p, u: n => c[n] !== undefined ? c[n] : (c[n] = gl.getUniformLocation(p, n)) } }
  const A = prog(bake), B = prog(draw)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const tex = gl.createTexture(), fb = gl.createFramebuffer(); let key = '', g = {}, k = 1, seen = ''
  return {
    AX, AY, get geo() { return g },
    size(w, h, mark) {
      k = Math.min(1.5, devicePixelRatio || 1); canvas.width = Math.round(w * k); canvas.height = Math.round(h * k)
      const W = w / mark / 2, D = Math.min(W * 1.9, 6.4); g = { W, D, R: Math.min(.52, W * .2), mark }
      const now = [canvas.width, Math.round(mark * 100)].join(); if (now === key) return; key = now
      const tw = canvas.width, th = Math.round(P * mark * k), big = gl.getParameter(gl.MAX_TEXTURE_SIZE), s = Math.min(1, big / Math.max(tw, th)); g.tw = tw; g.th = th
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, Math.round(tw * s), Math.round(th * s), 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b)
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.viewport(0, 0, Math.round(tw * s), Math.round(th * s)); gl.useProgram(A.p)
      gl.uniform1f(A.u('W'), W); gl.uniform1f(A.u('D'), D); gl.uniform1f(A.u('R'), g.R); gl.uniform1f(A.u('px'), mark * k * s); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); seen = ''
    },
    // v0 is the height of the canvas's bottom edge, on the scale.
    draw(v0, lev, T, rough) {
      if (!g.tw) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(B.p); gl.uniform1f(B.u('W'), g.W); gl.uniform1f(B.u('D'), g.D); gl.uniform1f(B.u('R'), g.R)
      const px = g.mark * k; gl.uniform1f(B.u('px'), px); gl.uniform1f(B.u('tw'), g.tw); gl.uniform1f(B.u('v0'), v0); gl.uniform1f(B.u('lev'), lev); gl.uniform1f(B.u('T'), T); gl.uniform1f(B.u('rough'), rough); gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
