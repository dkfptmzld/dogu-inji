// ═════════ 15주차: 총알블록(15-1) ═════════
// 김유천 대리님 카톡(2026-12-28) 영상 6개 받아쓰기 기준. 화면 글씨는 받아쓰기 내용만 쓴다("없는건 만들지마").
// 장면 231~235 → videos/15-1/1~5 (소개·준비물·개수대로 분류하기·작품 만들기(영상 4+5)·정리)
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const fin = (t, T) => { fade(1 - clamp(t / 0.4)); fade(clamp((t - (T - 0.5)) / 0.5)); };
function labelAt(v, text, a, opt = {}) { if (a <= 0) return; const [x, y] = proj(v); pill(text, x, y, a, { size: opt.size || 40, bg: opt.bg || '#1f2a37' }); }
let SEED = 15; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };
table.scale.setScalar(6); table.material.map.repeat.set(18, 18);
const lerpV = (a, b, p) => a.clone().lerp(b, p);

// ───── 블록: 팔각기둥 몸통 + 둥근 총알 머리. U = 한 칸 너비, BH = 한 층 높이 ─────
const U = 0.5, BH = 0.72, PC = { red: '#e3262e', orange: '#ff7a1c', yellow: '#fbbf1f', lime: '#5fd321', green: '#1f9a4c', blue: '#1f5fe0', purple: '#7a1fc4', pink: '#ff4f93', white: '#eef0f4', black: '#22242a' };
const PM = Object.fromEntries(Object.entries(PC).map(([k, c]) => [k, mat(c, 0.28)]));
const KIND = { 1: [[0, 0]], 2: [[0, 0], [1, 0]], 3: [[0, 0], [1, 0], [2, 0]], L: [[0, 0], [1, 0], [1, 1]] };
const PGEO = {}; function pegGeo(k) { if (PGEO[k]) return PGEO[k]; const L = [], add = (g2, x, y, z) => { g2.translate(x, y, z); L.push(g2.toNonIndexed()); };
  KIND[k].forEach(([x, z], i) => { const b = new THREE.CylinderGeometry(0.262, 0.262, BH - 0.02, 8, 1); b.rotateY(Math.PI / 8); add(b, x * U, (BH - 0.02) / 2, z * U);
    add(new THREE.CylinderGeometry(0.19, 0.2, 0.26, 28), x * U, BH + 0.11, z * U); add(new THREE.SphereGeometry(0.19, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), x * U, BH + 0.24, z * U);
    if (i) { const [px, pz] = KIND[k][i - 1]; add(new THREE.BoxGeometry(px === x ? 0.2 : U, BH - 0.06, px === x ? U : 0.2), (px + x) / 2 * U, (BH - 0.02) / 2, (pz + z) / 2 * U); } });
  return PGEO[k] = mergeGeometries(L); }
function makeB(k, c) { const o = new THREE.Group(), m = new THREE.Mesh(pegGeo(k), PM[c]); m.castShadow = m.receiveShadow = true; o.add(m); scene.add(o); return o; }
const cx = k => k === 'L' ? [0.5, 0.5] : [(KIND[k].length - 1) / 2, 0];   // 가운데 칸
function centerPos(v, k, s, ry = 0) { const [a, b] = cx(k), x = a * U * s, z = b * U * s; return V(v.x - (x * Math.cos(ry) + z * Math.sin(ry)), v.y, v.z - (-x * Math.sin(ry) + z * Math.cos(ry))); }
// 쌓기 자료: [종류, x, 층, z, 돌림(90°), 색]
const cellsOf = ([k, x, y, z, r]) => KIND[k].map(([a, b]) => { for (let i = 0; i < r; i++) [a, b] = [b, -a]; return [x + a, y, z + b]; });
function check(L) { const s = new Set(); [...L].sort((a, b) => a[2] - b[2]).forEach(b => { const c = cellsOf(b); if (b[2] && !c.some(([x, y, z]) => s.has([x, y - 1, z].join()))) throw Error('떠 있음 ' + b); c.forEach(q => { const k = q.join(); if (s.has(k)) throw Error('겹침 ' + b); s.add(k); }); }); }
const CA = [[3, 0, 0, 0, 0, 'blue'], [2, 3, 0, 0, 0, 'red'], [2, 0, 0, 1, 0, 'orange'], [3, 2, 0, 1, 0, 'green'], [2, 0, 1, 0, 0, 'yellow'], [3, 2, 1, 0, 0, 'purple'], [3, 0, 1, 1, 0, 'pink'], [2, 3, 1, 1, 0, 'blue'],
  [2, 0, 2, 1, 1, 'lime'], [2, 1, 2, 1, 1, 'red'], [2, 0, 3, 0, 0, 'blue'], [2, 0, 3, 1, 0, 'orange'], ['L', 0, 4, 0, 0, 'white'], [1, 1, 5, 0, 0, 'purple']];
