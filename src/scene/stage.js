// 舞台：渲染器、灯光、后期(景深/辉光/调色)、镜头
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { studioEnv } from './env.js';
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DOF = `varying vec2 vUv;uniform sampler2D tC,tD;uniform vec2 res;uniform float near,far,focus,ap,maxR;
float Z(vec2 u){float d=texture2D(tD,u).r;return near*far/(far-d*(far-near));}
float coc(float z){return clamp(abs(z-focus)/z*ap,0.,maxR);}
void main(){float z=Z(vUv),c=coc(z);vec3 s=min(texture2D(tC,vUv).rgb,vec3(14.));float t=1.;
 float a0=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
 if(maxR>0.)for(int i=0;i<52;i++){float r=sqrt((float(i)+.5)/52.);float a=float(i)*2.39996+a0;vec2 o=vec2(cos(a),sin(a))*r*maxR/res;vec2 u=vUv+o;float sz=Z(u);float sc=coc(sz);if(sz>z)sc=min(sc,c*1.6);float rr=r*maxR;float w=smoothstep(rr-1.2,rr+1.2,sc);vec3 q=min(texture2D(tC,u).rgb,vec3(14.));s+=mix(s/t,q,w);t+=1.;}
 gl_FragColor=vec4(s/t,1.);}`;
const OUT = `varying vec2 vUv;uniform sampler2D tC;uniform float t,vig,fade,uv,expo;uniform vec3 fadeC;
vec3 aces(vec3 v){v*=expo/.6;mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=a*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(b*v,0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+t)*43758.5);}
void main(){vec3 c=texture2D(tC,vUv).rgb;vec2 q=vUv-.5;c*=1.-vig*smoothstep(.25,.95,length(q*vec2(1.1,1.)));
 c=mix(c,c*vec3(.62,.45,1.5),uv*.5);
 vec3 neu=c/(1.+max(c.r,max(c.g,c.b))*.0);vec3 a=aces(c);float l=dot(a,vec3(.2126,.7152,.0722));a=mix(vec3(l),a,1.08);
 a=mix(a,a*a*(3.-2.*a),.16);a+=(1.-l)*(1.-l)*vec3(.004,.010,.009);
 a=mix(a*12.92,1.055*pow(max(a,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,a));a+=(h(gl_FragCoord.xy)-.5)*.012;gl_FragColor=vec4(mix(a,fadeC,fade),1.);}`;

