// 摄影棚环境：窗 + 柔光箱 + 长条灯，决定甲面高光的样子
import * as THREE from 'three';
export function studioEnv(renderer, o = {}) {
  const s = new THREE.Scene(); const top = new THREE.Color(o.top ?? 0xb9c4bd), bot = new THREE.Color(o.bottom ?? 0x6f6257);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: top }, b: { value: bot }, k: { value: o.ambient ?? .55 } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b;uniform float k;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.35,.6,p.y))*k,1.);}' })));
  const box = (w, h, dir, dist, c, k, seg) => { // 柔边灯箱
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(c).multiplyScalar(k) }, g: { value: seg || 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 c;uniform float g;void main(){vec2 e=smoothstep(0.,.10,u)*smoothstep(0.,.10,1.-u);float a=e.x*e.y;if(g>0.){a*=smoothstep(.0,.035,abs(u.x-.5))*smoothstep(0.,.025,abs(u.y-.5));}gl_FragColor=vec4(c*(.75+.35*u.y),a);}' }));
    m.position.set(...dir).normalize().multiplyScalar(dist); m.lookAt(0, 0, 0); s.add(m); return m;
  };
  const K = o.k ?? 1;
  box(26, 34, [-1, .95, -.35], 34, o.window ?? 0xfff3e2, 6.2 * K, 1);      // 左侧大窗
  box(5, 40, [.62, 1, .25], 34, 0xffffff, 7.5 * K).rotateZ(.25);           // 长条灯
  box(20, 9, [.2, .7, -1.2], 36, o.rim ?? 0xe9f3ff, 4.0 * K);              // 背后
  box(18, 18, [1.2, .25, .5], 38, o.fill ?? 0xffd9c4, 1.3 * K);            // 右侧补光
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .012, .1, 100); p.dispose(); return t.texture;
}