const CB = [[2, 0, 0, 0, 0, 'lime'], [3, 2, 0, 0, 0, 'pink'], [3, 0, 0, 1, 0, 'red'], [2, 3, 0, 1, 0, 'blue'], [3, 0, 1, 0, 0, 'orange'], [2, 3, 1, 0, 0, 'white'], [2, 0, 1, 1, 0, 'yellow'], [3, 2, 1, 1, 0, 'green'],
  [2, 3, 2, 1, 1, 'purple'], [2, 4, 2, 1, 1, 'orange'], [2, 3, 3, 0, 0, 'red'], [2, 3, 3, 1, 0, 'lime'], ['L', 3, 4, 0, 0, 'blue'], [1, 3, 5, 0, 0, 'pink']];
const CC = [[3, 4, 2, 0, 0, 'red'], [3, 3, 2, 1, 0, 'white'], [2, 4, 3, 1, 1, 'yellow'], [2, 5, 3, 1, 1, 'blue'], [2, 4, 4, 0, 0, 'green'], [2, 4, 4, 1, 0, 'pink'], [2, 4, 5, 1, 1, 'orange'], [2, 5, 5, 1, 1, 'purple'], ['L', 4, 6, 0, 0, 'lime'], [2, 4, 7, 0, 0, 'red'], [1, 4, 8, 0, 0, 'blue']];
check([...CA, ...CB.map(b => [b[0], b[1] + 5, ...b.slice(2)]), ...CC]);
const slot = ([k, x, y, z, r], off, sc) => V(off.x + x * U * sc, off.y + y * BH * sc, off.z + z * U * sc);
const build = L => L.map(b => { const o = makeB(b[0], b[5]); o.userData.b = b; return o; });
function put(o, off, sc) { const b = o.userData.b; o.position.copy(slot(b, off, sc)); o.rotation.set(0, b[4] * Math.PI / 2, 0); o.scale.setScalar(sc); }
// 위에서 내려와 꾹 끼우기
function drop(o, off, sc, p, from) { put(o, off, sc); const to = o.position.clone(); if (p >= 1) return; const above = to.clone().add(V(0, 1.0, 0)), q = clamp(p / 0.7); if (p < 0.7) o.position.copy(from).lerp(above, ease(q)).add(V(0, Math.sin(q * Math.PI) * 0.7, 0)); else o.position.copy(above).lerp(to, ease((p - 0.7) / 0.3)); }

// ───── 도안 2장: 대리님 도안의 칸을 그대로 옮겨 그림 [칸수, 왼쪽 칸, 층, 색] ─────
const D1 = [[3, -4, 0, 'green'], [1, 0, 0, 'white'], [1, 11, 0, 'blue'], [3, 13, 0, 'blue'], [3, -2, 1, 'pink'], [3, 11, 1, 'pink'], [3, 0, 2, 'blue'], [3, 3, 2, 'green'], [3, 6, 2, 'blue'], [3, 9, 2, 'green'], [3, 1, 3, 'red'], [3, 4, 3, 'red'], [3, 7, 3, 'red'], [1, 10, 3, 'blue'],
  [3, 2, 4, 'pink'], [2, 5, 4, 'lime'], [2, 7, 4, 'green'], [1, 9, 4, 'lime'], [2, 1, 5, 'red'], [2, 3, 5, 'lime'], [2, 5, 5, 'green'], [2, 7, 5, 'red'], [2, 9, 5, 'green'], [1, 3, 6, 'pink'], [2, 4, 6, 'blue'], [2, 6, 6, 'purple'], [1, 4, 7, 'blue'], [2, 5, 7, 'purple'], [3, 4, 8, 'red'], [3, 4, 9, 'black'], [1, 5, 10, 'blue']];