export class Stage {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(26, 1, 20, 4000);
    this.envs = {}; this.scene.environment = studioEnv(r); this.scene.environmentIntensity = .5;
    // 主光：带窗影图案的聚光
    const key = this.key = new THREE.SpotLight(0xffead4, 2.7, 0, .5, .5, 0); key.position.set(-430, 620, -120); key.target.position.set(0, 0, -20); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.camera.near = 200; key.shadow.camera.far = 1500; key.shadow.bias = -.0004; key.shadow.normalBias = .35; key.shadow.radius = 5;
    this.gobo = this.makeGobo(); key.map = this.gobo.t; this.scene.add(key, key.target);
    const rim = this.rim = new THREE.DirectionalLight(0xcfe4ff, .55); rim.position.set(300, 260, -420); this.scene.add(rim, rim.target);
    this.dpr = Math.min(devicePixelRatio || 1, 2); this.q = 1;
    const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false });
    this.mDof = mk(DOF, { tC: null, tD: null, res: new THREE.Vector2(), near: 20, far: 4000, focus: 300, ap: 0, maxR: 0 });
    this.mOut = mk(OUT, { tC: null, t: 0, vig: .42, fade: 0, uv: 0, expo: 1.0, fadeC: new THREE.Color(0xf4f5f0) });
    this.fsq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mDof); this.fsq.frustumCulled = false; this.ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .16, .5, 1.6);
    this.aperture = 0; this.inset = { l: 0, r: 0, t: 0, b: 0 };
    this.cam = { p: new THREE.Vector3(-40, 340, 170), t: new THREE.Vector3(0, 10, -30), up: new THREE.Vector3(0, 1, 0), fov: 26 }; this.goal = null; this.drift = 1; this.orbit = { x: 0, y: 0, tx: 0, ty: 0 };
    this.envQ = new THREE.Quaternion(); this.envGoal = new THREE.Quaternion(); this.resize();
  }
  makeGobo() { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const leaves = Array.from({ length: 46 }, (_, i) => ({ x: (i * 137.5 % 100) / 100, y: (i * 61.8 % 100) / 100, r: i * 2.4, s: 26 + (i * 37 % 30), p: i })); const o = { c, t, last: -1, draw: (time, soft = 1) => { x.filter = 'none'; x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512); x.filter = 'blur(9px)'; x.fillStyle = `rgba(70,84,80,${.62 * soft})`; for (const l of leaves) { if ((l.x - .5) ** 2 + (l.y - .5) ** 2 < .035) continue; x.save(); x.translate(l.x * 512 + Math.sin(time * .5 + l.p) * 5, l.y * 512 + Math.cos(time * .37 + l.p) * 4); x.rotate(l.r + Math.sin(time * .6 + l.p) * .09); x.beginPath(); x.ellipse(0, 0, l.s, l.s * .3, 0, 0, 7); x.fill(); x.restore(); } t.needsUpdate = true; } }; o.draw(0); return o; }
  resize() { const w = innerWidth, h = innerHeight, d = this.dpr * this.q; this.renderer.setPixelRatio(d); this.renderer.setSize(w, h, false); this.renderer.domElement.style.cssText = 'width:100vw;height:100vh;display:block'; const W = Math.round(w * d), H = Math.round(h * d); this.W = W; this.H = H; [this.rt, this.rb].forEach(x => x?.dispose()); this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }); this.rb = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false }); this.bloom.setSize(W, H); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  quad(m, rt) { this.fsq.material = m; this.renderer.setRenderTarget(rt); this.renderer.render(this.fsq, this.ortho); }
  // 飞向新机位，球面插值避免穿模
  fly(g, dur = 1.5, ease = null) { this.from = { p: this.cam.p.clone(), t: this.cam.t.clone(), up: this.cam.up.clone(), fov: this.cam.fov, ap: this.aperture }; this.goal = { p: new THREE.Vector3(...g.p), t: new THREE.Vector3(...g.t), up: new THREE.Vector3(...(g.up || [0, 1, 0])).normalize(), fov: g.fov || 26, ap: g.ap ?? 0 }; this.ft = 0; this.fd = dur; this.orbit.tx = this.orbit.ty = 0; if (g.env) this.envGoal.copy(g.env); return new Promise(r => { this.fdone?.(); this.fdone = r; }); }
  update(dt, time) {
    if (this.goal) { this.ft = Math.min(1, this.ft + dt / this.fd); const e = this.ft < .5 ? 4 * this.ft ** 3 : 1 - (-2 * this.ft + 2) ** 3 / 2, a = this.from, b = this.goal, c = this.cam; c.t.lerpVectors(a.t, b.t, e); const oa = a.p.clone().sub(a.t), ob = b.p.clone().sub(b.t), la = oa.length(), lb = ob.length(), q = new THREE.Quaternion().setFromUnitVectors(oa.normalize(), ob.normalize()), dir = oa.applyQuaternion(new THREE.Quaternion().slerp(q, e)); c.p.copy(c.t).addScaledVector(dir, la + (lb - la) * e); c.up.lerpVectors(a.up, b.up, e).normalize(); c.fov = a.fov + (b.fov - a.fov) * e; this.aperture = a.ap + (b.ap - a.ap) * e; if (this.ft >= 1) { this.goal = null; const d = this.fdone; this.fdone = null; d?.(); } }
    const o = this.orbit; o.x += (o.tx - o.x) * Math.min(1, dt * 7); o.y += (o.ty - o.y) * Math.min(1, dt * 7);
    const c = this.cam, cam = this.camera, off = c.p.clone().sub(c.t), L = off.length(); const f = off.clone().normalize().negate(), rt = new THREE.Vector3().crossVectors(f, c.up).normalize(), up = new THREE.Vector3().crossVectors(rt, f);
    const dx = Math.sin(time * .23) * .008 * this.drift + o.x, dy = Math.sin(time * .31) * .006 * this.drift + o.y; off.applyAxisAngle(up, dx).applyAxisAngle(rt, dy);
    cam.position.copy(c.t).add(off); cam.up.copy(up); cam.lookAt(c.t); cam.fov = c.fov; const w = innerWidth, h = innerHeight, i = this.inset, S = this.insetS ||= { ...i }; for (const k of 'lrtb') S[k] += (i[k] - S[k]) * Math.min(1, dt * 5); cam.setViewOffset(w, h, -(S.l - S.r) / 2, -(S.t - S.b) / 2, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    this.focus = L; this.envQ.slerp(this.envGoal, Math.min(1, dt * 3)); this.scene.environmentRotation.setFromQuaternion(this.envQ);
    if (time - (this.gobo.last) > .06) { this.gobo.last = time; this.gobo.draw(time); }
  }
  render(time, target = null) {
    const r = this.renderer; r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, this.camera);
    const u = this.mDof.uniforms; u.tC.value = this.rt.texture; u.tD.value = this.rt.depthTexture; u.res.value.set(this.W, this.H); u.near.value = this.camera.near; u.far.value = this.camera.far; u.focus.value = this.focusAt ?? this.focus; const px = this.H / 900; u.ap.value = this.aperture * px; u.maxR.value = this.aperture > .5 ? Math.min(26, this.aperture * .2) * px : 0;
    this.quad(this.mDof, this.rb); this.bloom.renderToScreen = false; this.bloom.render(r, null, this.rb, 0, false);
    this.mOut.uniforms.tC.value = this.rb.texture; this.mOut.uniforms.t.value = time % 10; this.quad(this.mOut, target); r.setRenderTarget(null);
  }
}
