// 指甲：参数化甲片几何（七种甲型连续变形）+ 多层甲油材质
import * as THREE from 'three';

export const TEX_W = 640, TEX_H = 1408, UV_X = 1.06, UV_Y = 1.06 * 2.2;
// taper 末端宽度系数 / tp 收窄速度 / D 端部弧深(半宽) / p 端部弧指数
export const SHAPES = {
  natural:  { name: '素甲',   taper: .95, tp: 1.5, D: .62, p: 2.6 },
  square:   { name: '方形',   taper: .97, tp: 1.5, D: .20, p: 9 },
  squoval:  { name: '方圆',   taper: .92, tp: 1.4, D: .50, p: 4.2 },
  oval:     { name: '椭圆',   taper: .82, tp: 1.6, D: 1.18, p: 2.05 },
  almond:   { name: '杏仁',   taper: .56, tp: 1.55, D: 1.02, p: 1.95 },
  coffin:   { name: '梯形',   taper: .54, tp: 1.25, D: .12, p: 9 },
  stiletto: { name: '尖形',   taper: .24, tp: 1.15, D: .62, p: 1.7 },
};
export const lerpShape = (a, b, t) => ({ taper: a.taper + (b.taper - a.taper) * t, tp: a.tp + (b.tp - a.tp) * t, D: a.D + (b.D - a.D) * t, p: Math.exp(Math.log(a.p) + (Math.log(b.p) - Math.log(a.p)) * t) });
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const NU = 56, NV = 84;
export function makeNailGeometry() {
  const g = new THREE.BufferGeometry(), n = (NU + 1) * (NV + 1);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 4), 2));
  g.setAttribute('aEdge', new THREE.BufferAttribute(new Float32Array(n * 2), 1));
  const ix = []; const at = (i, j, s) => s * n + j * (NU + 1) + i;
  for (let s = 0; s < 2; s++) for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const a = at(i, j, s), b = at(i + 1, j, s), c = at(i + 1, j + 1, s), d = at(i, j + 1, s);
    s ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c);
  }
  g.setIndex(ix); return g;
}
// 甲面坐标(x 毫米, l 毫米) -> 高度
export const plateY = (N, x, l) => { const R = N.Rc, xx = Math.min(Math.abs(x), R * .985); return Math.sqrt(R * R - xx * xx) - R - N.kl * Math.max(l, 0) ** 2 * .5; };
export function outline(N, S, ext) {
  const hw = N.W / 2, Lt = N.L + ext, cy = hw * .92 * .80, l0s = N.L * .42;
  const half = l => hw * (1 - (1 - S.taper) * Math.pow(ss(l0s, Lt + (Lt - l0s) * .12, l) , 1 / S.tp * 1.15));
  const lo = u => cy * (1 - Math.sqrt(Math.max(0, 1 - u * u)));
  const endHalf = half(Lt);
  const hi = u => Lt - S.D * endHalf * (1 - Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), S.p)), 1 / S.p));
  return { hw, Lt, half, lo, hi, cy };
}
export function updateNailGeometry(g, N, S, ext) {
  const O = outline(N, S, ext), P = g.attributes.position.array, UV = g.attributes.uv.array, E = g.attributes.aEdge.array, n = (NU + 1) * (NV + 1), th = .52, r = .26;
  for (let j = 0; j <= NV; j++) {
    const k = j / NV, t = k < .5 ? .5 * Math.pow(2 * k, 1.35) : 1 - .5 * Math.pow(2 - 2 * k, 1.9);
    for (let i = 0; i <= NU; i++) {
      const q = i / NU * 2 - 1, u = Math.sign(q) * (1 - Math.pow(1 - Math.abs(q), 1.75));
      const a = O.lo(u) - .55, b = O.hi(u), l = a + (b - a) * t, h = O.half(l), x = u * h;
      const dSide = (1 - Math.abs(u)) * h, dTip = (b - a) * (1 - t) * Math.min(1, .35 + (1 - Math.abs(u)) * 1.4), d = Math.min(dSide, dTip);
      const bev = d >= r ? 0 : r * (1 - Math.sqrt(Math.max(0, 1 - (1 - d / r) ** 2)));
      const cut = ss(-.4, 2.4, l - O.lo(u)), apex = .34 * Math.exp(-(((l - N.L * .52) / (N.L * .55)) ** 2)) * (1 - (x / O.hw) ** 2);
      const base = plateY(N, x, l), top = base + .1 + (.12 + .88 * cut) * .2 + apex * cut;
      const id = j * (NU + 1) + i, o = id * 3, o2 = (n + id) * 3;
      P[o] = P[o2] = x; P[o + 2] = P[o2 + 2] = l; P[o + 1] = top - bev; P[o2 + 1] = Math.min(top - bev, top - th + bev);
      if (d < 1e-4) P[o2 + 1] = P[o + 1] = top - r;
      const U = .5 + x / (N.W * UV_X), V = l / (N.W * UV_Y);
      UV[id * 2] = UV[(n + id) * 2] = U; UV[id * 2 + 1] = UV[(n + id) * 2 + 1] = V; E[id] = d; E[n + id] = -1;
    }
  }
  // 法线：有限差分，上下表面在边缘处合并
  const Nn = g.attributes.normal.array, W1 = NU + 1, v = (A, B, o) => [P[B * 3] - P[A * 3], P[B * 3 + 1] - P[A * 3 + 1], P[B * 3 + 2] - P[A * 3 + 2]];
  for (let s = 0; s < 2; s++) for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const id = s * n + j * W1 + i, i0 = s * n + j * W1 + Math.max(0, i - 1), i1 = s * n + j * W1 + Math.min(NU, i + 1), j0 = s * n + Math.max(0, j - 1) * W1 + i, j1 = s * n + Math.min(NV, j + 1) * W1 + i;
    const a = v(i0, i1), b = v(j0, j1); let x = b[1] * a[2] - b[2] * a[1], y = b[2] * a[0] - b[0] * a[2], z = b[0] * a[1] - b[1] * a[0]; const m = (s ? -1 : 1) / (Math.hypot(x, y, z) || 1);
    Nn[id * 3] = x * m; Nn[id * 3 + 1] = y * m; Nn[id * 3 + 2] = z * m;
  }
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) if (i === 0 || i === NU || j === NV) {
    const a = (j * W1 + i) * 3, b = a + n * 3; const m = [0, 1, 2].map(k => Nn[a + k] + Nn[b + k]), L = Math.hypot(...m); if (L > .05) for (let k = 0; k < 3; k++) Nn[a + k] = Nn[b + k] = m[k] / L;
  }
  for (const k of ['position', 'normal', 'uv', 'aEdge']) g.attributes[k].needsUpdate = true;
  g.computeBoundingSphere(); g.computeBoundingBox(); return O;
}

