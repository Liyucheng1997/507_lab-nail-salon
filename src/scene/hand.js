// 手部：读取烘焙好的高模，重建骨架，提供姿势与皮肤材质
import * as THREE from 'three';
import { skinMaterial } from './skin.js';

const CHAINS = [[1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21, 22, 23, 24]];
export const FINGERS = ['拇指', '食指', '中指', '无名指', '小指'];

export function parseHand(buf) {
  const hl = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
  let o = 4 + hl; const { nv, nf, min, max } = head;
  const idx = new Uint32Array(buf.slice(o, o + nf * 12)); o += nf * 12;
  const q = new Uint16Array(buf.slice(o, o + nv * 6)); o += Math.ceil(nv * 6 / 4) * 4;
  const col = new Uint8Array(buf.slice(o, o + nv * 3)); o += Math.ceil(nv * 3 / 4) * 4;
  const ji = new Uint8Array(buf.slice(o, o + nv * 4)); o += nv * 4;
  const jw = new Uint8Array(buf.slice(o, o + nv * 4));
  const pos = new Float32Array(nv * 3);
  for (let i = 0; i < nv * 3; i++) { const k = i % 3; pos[i] = min[k] + q[i] / 65535 * (max[k] - min[k]); }
  const g = new THREE.BufferGeometry();
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSkin', new THREE.BufferAttribute(col, 3, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(ji, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(jw, 4, true));
  g.setAttribute('aBind', g.attributes.position);
  g.computeVertexNormals();
  return { head, geometry: g };
}

export class Hand {
  constructor(data) {
    this.head = data.head;
    this.root = new THREE.Group();
    const J = data.head.joints;
    this.bones = J.map(j => { const b = new THREE.Bone(); b.name = j.name; return b; });
    const parent = new Array(25).fill(0);
    CHAINS.forEach(c => c.forEach((j, k) => { parent[j] = k ? c[k - 1] : 0; }));
    const world = J.map(j => new THREE.Matrix4().compose(new THREE.Vector3(...j.p), new THREE.Quaternion(...j.q).normalize(), new THREE.Vector3(1, 1, 1)));
    const inv = world.map(m => m.clone().invert());
    this.rest = J.map((_, i) => {
      const m = i ? inv[parent[i]].clone().multiply(world[i]) : world[0].clone();
      const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, q, s);
      this.bones[i].position.copy(p); this.bones[i].quaternion.copy(q);
      if (i) this.bones[parent[i]].add(this.bones[i]);
      return { p, q };
    });
    this.skeleton = new THREE.Skeleton(this.bones, inv);
    this.material = skinMaterial();
    this.mesh = new THREE.SkinnedMesh(data.geometry, this.material);
    this.mesh.add(this.bones[0]);
    this.mesh.bind(this.skeleton, new THREE.Matrix4());
    this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.root.add(this.mesh);
    // 甲位：挂在远端指骨上的坐标系（x 侧向，y 离开甲面，z 指向指尖）
    this.nailMounts = data.head.nails.map(n => {
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...n.x), new THREE.Vector3(...n.y), new THREE.Vector3(...n.z)).setPosition(...n.origin);
      m.premultiply(inv[n.joint]);
      const g = new THREE.Group(); m.decompose(g.position, g.quaternion, g.scale); this.bones[n.joint].add(g); g.userData = n; return g;
    });
    this.pose = {}; this.setPose(POSES.rest);
  }
  // pose: 每指 [掌指弯曲, 近指弯曲, 远指弯曲, 张开]（度）；拇指为 [掌骨x, 掌骨y, 近, 远]
  setPose(p) { this.pose = p; this.apply(p, 0); }
  blendPose(a, b, t) {
    const o = {}; for (const k of Object.keys(b)) o[k] = b[k].map((v, i) => (a[k]?.[i] ?? 0) + (v - (a[k]?.[i] ?? 0)) * t);
    this.pose = o; return o;
  }
  apply(p, time = 0) {
    const e = new THREE.Euler(), q = new THREE.Quaternion(), D = Math.PI / 180;
    const rot = (i, x, y, z) => { e.set(x * D, y * D, z * D); this.bones[i].quaternion.copy(this.rest[i].q).multiply(q.setFromEuler(e)); };
    const br = k => Math.sin(time * .9 + k * .8) * .5;
    const t = p.thumb; rot(1, -t[0], t[1], 0); rot(2, -t[2] + br(0) * .5, 0, 0); rot(3, -t[3], 0, 0);
    ['index', 'middle', 'ring', 'pinky'].forEach((f, k) => {
      const v = p[f], c = CHAINS[k + 1]; rot(c[1], -v[0] + br(k + 1), v[3], v[4] || 0); rot(c[2], -v[1], 0, 0); rot(c[3], -v[2], 0, 0);
    });
  }
}

export const POSES = {
  bind: { thumb: [0, 0, 0, 0], index: [0, 0, 0, 0], middle: [0, 0, 0, 0], ring: [0, 0, 0, 0], pinky: [0, 0, 0, 0] },
  rest: { thumb: [8, -22, 0, 4], index: [-3, 7, 3, 0], middle: [1, 8, 4, 0], ring: [0, 8, 4, 0], pinky: [-4, 8, 3, 0] },
  show: { thumb: [16, -18, 8, 10], index: [2, 11, 5, 1], middle: [6, 13, 6, 0], ring: [8, 14, 6, 0], pinky: [4, 12, 5, -1] },
  fan: { thumb: [4, -14, 0, 2], index: [0, 9, 4, 5], middle: [3, 10, 5, 1], ring: [4, 11, 5, -3], pinky: [0, 10, 4, -7] },
  drape: { thumb: [20, -20, 10, 12], index: [-2, 12, 6, 0], middle: [8, 18, 8, 0], ring: [15, 22, 10, 0], pinky: [18, 20, 9, 0] },
};