const D2 = [[2, -4, 0, 'purple'], [2, 5, 0, 'orange'], [3, -4, 1, 'red'], [3, 4, 1, 'blue'], [3, -2, 2, 'pink'], [1, 1, 2, 'black'], [3, 2, 2, 'purple'], [3, 0, 3, 'red'], [3, 0, 4, 'green'], [3, 0, 5, 'green'], [3, -2, 6, 'pink'], [1, 1, 6, 'red'], [3, 2, 6, 'yellow'], [1, 1, 7, 'white'], [1, -4, 7, 'white'], [2, -3, 7, 'lime'], [2, 4, 7, 'blue'], [1, 6, 7, 'red'],
  [1, 1, 8, 'purple'], [2, -4, 8, 'pink'], [2, 5, 8, 'green'], [2, -4, 9, 'pink'], [3, 0, 9, 'black'], [2, 5, 9, 'white'], [3, 0, 10, 'black'], [5, -1, 11, 'blue']];
function doanTex(L) { const c = document.createElement('canvas'); c.width = 1000; c.height = 1414; const q = c.getContext('2d'); q.fillStyle = '#fafbfc'; q.fillRect(0, 0, 1000, 1414); q.fillStyle = '#ccd6ea'; q.fillRect(40, 40, 920, 1334);
  const x0 = Math.min(...L.map(b => b[1])), x1 = Math.max(...L.map(b => b[1] + b[0])), top = Math.max(...L.map(b => b[2])) + 1, u = Math.min(820 / (x1 - x0), 1230 / (top * 2.05 + 0.9)), h = u * 2.05, X = x => 500 + (x - (x0 + x1) / 2) * u, Y = y => 707 + (top * h + u * 0.9) / 2 - y * h;
  const cov = new Set(L.flatMap(b => [...Array(b[0])].map((_, i) => (b[1] + i) + ',' + b[2])));
  L.forEach(([n, x, y, col]) => { for (let i = 0; i < n; i++) if (!cov.has((x + i) + ',' + (y + 1))) { q.fillStyle = PC[col]; q.beginPath(); q.roundRect(X(x + i) + u * 0.14, Y(y + 1) - u * 0.85, u * 0.72, u * 1.1, [u * 0.36, u * 0.36, 0, 0]); q.fill(); } });
  L.forEach(([n, x, y, col]) => { q.fillStyle = PC[col]; q.beginPath(); q.roundRect(X(x) + 1, Y(y + 1) + 1, n * u - 2, h - 2, 6); q.fill(); for (let i = 0; i < n; i++) { q.fillStyle = 'rgba(255,255,255,.2)'; q.fillRect(X(x + i) + u * 0.24, Y(y + 1) + 3, u * 0.16, h - 6); if (i) { q.fillStyle = 'rgba(0,0,0,.14)'; q.fillRect(X(x + i) - 1.5, Y(y + 1) + 3, 3, h - 6); } } });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const SH_W = 4.0, SH_H = 5.66;
function makeSheet(L, x, z, ry = 0, y = 0) { const grp = new THREE.Group(), b = new THREE.Mesh(new RoundedBoxGeometry(SH_W + 0.12, 0.05, SH_H + 0.12, 2, 0.02), mat('#f7f7f7', 0.25)); b.position.y = 0.025; b.castShadow = b.receiveShadow = true; grp.add(b);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(SH_W, SH_H), new THREE.MeshStandardMaterial({ map: doanTex(L), roughness: 0.4 })); f.rotation.x = -Math.PI / 2; f.position.y = 0.053; f.receiveShadow = true; grp.add(f); grp.position.set(x, y, z); grp.rotation.y = ry; scene.add(grp); return grp; }
// 상자통(흰 둥근 통) + 안에 담긴 블록 자세
function makeTub(x, z, s = 1.35) { const o = new THREE.Group(), p = [[0.01, 0.05], [1.45, 0.05], [1.58, 0.2], [1.8, 1.25], [1.95, 1.3], [1.95, 1.37], [1.74, 1.34], [1.5, 0.24], [1.35, 0.12], [0.01, 0.12]].map(a => new THREE.Vector2(...a));
  const m = new THREE.Mesh(new THREE.LatheGeometry(p, 60), new THREE.MeshStandardMaterial({ color: '#eef1f5', roughness: 0.5, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; o.add(m); o.position.set(x, 0, z); o.scale.setScalar(s); scene.add(o); return o; }
const HALF = { 1: 0.5, 2: 0.66, 3: 0.92, L: 0.78 };   // 상자 벽을 뚫지 않게 블록 길이만큼 안쪽에
function pilePose(i, k, x, z) { const lay = Math.floor(i / 12), a = i * 2.39996, r = Math.sqrt(((i % 12) + 0.5) / 12) * (1.95 + lay * 0.1 - HALF[k]); const e = new THREE.Euler(Math.PI / 2 + (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.3, rnd() * 6.28), [u, w] = cx(k), c = V(u * U, 0.55, w * U).multiplyScalar(0.92).applyEuler(e);
  return { p: V(x + Math.cos(a) * r, 0.5 + lay * 0.38 + rnd() * 0.1, z + Math.sin(a) * r).sub(c), e }; }
const KS = [2, 3, 1, 'L', 3, 2, 'L', 1], CK = ['red', 'blue', 'yellow', 'pink', 'purple', 'lime', 'orange', 'white', 'black'];

// 1 소개
function s231() { setCam(V(0, 8.6, 12.4), V(0, 2.0, 0)); const four = [[1, 'lime', -6.0], [2, 'orange', -4.7], [3, 'blue', -2.8], ['L', 'white', -0.7]].map(([k, c, x]) => { const o = makeB(k, c); o.userData = { k, x }; return o; });
  const A = build(CA), sc = 1.0, off = V(2.6, 0, -0.6), M0 = 5.6, MD = 0.42, T = M0 + 14 * MD + 4.2; four.forEach((_, i) => ev(0.8 + i * 0.3, 'pop', i)); A.forEach((_, i) => ev(M0 + i * MD + 0.5, 'tok', i % 8)); ev(M0 + 14 * MD + 0.5, 'ding');
  return { T, frame(t) { four.forEach((o, i) => { const s = Math.max(0.001, easeOut(clamp((t - 0.8 - i * 0.3) / 0.35))) * 1.5, ry = -0.12; o.scale.setScalar(s); o.rotation.y = ry; o.position.copy(centerPos(V(o.userData.x, 0, 0.6), o.userData.k, s, ry)); });
    A.forEach((o, i) => { const p = clamp((t - M0 - i * MD) / 0.55); o.visible = p > 0; drop(o, off, sc, p, V(off.x + (i % 2 ? 4.2 : -1.2), 1.4, 2.6)); });
    render3D(); title('볼록하게 튀어나온 모양이 총알 모양처럼 생겼다 해서', win(t, 0.3, 3.4)); title("이 블록의 이름은 '총알블록'이에요", win(t, 3.4, M0 + 0.4)); title('손으로 블록을 꾹 눌러 끼워', win(t, M0 + 0.4, M0 + 3.6)); title('창의적으로 다양한 작품을 만들어 보는 활동이에요', win(t, M0 + 3.6, T - 0.4)); fin(t, T); } }; }
// 2 준비물 (한꺼번에)
function s232() { setCam(V(0, 13.0, 7.4), V(0, 0, 0.35)); const tub = makeTub(-5.1, 0.1), d1 = makeSheet(D1, 0.5, 0.1), d2 = makeSheet(D2, 5.1, 0.1), n = 56, bs = [...Array(n)].map((_, i) => { const o = makeB(KS[i % 8], CK[(i * 4) % 9]); o.userData = pilePose(i, KS[i % 8], -5.1, 0.1); return o; });
  const A0 = 0.8, H1 = 3.6, H2 = 6.4, T = 11.5; ev(A0, 'pop'); ev(A0 + 0.5, 'ding');
  return { T, frame(t) { const s = Math.max(0.001, easeOut(clamp((t - A0) / 0.4))); tub.scale.setScalar(1.35 * s); [d1, d2].forEach(o => o.scale.setScalar(s)); bs.forEach(o => { const { p, e } = o.userData; o.position.copy(p).lerp(V(-5.1, 0, 0.1), 1 - s); o.rotation.copy(e); o.scale.setScalar(0.92 * s); });
    render3D(); const a = win(t, A0 + 0.5, T - 0.4); labelAt(V(-5.1, 0.1, 3.75), '상자 안에 든 총알블록', a, { bg: ACC }); labelAt(V(2.8, 0.1, 3.75), '같이 참고하며 볼 도안 2장', a);
    title('두 분이서 함께 사용하는 교구예요', win(t, 0.3, H1)); title('준비물은 상자 안에 든 총알블록과', win(t, H1, H2)); title('가운데 놓고 같이 참고하며 볼 도안 2장이에요', win(t, H2, T - 0.4)); fin(t, T); } }; }
// 3 분류: 끼우지 말고 총알 개수대로
function s233() { setCam(V(0, 11.0, 9.6), V(0, 0.2, 0.5)); const G = [[1, -6.0], [2, -3.2], [3, 0.5], ['L', 4.9]], C4 = [['blue', 'red', 'lime', 'yellow'], ['red', 'blue', 'orange', 'green'], ['orange', 'lime', 'blue', 'purple'], ['pink', 'purple', 'white', 'yellow']];
  const bs = G.flatMap(([k, x], gi) => C4[gi].map((c, j) => { const o = makeB(k, c); o.userData = { k, gi, j, to: V(x, 0, -2.3 + j * 1.5) }; return o; })), sc = 1.35;
  SEED = 7; // 섞인 자리: 먼저 옮길 1·2개짜리는 아무 데나, 3개짜리는 오른쪽에(정리한 줄과 겹치지 않게)
  const spot = (c, q) => V(-1.5 + c * 1.85 + (rnd() - 0.5) * 0.3, 0, -2.6 + q * 1.65 + (rnd() - 0.5) * 0.3), SP = [[0, 1], [3, 0], [1, 3], [2, 2], [1, 0], [4, 1], [0, 2], [3, 3], [2, 1], [4, 2], [3, 2], [2, 3], [2, 0], [4, 0], [3, 1], [4, 3]]; bs.forEach((o, i) => { o.userData.from = spot(...SP[i]); o.userData.r = (rnd() - 0.5) * 1.4; });
  const S0 = 5.6, SD = 0.55, GD = 4 * SD + 1.1, E = S0 + 4 * GD, T = E + 6.2, at = o => S0 + o.userData.gi * GD + o.userData.j * SD; bs.forEach(o => ev(at(o) + 0.45, 'tok', o.userData.j)); G.forEach((_, i) => ev(S0 + i * GD + 4 * SD + 0.15, 'pop', i)); ev(E + 0.3, 'ding');
  return { T, frame(t) { bs.forEach(o => { const u = o.userData, p = ez(t, at(o), 0.5), ry = u.r * (1 - p), c = lerpV(u.from, u.to, p); c.y = Math.sin(p * Math.PI) * 1.3; o.scale.setScalar(sc); o.rotation.y = ry; o.position.copy(centerPos(c, u.k, sc, ry)); });
    render3D(); const L = ['1개', '2개', '3개', '모양이 조금 다른 3개'], BGS = ['#2e7d4f', '#c0392b', '#3f5fb5', '#8e44ad']; G.forEach(([, x], i) => labelAt(V(x, 0, 3.55), L[i], win(t, S0 + i * GD + 4 * SD, T - 0.4), { size: 44, bg: BGS[i] }));
    title('가장 먼저 블록을 끼우지 말고', win(t, 0.3, 2.8)); title('튀어나온 총알 모양의 개수대로 구분하고 분류해요', win(t, 2.8, S0)); ['1개는 1개짜리끼리', '2개는 2개짜리끼리', '3개는 3개짜리끼리', '같은 3개짜리지만 모양이 조금 다른 블록까지'].forEach((s, i) => title(s, win(t, S0 + i * GD, S0 + (i + 1) * GD)));
    title('총알의 개수에 따라 구분하여 정리해요', win(t, E, E + 2.8)); title('이때 색깔은 상관이 없어요', win(t, E + 2.8, T - 0.4)); fin(t, T); } }; }
// 4 작품 만들기: 꾹 눌러 끼우기 → 도안은 참고만 → 창의적으로 → 협동해서 합쳐 높은 성
function s234() { const c0 = { p: V(0, 10.6, 12.6), l: V(0, 1.2, 0.2) }, c1 = { p: V(0, 10.9, 14.9), l: V(0, 3.3, 0) }; const d1 = makeSheet(D1, -5.9, -0.2), d2 = makeSheet(D2, 5.9, -0.2);
  const DM = [[2, 0, 0, 0, 0, 'red'], [3, 1, 1, 0, 0, 'blue'], ['L', 3, 2, 0, 0, 'white']], dm = build(DM), A = build(CA), B = build(CB), C = build(CC), sc = 1.0, W5 = 5 * U, z0 = -0.6;
  const M0 = 1.2, D0 = 6.6, K0 = 12.6, KD = 0.42, P0 = K0 + 14 * KD + 1.6, PD = 0.26, J0 = P0 + 1.0 + 14 * PD + 1.0, Q0 = J0 + 1.6, QD = 0.5, T = Q0 + 11 * QD + 4.8, cen = V(-W5 / 2 + U / 2, 0, z0), oA = V(-W5 - 0.75 + U / 2, 0, z0), oB = V(0.75 + U / 2, 0, z0), jA = V(-W5 + U / 2, 0, z0), jB = V(U / 2, 0, z0);
  dm.forEach((_, i) => ev(M0 + i * 1.2 + 0.85, 'tok', i * 2)); ev(D0, 'pop'); A.forEach((_, i) => ev(K0 + i * KD + 0.5, 'tok', i % 8)); ev(K0 + 14 * KD + 0.6, 'ding'); B.forEach((_, i) => ev(P0 + 1 + i * PD + 0.4, 'tok', i % 8)); ev(J0 + 0.8, 'tok', 2); C.forEach((_, i) => ev(Q0 + i * QD + 0.5, 'tok', i % 8)); ev(Q0 + 11 * QD + 0.6, 'ding');
  return { T, frame(t) { const cp = ez(t, P0, 1.6); setCam(lerpV(c0.p, c1.p, cp), lerpV(c0.l, c1.l, cp)); const big = 1.7;
    dm.forEach((o, i) => { const p = clamp((t - M0 - i * 1.2) / 0.9), gone = ez(t, K0 - 0.7, 0.6), s = big * (1 - gone); o.visible = p > 0 && s > 0.01; drop(o, V(-1.9, 0, 0.4), Math.max(s, 0.001), p, V(i % 2 ? 3.4 : -3.0, 1.0, 3.0)); });
    const seg = ez(t, P0, 1.0), jn = ez(t, J0, 0.9); A.forEach((o, i) => { const p = clamp((t - K0 - i * KD) / 0.55); o.visible = p > 0; drop(o, lerpV(lerpV(cen, oA, seg), jA, jn), sc, p, V(i % 2 ? 2.6 : -2.6, 1.2, 3.0)); });
    B.forEach((o, i) => { const p = clamp((t - P0 - 1 - i * PD) / 0.5); o.visible = p > 0; drop(o, lerpV(oB, jB, jn), sc, p, V(i % 2 ? 3.8 : 0.6, 1.2, 3.0)); });
    C.forEach((o, i) => { const p = clamp((t - Q0 - i * QD) / 0.6); o.visible = p > 0; drop(o, jA, sc, p, V(i % 2 ? 3.2 : -3.2, 2.6, 2.6)); });
    render3D(); const a = win(t, D0, K0); labelAt(V(-6.0, 0.1, 3.3), '도안은 참고용', a, { size: 40 }); labelAt(V(6.0, 0.1, 3.3), '도안은 참고용', a, { size: 40 });
    title('블록을 손으로 꾹 눌러 끼워 다양한 작품을 만들어요', win(t, 0.3, D0)); title('블록의 색깔과 모양, 개수가 모두 다르기 때문에', win(t, D0, D0 + 3)); title('도안과 똑같이 만들기에는 어려워요', win(t, D0 + 3, K0)); title('생각하는 힘을 발휘해 창의적으로 만들어 보아요', win(t, K0, P0));
    title('서로서로 협동해도 좋고', win(t, P0, J0)); title('같이 만든 블록을 함께 합쳐', win(t, J0, Q0 + 1.6)); title('높은 성을 쌓거나 다양한 작품을 만들어 보아요', win(t, Q0 + 1.6, T - 0.4)); fin(t, T); } }; }
// 5 정리: 하나하나 빼서 상자에 → 도안도 블록과 함께
function s235() { setCam(V(0, 10.6, 11.4), V(0, 0.9, 0.3)); const tx = 4.9, tub = makeTub(tx, 0.2), d1 = makeSheet(D1, -6.0, -0.2, 0.05), d2 = makeSheet(D2, -5.3, 0.5, -0.06, 0.06), A = build(CA), off = V(-1.9, 0, -0.2), n = 42; SEED = 5;
  const old = [...Array(n)].map((_, i) => { const o = makeB(KS[i % 8], CK[(i * 4) % 9]), q = pilePose(i, KS[i % 8], tx, 0.2); o.position.copy(q.p); o.rotation.copy(q.e); o.scale.setScalar(0.92); return o; }); const land = A.map((o, i) => pilePose(28 + 13 - i, o.userData.b[0], tx, 0.2)); old.forEach((o, i) => { if (i >= 28) o.visible = false; });
  const C0 = 1.6, CD = 0.62, G0 = C0 + 14 * CD + 1.4, T = G0 + 6.0; A.forEach((_, i) => { ev(C0 + i * CD + 0.05, 'pop', i % 5); ev(C0 + i * CD + 0.62, 'tok', i % 8); }); ev(G0 + 0.2, 'whoosh'); ev(G0 + 1.4, 'ding');
  return { T, frame(t) { A.forEach((o, i) => { const k = 13 - i, p = ez(t, C0 + k * CD, 0.7); put(o, off, 1.0); if (p <= 0) return; const a = o.position.clone(), L = land[i], q0 = o.quaternion.clone(), up = clamp(p / 0.25), b = a.clone().add(V(0, 0.9, 0)); if (p < 0.25) o.position.copy(a).lerp(b, up); else { const q = (p - 0.25) / 0.75; o.position.copy(b).lerp(L.p, q); o.position.y += Math.sin(q * Math.PI) * 1.5; o.quaternion.copy(q0).slerp(new THREE.Quaternion().setFromEuler(L.e), q); } o.scale.setScalar(1 - 0.08 * p); });
    const gp = ez(t, G0, 1.2); d1.position.set(-6.0 + 5.0 * gp, 0.25 * Math.sin(gp * Math.PI), -0.2 + 0.3 * gp); d2.position.set(-5.3 + 4.8 * gp, 0.06 + 0.25 * Math.sin(gp * Math.PI), 0.5 - 0.1 * gp);
    render3D(); title('활동을 마무리하고 정리할 땐', win(t, 0.3, C0 + 1.2)); title('사용한 블록을 반드시 하나하나 손으로 빼서', win(t, C0 + 1.2, C0 + 5.4)); title('분리하여 상자에 담아요', win(t, C0 + 5.4, G0)); title('사용한 도안도 블록과 함께 걷어요', win(t, G0, T - 0.4)); fin(t, T); } }; }

const SCENES = { 231: s231, 232: s232, 233: s233, 234: s234, 235: s235 };
// 모든 장면 1.6배 빠르게(렌더할 때 적용). speed_up.py에서는 15-1을 뺀다.
const S = SCENES[SCN](), K = 1.6; EVENTS.forEach(e => { e.t = +(e.t / K).toFixed(3); }); EVENTS.sort((a, b) => a.t - b.t);
window.TOTAL = S.T / K; window.EVENTS = EVENTS;
window.frame = t => { g.clearRect(0, 0, W, H); S.frame(t * K); return out.toDataURL('image/png').split(',')[1]; };
document.fonts.load(`900 60px ${FONT}`).then(() => { document.title = 'done'; });
