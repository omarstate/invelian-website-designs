/* A hexagonal crystal, ray-traced in a fragment shader. The solid is the overlap of
   18 half-spaces, so every hit is exact. Red, green and blue bend by different amounts,
   which is where the colour at the facet edges comes from. */
window.makePrism = function (canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const frag = `
  precision highp float;
  uniform vec2 res; uniform float turn, lit;
  const float A=.60, UP=1.16, DN=1.34, B=.07;
  vec4 plane(int i){
    float k=mod(float(i),6.), a=k*1.0471976;
    vec2 d=vec2(cos(a),sin(a));
    if(i<6){ vec3 n=normalize(vec3(d.x*(UP-B),A,d.y*(UP-B))); return vec4(n,n.y*UP); }
    if(i<12){ vec3 n=normalize(vec3(d.x*(DN-B),-A,d.y*(DN-B))); return vec4(n,-n.y*DN); }
    return vec4(d.x,0.,d.y,A);
  }
  mat3 rot(float y,float x){float c=cos(y),s=sin(y),d=cos(x),e=sin(x);return mat3(c,0,-s,0,1,0,s,0,c)*mat3(1,0,0,0,d,e,0,-e,d);}
  mat3 M;
  // The room: midnight, one tall window to the left, a strip overhead, and the split colours to the right.
  vec3 room(vec3 r){
    vec3 d=r*M;
    vec3 c=mix(vec3(.035,.05,.17),vec3(.20,.27,.62),smoothstep(-.9,1.,d.y+d.x*-.35));
    float w=smoothstep(.30,.95,-d.x)*smoothstep(.75,.15,abs(d.y-.12));
    c+=vec3(.82,.90,1.)*w*1.15;
    c+=vec3(.62,.74,1.)*smoothstep(.45,.98,d.y)*.75;
    c+=vec3(.30,.42,1.)*smoothstep(.55,.0,abs(d.z-.45))*smoothstep(-.1,.8,-d.y)*.55;
    float s=smoothstep(.35,.95,d.x)*lit; float v=d.y*1.5;
    vec3 sp=mix(vec3(.18,.30,.98),vec3(.22,.70,.86),smoothstep(-.7,0.,v));
    sp=mix(sp,vec3(.98,.78,.32),smoothstep(-.05,.55,v)); sp=mix(sp,vec3(.93,.34,.30),smoothstep(.45,1.,v));
    return c+sp*s*.95;
  }
  float through(vec3 p,vec3 d,float ior,int ch){
    float sum=0.,k=1.;
    for(int b=0;b<5;b++){
      float t=9.; vec3 n=vec3(0);
      for(int i=0;i<18;i++){ vec4 q=plane(i); float s=dot(q.xyz,d); if(s>1e-4){ float u=(q.w-dot(q.xyz,p))/s; if(u>1e-4&&u<t){t=u;n=q.xyz;} } }
      if(t>8.)break;
      p+=d*t; k*=exp(-t*(ch==0?.26:ch==1?.15:.03));
      vec3 o=refract(d,-n,ior);
      float f=1.;
      if(dot(o,o)>.01){ float c=1.-dot(o,n); f=.05+.95*c*c*c*c*c; vec3 e=room(o); sum+=k*(1.-f)*(ch==0?e.r:ch==1?e.g:e.b); }
      k*=f; if(k<.02)break; d=reflect(d,n);
    }
    return sum;
  }
  vec4 trace(vec2 uv){
    vec3 ro=vec3(uv*.62,5.)*1., rd=normalize(vec3(uv*.86,-5.));
    ro=M*ro; rd=M*rd;
    float a=-9.,z=9.,a2=-9.; vec3 n=vec3(0),bn=vec3(0);float z2=9.;
    for(int i=0;i<18;i++){
      vec4 q=plane(i); float s=dot(q.xyz,rd),u=(q.w-dot(q.xyz,ro))/s;
      if(s<0.){ if(u>a){a2=a;a=u;n=q.xyz;} else if(u>a2)a2=u; } else { if(u<z){z2=z;z=u;} else if(u<z2)z2=u; }
    }
    if(a>=z) return vec4(0);
    vec3 p=ro+rd*a; float c=1.+dot(rd,n), f=.05+.95*c*c*c*c*c;
    vec3 vn=n*M, col=room(reflect(rd,n))*(f+.10), d;
    col+=mix(vec3(.05,.08,.30),vec3(.55,.68,1.),smoothstep(-.4,1.,dot(vn,normalize(vec3(-.6,.5,.62)))))*.26;
    d=refract(rd,n,1./1.455); col.r+=through(p,d,1.455,0);
    d=refract(rd,n,1./1.472); col.g+=through(p,d,1.472,1);
    d=refract(rd,n,1./1.495); col.b+=through(p,d,1.495,2);
    float e=smoothstep(.022,.0,a-a2); col+=vec3(.8,.88,1.)*e*.62;      // front edges
    float g=smoothstep(.016,.0,z2-z); col+=vec3(.4,.5,.9)*g*.13;        // back edges, seen through glass
    float rim=smoothstep(.0,.05,z-a);
    col=col/(1.+col*.42);
    return vec4(col,1.)*mix(.55,1.,rim)*vec4(1,1,1,1)*.97;
  }
  void main(){
    vec2 px=2./res.yy, uv=(gl_FragCoord.xy*2.-res)/res.y;
    M=rot(turn,.0)*rot(0.,-.20); 
    float ca=cos(-.21),sa=sin(-.21); mat2 R=mat2(ca,sa,-sa,ca);
    uv*=1.36;
    if(abs(uv.x)>1.1){gl_FragColor=vec4(0);return;}
    vec4 c=vec4(0);
    for(int i=0;i<4;i++){ vec2 o=vec2(mod(float(i),2.)-.5,floor(float(i)*.5)-.5)*.5*px*1.36; c+=trace(R*(uv+o)); }
    gl_FragColor=c*.25;
  }`
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o }
  const p = gl.createProgram()
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const u = n => gl.getUniformLocation(p, n), ur = u('res'), ut = u('turn'), ul = u('lit')
  return {
    size(px) { const d = Math.min(devicePixelRatio || 1, 2); canvas.width = canvas.height = Math.round(px * d); gl.viewport(0, 0, canvas.width, canvas.height) },
    draw(turn, lit) { gl.uniform2f(ur, canvas.width, canvas.height); gl.uniform1f(ut, turn); gl.uniform1f(ul, lit); gl.drawArrays(gl.TRIANGLES, 0, 3) },
  }
}