// 甲油质感。每种返回一组着色参数
export const FINISH = {
  cream:  { name: '奶油', rough: .32, metal: 0 },
  jelly:  { name: '果冻', rough: .2, metal: 0, jelly: 1 },
  pearl:  { name: '珠光', rough: .34, metal: .45, pearl: 1 },
  shimmer:{ name: '碎钻', rough: .3, metal: .1, glit: 1 },
  cateye: { name: '猫眼', rough: .3, metal: .2, cat: 1 },
  chrome: { name: '镜面', rough: .07, metal: 1, chrome: 1 },
  aurora: { name: '极光', rough: .16, metal: .55, aur: 1 },
};
export function nailMaterial(tex) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .3, clearcoat: 1, clearcoatRoughness: .025, specularIntensity: .5, ior: 1.5, side: THREE.DoubleSide });
  const u = m.userData.u = {
    tBase: { value: tex.base }, tArt: { value: tex.art }, tMat: { value: tex.mat },
    uBedV: { value: .5 }, uJelly: { value: 0 }, uPearl: { value: 0 }, uGlit: { value: 0 }, uCat: { value: 0 }, uChrome: { value: 0 }, uAur: { value: 0 },
    uFinR: { value: .3 }, uFinM: { value: 0 }, uMatte: { value: 0 }, uGloss: { value: 1 }, uSeed: { value: Math.random() * 50 },
    uCatP: { value: new THREE.Vector4(0, .1, .22, .5) }, // 角度, 位置, 宽度, 弯曲
    uCatC: { value: new THREE.Color(0xffffff) }, uNat: { value: new THREE.Color(0xe8a596) }, uTexel: { value: new THREE.Vector2(1 / TEX_W, 1 / TEX_H) }, uGlow: { value: 0 }, uHover: { value: 0 },
  };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aEdge; varying float vEdge; varying vec2 vNUv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge=aEdge; vNUv=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vEdge; varying vec2 vNUv; uniform sampler2D tBase,tArt,tMat; uniform float uBedV,uJelly,uPearl,uGlit,uCat,uChrome,uAur,uFinR,uFinM,uMatte,uGloss,uSeed,uGlow,uHover; uniform vec4 uCatP; uniform vec3 uCatC,uNat; uniform vec2 uTexel;
      vec3 toLin(vec3 c){ return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045)))); }
      float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      vec2 h22(vec2 p){ float n=h21(p); return vec2(n,h21(p+n+3.1)); }
      vec3 film(float t){ return .5+.5*cos(6.28318*(t+vec3(0.,.33,.67))); }
      // 亮片：返回 (掩码, 随机, 朝向x, 朝向y)
      vec4 flakes(vec2 p,float dens){ vec2 ip=floor(p), f=fract(p); float best=9.; vec2 id=ip; float rr=0.;
        for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 o=h22(ip+g); vec2 d=g+o-f; float a=o.x*6.28; d=mat2(cos(a),-sin(a),sin(a),cos(a))*d; float l=max(abs(d.x)*.866+abs(d.y)*.5,abs(d.y))*(1.+o.y); if(l<best){best=l;id=ip+g;} }
        rr=h21(id+7.7); vec2 tilt=h22(id+1.3)*2.-1.; float w=fwidth(best)+.02; return vec4((1.-smoothstep(.46-w,.46+w,best))*step(rr,dens),rr,tilt); }
      vec3 gFlakeN; float gArtA, gHt, gFl; float gCC;`)
    .replace('#include <color_fragment>', `
      vec2 uvN=vNUv; vec2 mm=vec2(uvN.x*13.,uvN.y*28.6);
      vec4 B=texture2D(tBase,uvN); vec4 A=texture2D(tArt,uvN); vec4 M=texture2D(tMat,uvN);
      vec3 bc=toLin(B.rgb/max(B.a,.004)); vec3 ac=toLin(A.rgb/max(A.a,.004)); vec3 mt=M.a>.004?M.rgb/M.a:vec3(0.);
      // 自然甲：甲床粉、月牙、游离缘
      float lun=1.-smoothstep(.0,.03,length((uvN-vec2(.5,.03))*vec2(1.,2.0))-.235); float fre=smoothstep(uBedV-.012,uBedV+.012,uvN.y-pow(abs(uvN.x-.5),2.)*.22);
      vec3 nat=mix(uNat,uNat*.55+vec3(.42,.36,.33),lun*.5); nat=mix(nat,vec3(.80,.74,.67),fre*.85); nat*=.97+.06*sin(uvN.x*190.+sin(uvN.x*47.)*3.)*.35;
      float cov=B.a; vec3 V0=normalize(vViewPosition); float ndv=saturate(dot(normalize(vNormal),V0));
      float edgeThick=exp(-max(vEdge,0.)*1.6);
      vec3 jc=nat*mix(vec3(1.),bc*1.25,.92)*.55+bc*.5; vec3 pc=mix(bc,jc*(1.-.25*edgeThick),uJelly);
      gFl=0.; gFlakeN=vec3(0.); float fm=uFinM, fr=uFinR;
      // 珠光
      vec3 vt=vec3(dot(V0,normalize(dFdx(vViewPosition))),0.,0.);
      if(uPearl>0.){ float g=h21(floor(mm*26.)); pc=mix(pc,pc*(.75+.5*film(ndv*.9+.1)) +.10*film(ndv*1.4+.35),uPearl*.65); pc*=.94+.12*g; }
      // 猫眼：磁粉光带，随视角流动
      float band=0.; if(uCat>0.){ vec2 c=(uvN-vec2(.5,.36))*vec2(1.,2.2); float ca=cos(uCatP.x),sa=sin(uCatP.x); vec2 q=mat2(ca,sa,-sa,ca)*c; 
        vec3 Nn=normalize(vNormal); vec3 Tx=normalize(dFdx(vViewPosition)*1e0+1e-6); float par=dot(Nn.xy,vec2(ca,sa))*.55;
        float dd=q.y-uCatP.y-uCatP.w*q.x*q.x*1.6-par*.55; float n=h21(floor(mm*34.)+uSeed);
        band=exp(-pow(abs(dd)/uCatP.z,1.7))+.24*exp(-pow(abs(dd)/(uCatP.z*2.6),2.)); band*=.8+.4*n; band*=uCat;
        vec3 dk=pc*.30; vec3 hi=mix(pc*2.4+.06,uCatC,.55); pc=mix(dk,hi,saturate(band)); fm=mix(.25,.72,saturate(band)); fr=mix(.42,.30,saturate(band)); gFl+=step(.955,n)*band; }
      // 碎钻亮片
      vec3 flc=vec3(1.); if(uGlit>0.){ vec4 a=flakes(mm*3.1+uSeed,.62); vec4 b=flakes(mm*6.5+uSeed*2.,.55); vec4 f=a.x>.5?a:b; float k=max(a.x,b.x*.95)*uGlit; gFl=max(gFl,k); gFlakeN=vec3(f.zw,0.)*.55; flc=mix(pc*1.7+.12,film(f.y*3.+ndv)*.9+.35,.28+.3*step(.8,f.y)); }
      // 镜面 / 极光
      if(uChrome>0.) pc=mix(pc,pc*.72+.30,uChrome);
      if(uAur>0.){ vec3 f=film(ndv*1.15+uvN.y*.55+uvN.x*.25+.05); pc=mix(pc,mix(pc,f,.52)*1.02+.05,uAur); }
      pc=mix(pc,flc,saturate(gFl)*step(.001,uGlit));
      fm=mix(fm,.95,saturate(gFl)*step(.001,uGlit)); fr=mix(fr,.2,saturate(gFl)*step(.001,uGlit));
      float thick=smoothstep(0.,.9,cov);
      vec3 col=mix(nat,pc,thick); fm*=thick; fr=mix(.42,fr,thick);
      // 彩绘层
      gArtA=A.a; vec3 artc=ac; float am=mt.r, ar=mt.g; 
      if(ar<.02&&A.a>.01){ } 
      float foilG=h21(floor(mm*9.)); artc*=mix(1.,.90+.24*foilG,am);
      col=mix(col,artc,A.a); fm=mix(fm,am*.88,A.a); fr=mix(fr,ar,A.a); gFl*=1.-A.a; gFlakeN*=(1.-A.a);
      if(vEdge<-.5){ col=mix(vec3(.82,.72,.66),pc,.55*thick); fm*=.2; fr=.4; }
      diffuseColor.rgb=col;
      diffuseColor.rgb*=1.-.22*exp(-max(vEdge,0.)*3.5)*step(0.,vEdge);
      float finR=mix(fr,max(fr,.58),uMatte), finM=fm; gCC=(1.-uMatte)*mix(.35,1.,max(uGloss,thick*.9));`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=finR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=finM;')
    .replace('#include <normal_fragment_maps>', `
      vec3 Ng=normal; { vec2 dx=dFdx(uvN), dy=dFdy(uvN); 
        #define HT(p) (texture2D(tMat,p).b + texture2D(tBase,p).a*.10)
        vec2 e=uTexel*1.5; float h0=HT(uvN); float hx=HT(uvN+vec2(e.x,0.))-HT(uvN-vec2(e.x,0.)), hy=HT(uvN+vec2(0.,e.y))-HT(uvN-vec2(0.,e.y));
        vec2 grad=vec2(hx/(2.*e.x)/13.,hy/(2.*e.y)/28.6)*.40;   // 每毫米高度梯度
        vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); float hmX=dot(grad,dx*vec2(13.,28.6)), hmY=dot(grad,dy*vec2(13.,28.6));
        vec3 R1=cross(sy,Ng), R2=cross(Ng,sx); float det=dot(sx,R1); vec3 surf=sign(det)*(hmX*R1+hmY*R2);
        if(vEdge>-.5) normal=normalize(abs(det)*Ng-surf*faceDirection);
        vec3 cn=normalize(abs(det)*Ng-surf*.55*faceDirection); if(vEdge>-.5) Ng=cn;
        if(gFl>.01){ vec3 T=normalize(cross(Ng,vec3(.3,1.,.2))), Bt=cross(Ng,T); normal=normalize(normal+(T*gFlakeN.x+Bt*gFlakeN.y)*saturate(gFl)); } }`)
    .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal=Ng;')
    .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
      material.clearcoat*=gCC;`)
    .replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*(uHover*.18*(1.-ndv)+gArtA*mt.r*.42); #include <opaque_fragment>`.replace(' #include', '\n#include'));
  };
  return m;
}
export function setFinish(m, key) {
  const f = FINISH[key] || FINISH.cream, u = m.userData.u;
  u.uFinR.value = f.rough; u.uFinM.value = f.metal;
  for (const [k, n] of [['uJelly', 'jelly'], ['uPearl', 'pearl'], ['uGlit', 'glit'], ['uCat', 'cat'], ['uChrome', 'chrome'], ['uAur', 'aur']]) u[k].value = f[n] || 0;
}
// 一枚指甲：几何 + 画布 + 状态
export class Nail {
  constructor(mount, i) {
    this.i = i; this.N = mount.userData; this.mount = mount;
    const mk = () => { const c = document.createElement('canvas'); c.width = TEX_W; c.height = TEX_H; const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = true; t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return { c, x: c.getContext('2d', { willReadFrequently: false }), t }; };
    this.base = mk(); this.art = mk(); this.mat = mk();
    this.geometry = makeNailGeometry(); this.material = nailMaterial({ base: this.base.t, art: this.art.t, mat: this.mat.t });
    this.mesh = new THREE.Mesh(this.geometry, this.material); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.userData.nail = this;
    mount.add(this.mesh); this.decor = new THREE.Group(); mount.add(this.decor);
    this.finish = 'cream'; this.setShape(SHAPES.natural, .12);
  }
  get pxPerMM() { return TEX_W / (this.N.W * UV_X); }
  setShape(S, ext) { this.S = S; this.ext = ext; this.O = updateNailGeometry(this.geometry, this.N, S, ext * this.N.W); this.material.userData.u.uBedV.value = this.N.L / (this.N.W * UV_Y); }
  setFinish(k) { this.finish = k; setFinish(this.material, k); }
  touch(...l) { for (const k of l.length ? l : ['base', 'art', 'mat']) this[k].t.needsUpdate = true; }
  // 归一化甲面坐标 (u -1..1, v 0..1 根到尖) -> 像素
  px(u, v) { const O = this.O, b = O.hi(u), a = O.lo(u), l = a + (b - a) * v; return [(.5 + u * O.half(l) / (this.N.W * UV_X)) * TEX_W, l / (this.N.W * UV_Y) * TEX_H]; }
  // 像素 -> 甲面三维点与法线（挂载坐标系）
  point(px, py) {
    const N = this.N, x = (px / TEX_W - .5) * N.W * UV_X, l = py / TEX_H * N.W * UV_Y, O = this.O, y = (a, b) => plateY(N, a, b) + .3 + .34 * Math.exp(-(((b - N.L * .52) / (N.L * .55)) ** 2)) * (1 - (a / O.hw) ** 2);
    const e = .15, p = new THREE.Vector3(x, y(x, l), l), nx = -(y(x + e, l) - y(x - e, l)) / (2 * e), nz = -(y(x, l + e) - y(x, l - e)) / (2 * e); return { p, n: new THREE.Vector3(nx, 1, nz).normalize() };
  }
  inside(px, py) { const N = this.N, x = (px / TEX_W - .5) * N.W * UV_X, l = py / TEX_H * N.W * UV_Y, h = this.O.half(l), u = x / h; return Math.abs(u) < 1 && l > this.O.lo(u) - .3 && l < this.O.hi(u); }
  clear(...l) { for (const k of l.length ? l : ['base', 'art', 'mat']) this[k].x.clearRect(0, 0, TEX_W, TEX_H); this.touch(...l); }
}
