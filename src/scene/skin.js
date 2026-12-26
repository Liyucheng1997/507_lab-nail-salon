// 皮肤：物理材质 + 近似次表面散射（背光泛红、明暗交界偏暖）+ 程序化肤纹
import * as THREE from 'three';

function skinDetail(n = 512) {   // 可平铺的皮沟皮丘高度图
  const pts = []; const G = 34;
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) pts.push([(i + .15 + R() * .7) / G, (j + .15 + R() * .7) / G, R()]);
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, ci = Math.floor(u * G), cj = Math.floor(v * G); let a = 9, b = 9, id = 0;
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      const p = pts[((cj + dj + G) % G) * G + (ci + di + G) % G];
      let dx = Math.abs(p[0] - u), dy = Math.abs(p[1] - v); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy);
      const l = Math.hypot(dx * 1.25, dy) * G; if (l < a) { b = a; a = l; id = p[2]; } else if (l < b) b = l;
    }
    const e = Math.min(1, (b - a) * 2.4), h = Math.pow(e, .6) * (.8 + .2 * id), k = (y * n + x) * 4;
    d[k] = h * 255; d[k + 1] = id * 255; d[k + 2] = d[k]; d[k + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
let detail;
export function skinMaterial() {
  detail ??= skinDetail();
  const m = new THREE.MeshPhysicalMaterial({ color: 0xe9bda2, roughness: .46, sheen: .35, sheenRoughness: .5, sheenColor: 0xffd9c8, specularIntensity: .55, ior: 1.4 });
  const u = m.userData.u = {
    tDetail: { value: detail }, uBlush: { value: new THREE.Color(0xd9776a) }, uBlushK: { value: .5 }, uScatter: { value: new THREE.Color(0xff5a3c) },
    uAge: { value: 0 }, uScatK: { value: 1 }, uPlump: { value: 0 }, uBed: { value: new THREE.Color(0xe59a8c) },
  };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 aSkin; attribute vec3 aBind; varying vec3 vSkin; varying vec3 vBind; varying vec3 vBN; uniform float uPlump;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vSkin = aSkin; vBind = aBind; vBN = normal;
      transformed += normal * uPlump * (1. - smoothstep(-70., -95., aBind.y)) ;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vSkin; varying vec3 vBind; varying vec3 vBN; uniform sampler2D tDetail; uniform vec3 uBlush, uScatter, uBed; uniform float uBlushK, uAge, uScatK;
      vec3 triW; float skH(vec3 p){ return dot(vec3(texture2D(tDetail,p.yz).r,texture2D(tDetail,p.xz).r,texture2D(tDetail,p.xy).r),triW); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      triW = pow(abs(normalize(vBN)), vec3(4.)); triW /= triW.x+triW.y+triW.z;
      float skMot = skH(vBind*.011)*.5 + skH(vBind*.0043+.3)*.5;
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*uBlush/ max(max(uBlush.r,uBlush.g),uBlush.b), clamp(vSkin.r*uBlushK*(.75+.5*skMot),0.,1.));
      diffuseColor.rgb = mix(diffuseColor.rgb, uBed, vSkin.b*.8);
      diffuseColor.rgb *= mix(vec3(1.), vec3(.70,.46,.40), vSkin.g*.6);
      diffuseColor.rgb *= .95+.1*skMot;
      vec4 sp1 = texture2D(tDetail, vBind.yz*.0062); float spots = smoothstep(.80,.95,sp1.g)*smoothstep(.72,1.,sp1.r)*(.5+.5*skMot);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(.72,.55,.45), spots*uAge*.5);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor *= .88 + .26*skH(vBind*.045);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float px = length(fwidth(vBind)); float k = (1.-smoothstep(.12,.5,px))*(1.-vSkin.b);
        float hh = skH(vBind*.047)*.016 + skH(vBind*.021+.2)*(.014+.018*uAge);
        vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec2 dH=vec2(dFdx(hh),dFdy(hh))*k*1.15;
        vec3 R1=cross(sy,normal), R2=cross(normal,sx); float det=dot(sx,R1);
        normal=normalize(abs(det)*normal-sign(det)*(dH.x*R1+dH.y*R2)); }`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
      uniform float uSSS;
      void RE_Direct_Skin(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
        RE_Direct_Physical(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
        float nl=dot(geometryNormal,directLight.direction);
        vec3 wrap=vec3(.34,.17,.12); vec3 d=saturate((nl+wrap)/((1.+wrap)*(1.+wrap)))-saturate(nl)/(1.+wrap)*.0-vec3(saturate(nl));
        reflectedLight.directDiffuse += max(d,vec3(0.))*directLight.color*material.diffuseColor*RECIPROCAL_PI*vec3(1.,.78,.70)*.75*uScatK;
      }
      #undef RE_Direct
      #define RE_Direct RE_Direct_Skin`).replace('uniform float uSSS;', '');
  };
  return m;
}
export function setSkin(m, o) {
  m.color.set(o.color); m.userData.u.uBlush.value.set(o.blush ?? 0xd9776a); m.userData.u.uBlushK.value = o.blushK ?? .5; m.userData.u.uAge.value = o.age ?? 0; m.userData.u.uScatK.value = o.scatter ?? 1; m.userData.u.uBed.value.set(o.bed ?? 0xe59a8c); m.userData.u.uPlump.value = o.plump ?? 0;
}
