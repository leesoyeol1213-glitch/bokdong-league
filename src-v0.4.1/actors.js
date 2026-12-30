// 걸어 다니고 때리는 등장인물. 옷과 얼굴은 복동 라이드의 모델을 그대로 쓴다. 정면 = +X
import { Builder, lerp, clamp, clay, createLimbs } from './shared/art/clay.js'; import { LOOKS } from './looks.js'; import { profile, neck, CHUBBY } from './shared/art/body.js'; import { createHead } from './shared/art/face.js'; import { createDog } from './shared/art/dog.js';
// 비쳐 보일 수 있는 찰흙. 꼭짓점 색의 네 번째 값은 바람 세기라서, 투명도로 새지 않게 막는다
export function sheer(m) { const was = m.onBeforeCompile, key = m.customProgramCacheKey(); m.transparent = true; m.onBeforeCompile = (sh, r) => { was(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a = opacity;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => key + 'sheer'; return m; }
const HIP = 0.6, TH = 0.3, SH = 0.31;
export const TINT = { js: 0x86ad4c, og: 0xb5713c, bokdong: 0x4fb4ee, mc: 0x3f78f0, km: 0x5a6fd0, nr: 0xf0b45e, dk: 0x8a5cf0, ky: 0xffc83a, br: 0xff8f3a, rk: 0xe04438, md: 0x7f9cd8, hm: 0xf47aa8, tk: 0x6fb45e, gu: 0x3fb4a6 };
function copy(b, g) { const o = b.n, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, X = g.index; for (let i = 0; i < P.count; i++) b.v(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), [C.getX(i), C.getY(i), C.getZ(i)], 0); for (let i = 0; i < X.count; i += 3) b.f(o + X.getX(i), o + X.getX(i + 1), o + X.getX(i + 2)); }
function person(THREE, id, q, mat) { // 몸통과 머리를 한 덩어리로 굽는다. 원점은 엉덩이
  const o = LOOKS[id], [SW, SV] = o.size || [1, 1], b = new Builder(7), t = new Builder(5); b.q = t.q = q; t.sit = {}; o.wear(t, profile(o.body)); neck(t, o.skin); for (let i = 0; i < t.n * 3; i += 3) { t.pos[i] *= SW; t.pos[i + 1] = (t.pos[i + 1] - HIP) * SV; t.pos[i + 2] *= SW; } b.in(0, 0, 0, () => b.append(t), { s: 1.08 });
  const H = createHead(THREE, mat, { ...o, q }, o.head); b.in(0.02, 0.87 * SV + 0.04, 0, () => { for (const m of H.group.children) copy(b, m.geometry); }, { s: 1.5 }); H.group.children[0].geometry.dispose(); H.group.userData.free();
  const w = o.hold?.arm?.[1], at = o.hold?.at; if (o.hold?.build) { const k = new Builder(6); k.q = q; o.hold.build(k); b.in(w[0] + at[0], w[1] - HIP + at[1], -w[2] + at[2] - 0.04, () => b.append(k), { s: 1.25 }); }
  const col = typeof o.sleeve === 'function' ? o.sleeve(1) : o.sleeve, ar = (o.armR || 1) * (o.body === CHUBBY ? 1.12 : 1);
  return { geo: b.geometry(THREE), legs: t.sit.legs || { pant: 0x2b2d38, len: 2, shoe: 0x39445e, r: 1 }, arm: { col, cuff: o.cuff, sl: o.sl, r: ar, skin: o.skin }, hold: w ? o.hold.arm : null, sh: [0, 0.47 * SV, 0.17 * SW] };
}
function jarBody(THREE, q) { // 옹기: 장독 요정. 배가 불룩한 독에 뚜껑 모자, 동그란 눈
  const b = new Builder(9), C = 0xa8623a, L = 0xd08a56, D = 0x7c4426; b.q = q; b.soft = 0.85; b.lathe(0, -0.34, 0, [[0, 0, D], [0.3, 0, D], [0.42, 0.18, C], [0.54, 0.46, L], [0.53, 0.72, L], [0.42, 0.95, C], [0.34, 1.02, C], [0.39, 1.08, D], [0, 1.08, D]], 26, C);
  b.lathe(0, 0.76, 0, [[0, 0, D], [0.5, 0, D], [0.53, 0.05, L], [0.46, 0.13, C], [0.16, 0.24, L], [0.1, 0.3, L], [0.13, 0.36, L], [0, 0.42, L]], 24, C); for (const y of [0.18, 0.3]) b.path(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * 6.2832; return [Math.cos(a) * 0.545, y - (y > 0.25 ? 0.02 : 0), Math.sin(a) * 0.545]; }), 0.018, 6, 0xf0c08c, { closed: true });
  for (const s of [-1, 1]) { b.sph(0.47, 0.42, s * 0.17, 0.06, 0.1, 0.085, 0x2a1814, 0x2a1814, { d: 2 }); b.sph(0.52, 0.46, s * 0.15, 0.022, 0.032, 0.028, 0xffffff, 0xffffff, { d: 1 }); b.sph(0.47, 0.29, s * 0.29, 0.03, 0.045, 0.07, 0xff9a86, 0xff9a86, { d: 1 }); } b.path([[0.53, 0.3, -0.07], [0.55, 0.27, 0], [0.53, 0.3, 0.07]], 0.015, 6, 0x4a2418);
  return { geo: b.geometry(THREE), legs: { pant: D, len: 2, shoe: 0x6a3a22, r: 1.1 }, arm: { col: C, cuff: 0xf0c08c, sl: 0.9, r: 1.25, skin: L }, hold: null, sh: [0.05, 0.34, 0.5] };
}
export function createActors(THREE, scene, heroes, { low = false, U } = {}) {
  const q = low ? 0.5 : 0.7, geoShoe = (() => { const b = new Builder(3); b.q = q; b.sph(0.045, 0, 0, 0.14, 0.07, 0.072, 0xffffff, 0xd8d8e0, { d: 2 }); return b.geometry(THREE); })(), geoHand = (() => { const b = new Builder(3); b.q = q; b.sph(0, 0, 0, 0.066, 0.062, 0.062, 0xffffff, 0xf0d8d0, { d: 2 }); return b.geometry(THREE); })();
  const make = (id) => { const g = new THREE.Group(), tilt = new THREE.Group(), mat = sheer(clay(THREE, { U, wrap: 0.3, rim: 0.35, gloss: low ? 0 : 0.06 })); g.add(tilt); scene.add(g);
    if (id === 'nr') { const d = createDog(THREE, { U }); d.group.scale.setScalar(1.3); tilt.add(d.group); d.group.traverse((m) => { m.frustumCulled = false; if (low) m.castShadow = false; }); return { id, g, tilt, dog: d, mats: [], ph: 0, sw: 9 }; }
    const P = id === 'og' ? jarBody(THREE, q) : person(THREE, id, q, mat), body = new THREE.Mesh(P.geo, mat), l = P.legs, a = P.arm, mesh = (geo, c) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c, transparent: true })); m.castShadow = !low; tilt.add(m); return m; };
    const at = (t) => (t <= l.len ? l.pant : t < (l.lowTop ?? 2) ? (l.skin ?? l.pant) : (l.low ?? l.pant)), leg = [-0.2, 0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2].map((t) => ({ t, r: (t < 0 ? 0.05 : lerp(0.125, 0.075, t / 2)) * (l.r || 1), c: at(t) })), arm = [-0.1, 0, 0.4, 0.8, 1.2, 1.6, 2].map((t) => ({ t, r: (t < 0 ? 0.03 : lerp(0.082, 0.06, t / 2)) * a.r, c: t / 2 <= a.sl ? a.col : a.skin }));
    const n = low ? 7 : 10, L = createLimbs(THREE, mat, [[leg, n, 0.3], [leg, n, 0.3], [arm, n, 0.3], [arm, n, 0.3]]); body.castShadow = L.mesh.castShadow = !low; tilt.add(body, L.mesh); const shoes = [mesh(geoShoe, l.shoe), mesh(geoShoe, l.shoe)], hands = [mesh(geoHand, a.skin), mesh(geoHand, a.skin)];
    return { id, g, tilt, P, body, limbs: L.mesh, sets: L.sets, shoes, hands, mats: [mat, ...shoes.map((m) => m.material), ...hands.map((m) => m.material)], ph: 0, sw: 9 }; };
  const list = heroes.map((h) => { const a = make(h.id); a.k = h.D.role === 'tank' ? 1.75 : 1.55; a.big = 1; a.g.scale.setScalar(a.k); return a; });
  const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
  // s: { x, z, face, v, stun, roll, hide(0 보통, 1 숨음), dead, hurt, big(몸집) }
  function pose(a, s, dt, time) {
    a.g.visible = !s.dead; if (s.dead) return; a.sw += dt; a.g.position.set(s.x, 0, s.z); a.g.rotation.y = -s.face; a.big = damp(a.big, 1 + (s.big || 0), 5, dt); a.g.scale.setScalar(a.k * a.big);
    a.tilt.rotation.set(s.stun > 0 ? Math.sin(time * 22) * 0.09 : 0, s.spin ? time * 14 : 0, s.roll ? -time * 13 % 6.2832 : 0); a.tilt.position.y = s.roll ? 0.35 : 0; const sq = 1 + (s.hurt || 0) * 0.12; a.tilt.scale.set(sq, 2 - sq, sq); const run = clamp(s.v / 6, 0, 1.6);
    if (a.dog) { a.dog.update(dt * (0.12 + run * 0.9)); a.tilt.position.x = a.sw < 0.25 ? Math.sin(a.sw / 0.25 * 3.14) * 0.45 : 0; return; }
    a.ph += dt * s.v * 1.75 / a.big; const p = a.ph, w = Math.min(1, run), swing = a.sw < 0.3 ? a.sw / 0.3 : 1, P = a.P, hx = 0, hy = HIP + Math.abs(Math.sin(p)) * 0.07 * w + Math.sin(time * 2.4 + a.g.id) * 0.008, lean = 0.13 * w + Math.sin(swing * 3.14) * 0.22;
    a.body.position.set(hx, hy, 0); a.body.rotation.set(0, Math.sin(p) * 0.12 * w - Math.sin(swing * 3.14) * 0.5, -lean); const c = Math.cos(lean), n = Math.sin(lean), [ox, oy, oz] = P.sh, sx = hx + ox * c + oy * n, sy = hy + oy * c - ox * n;
    [1, -1].forEach((s1, i) => { const t = p + (s1 > 0 ? 0 : Math.PI), fx = Math.sin(t) * 0.3 * w, fy = 0.075 + Math.max(0, Math.cos(t)) * 0.2 * w, fr = Math.max(0, Math.cos(t)) * -0.5 * w;
      const lx = hx, ly = hy + 0.02, th = TH, sh = SH, dx = fx - lx, dy = fy + 0.03 - ly, d = Math.min(th + sh - 1e-3, Math.hypot(dx, dy)), k = Math.atan2(dy, dx) + Math.acos(clamp((th * th + d * d - sh * sh) / (2 * th * d), -1, 1)), z = s1 * 0.095; a.sets[i](lx, ly, z, lx + Math.cos(k) * th, ly + Math.sin(k) * th, z * 1.1, fx, fy + 0.03, z * 1.05); a.shoes[i].position.set(fx, fy, z * 1.05); a.shoes[i].rotation.z = fr;
      let ex, ey, ez, wx, wy, wz; const zz = s1 * oz; if (s1 < 0 && P.hold) { const [e, h2] = P.hold; ex = hx + e[0] + 0.05; ey = hy + e[1] - HIP; ez = -e[2]; wx = hx + h2[0]; wy = hy + h2[1] - HIP; wz = -h2[2] - 0.03; } else if (s1 > 0 && swing < 1) { const u = swing, r = lerp(2.5, -0.5, Math.min(1, u * 1.5)); ex = sx + Math.cos(r) * 0.2; ey = sy + Math.sin(r) * 0.2; ez = zz + 0.08; wx = sx + Math.cos(r) * 0.44 + 0.05; wy = sy + Math.sin(r) * 0.44; wz = zz * 0.5; }
      else { const t = Math.sin(p + (s1 > 0 ? Math.PI : 0)) * w; ex = sx + t * 0.1 - 0.05; ey = sy - 0.2; ez = zz + s1 * 0.09; wx = sx + t * 0.3 + 0.1 * w + 0.03; wy = sy - 0.36 + Math.abs(t) * 0.08 + 0.1 * w; wz = zz + s1 * 0.06; }
      a.sets[2 + i](sx, sy, zz, ex, ey, ez, wx, wy, wz); a.hands[i].position.set(wx, wy, wz); });
    const see = s.hide ? 0.42 : 1; for (const m of a.mats) m.opacity = see;
  }
  return { list, pose, swing(i) { list[i].sw = 0; }, dispose() { for (const a of list) a.g.removeFromParent(); } };
}
