// ═════════ 15주차: 요트다이스(15-2) ═════════
// 김유천 대리님 카톡(2026-12-28~29) 영상 7개 받아쓰기 기준. 화면 글씨는 받아쓰기 내용만 쓴다("없는건 만들지마").
// 장면 241~245 → videos/15-2/1~5 (소개·준비물·게임하기(영상 3+4+5)·금메달·정리)
const fin = (t, T) => { fade(1 - clamp(t / 0.4)); fade(clamp((t - (T - 0.5)) / 0.5)); };
function labelAt(v, text, a, opt = {}) { if (a <= 0) return; const [x, y] = proj(v); pill(text, x, y, a, { size: opt.size || 40, bg: opt.bg || '#1f2a37' }); }
table.scale.setScalar(6); table.material.map.repeat.set(18, 18);
const lerpV = (a, b, p) => a.clone().lerp(b, p), shadow = m => { m.castShadow = m.receiveShadow = true; return m; };
const RED = '#e53935';

// ───── 주사위: 1·4는 빨간 점, 나머지는 파란 점(대리님 교구). 마주 보는 면의 합 7 ─────
const DS = 0.86, DV = [3, 4, 1, 6, 2, 5];      // +x −x +y −y +z −z
const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
const DM = DV.map(n => { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#fbfbf8'; q.fillRect(0, 0, 256, 256); q.fillStyle = n === 1 || n === 4 ? '#d81e2c' : '#1b2f9e'; PIP[n].forEach(([x, y]) => { q.beginPath(); q.arc(128 + x * 58, 128 + y * 58, n === 1 ? 40 : 25, 0, 7); q.fill(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.3 }); });
const DG = new RoundedBoxGeometry(DS, DS, DS, 5, 0.13);
function makeDie() { const m = shadow(new THREE.Mesh(DG, DM)); scene.add(m); return m; }
const topQ = (n, yaw) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw).multiply(new THREE.Quaternion().setFromUnitVectors(NORM[DV.indexOf(n)], V(0, 1, 0)));
function setDie(d, n, x, z, yaw, y = DS / 2) { d.visible = true; d.position.set(x, y, z); d.quaternion.copy(topQ(n, yaw)); }

// ───── 주사위 컵(검은 가죽): flip 0 = 엎은 모습, 1 = 입구가 위 ─────
const CH = 3.1, CK = 0.8; function makeCup() { const o = new THREE.Group(), M = new THREE.MeshStandardMaterial({ color: '#3b3b43', roughness: 0.5, side: THREE.DoubleSide });
  const p = [[1.24, 0], [1.36, 0], [1.36, 0.34], [1.27, 0.38], [1.2, 0.9], [1.2, 1.7], [1.27, 2.35], [1.28, 2.62], [1.2, 2.86], [1.02, 3.03], [0.75, 3.1], [0.01, 3.1]].map(a => new THREE.Vector2(...a)); const a = shadow(new THREE.Mesh(new THREE.LatheGeometry(p, 72), M)); a.position.y = -CH / 2; o.add(a);
  const q = [[1.24, 0], [1.12, 0.4], [1.08, 1.6], [1.12, 2.6], [0.95, 2.85], [0.01, 2.88]].map(a => new THREE.Vector2(...a)); const b = new THREE.Mesh(new THREE.LatheGeometry(q, 72), new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: 0.7, side: THREE.DoubleSide })); b.position.y = -CH / 2; b.receiveShadow = true; o.add(b);
  [-0.24, 0.24].forEach(x => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 8, 40), mat('#15151a', 0.6)); r.rotation.x = Math.PI / 2; r.position.set(x, CH / 2 + 0.005, 0); o.add(r); }); scene.add(o); return o; }
function setCup(c, x, z, flip = 0, y = 0) { c.scale.setScalar(CK); c.position.set(x, CH * CK / 2 + y, z); c.rotation.set(flip * Math.PI, 0, 0); }

// ───── 하트 스티커 한 장(8줄 × 6개) ─────
const HC = ['#c9cfdc', '#1f63d6', '#1f63d6', '#e0203a', '#e0203a', '#129a55', '#129a55', '#f2dc1e'];
function heartPath(q, x, y, s) { q.beginPath(); q.moveTo(x, y + s * 0.9); q.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.1, x, y - s * 0.35); q.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); }
const SW = 3.0, SD = 2.2; function makeStickers(x, z, ry = 0, gone = false) { const c = document.createElement('canvas'); c.width = 1200; c.height = 880; const q = c.getContext('2d'); q.fillStyle = '#fdfdfd'; q.fillRect(0, 0, 1200, 880);
  const draw = off => { for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const X = 115 + i * 139, Y = 100 + j * 137; heartPath(q, X, Y, 46); q.fillStyle = off && i === 3 && j === 5 ? '#e8e8e8' : HC[i]; q.fill(); if (!(off && i === 3 && j === 5)) { q.fillStyle = 'rgba(255,255,255,.35)'; q.beginPath(); q.ellipse(X - 20, Y - 16, 12, 8, -0.7, 0, 7); q.fill(); } } }; draw(gone);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const o = new THREE.Group(), m = shadow(new THREE.Mesh(new THREE.BoxGeometry(SW, 0.04, SD), mat('#ffffff', 0.5))); m.position.y = 0.02; o.add(m); const f = new THREE.Mesh(new THREE.PlaneGeometry(SW, SD), new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 })); f.rotation.x = -Math.PI / 2; f.position.y = 0.043; f.receiveShadow = true; o.add(f);
  o.userData.peel = () => { if (o.userData.off) return; o.userData.off = true; draw(true); t.needsUpdate = true; }; o.position.set(x, 0, z); o.rotation.y = ry; scene.add(o); return o; }
function makeHeart(s = 0.3) { const h = new THREE.Shape(); h.moveTo(0, -0.9); h.bezierCurveTo(-1.5, 0.1, -0.8, 1.1, 0, 0.35); h.bezierCurveTo(0.8, 1.1, 1.5, 0.1, 0, -0.9); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(h, { depth: 0.1, bevelEnabled: false, curveSegments: 20 }), new THREE.MeshStandardMaterial({ color: '#ee2440', roughness: 0.4, emissive: '#d01030', emissiveIntensity: 0.45 })); m.scale.setScalar(s); m.castShadow = true; scene.add(m); return m; }

// ───── 짝꿍 어르신 두 분(간단한 인형) ─────
const SK = '#f3cda9'; function makePerson(x, z, col, woman, yaw = 0) { const o = new THREE.Group(), B = mat(col, 0.8), F = mat(SK, 0.6), hair = mat(woman ? '#b9bcc4' : '#d9dbe0', 0.9), dark = mat('#2b2b30', 0.4); const put = (g2, m, X, Y, Z, sx = 1, sy = 1, sz = 1) => { const a = shadow(new THREE.Mesh(g2, m)); a.position.set(X, Y, Z); a.scale.set(sx, sy, sz); o.add(a); return a; }, sp = r => new THREE.SphereGeometry(r, 36, 24);
  put(new THREE.CapsuleGeometry(1.1, 1.0, 12, 36), B, 0, 1.15, 0, 1.12, 1, 0.86); put(new THREE.CylinderGeometry(0.36, 0.42, 0.5, 24), F, 0, 2.75, 0);
  put(sp(0.98), F, 0, 3.72, 0, 1, 1.02, 0.96); [-1, 1].forEach(s => put(sp(0.2), F, s * 0.97, 3.66, 0, 0.6, 1, 0.8));
  if (woman) { for (let i = 0; i < 26; i++) { const u = i * 2.39996, h = 1 - (i + 0.5) / 26 * 1.05, r = Math.sqrt(1 - h * h); const X = Math.cos(u) * r, Z = Math.sin(u) * r; if (Z > 0.35 && h < 0.62) continue; put(sp(0.34), hair, X * 0.92, 3.8 + h * 0.86, Z * 0.88 - 0.08); } }
  else { const c = put(new THREE.SphereGeometry(1.03, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, 0, 3.8, -0.06); c.rotation.x = -0.42; }
  [-1, 1].forEach(s => { put(sp(0.085), dark, s * 0.34, 3.8, 0.88); put(sp(0.17), mat('#f2a08e', 0.8), s * 0.58, 3.48, 0.74, 1, 0.7, 0.35); const b = put(new THREE.TorusGeometry(0.16, 0.028, 8, 20, Math.PI), hair, s * 0.34, 3.98, 0.86, 1, 0.5, 1); b.castShadow = false; });
  if (!woman) { [-1, 1].forEach(s => put(new THREE.TorusGeometry(0.24, 0.028, 10, 32), dark, s * 0.34, 3.79, 0.95)); const br = put(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 8), dark, 0, 3.82, 0.98); br.rotation.z = Math.PI / 2; }
  put(sp(0.1), F, 0, 3.6, 0.97, 1, 0.9, 1); const sm = put(new THREE.TorusGeometry(0.27, 0.038, 10, 30, Math.PI * 0.8), mat('#b6403a', 0.5), 0, 3.5, 0.87); sm.rotation.z = Math.PI + Math.PI * 0.1; sm.castShadow = false;
  o.position.set(x, 0, z); o.rotation.y = yaw; scene.add(o); o.updateMatrixWorld(true);
  const arms = [-1, 1].map(s => { const t = shadow(new THREE.Mesh(new THREE.BufferGeometry(), B)), h = shadow(new THREE.Mesh(sp(0.34), F)), th = shadow(new THREE.Mesh(sp(0.14), F)), w = shadow(new THREE.Mesh(new THREE.BufferGeometry(), F)); scene.add(t, h, th, w); return { s, t, h, th, w }; });
  const rest = s => o.localToWorld(V(s * 1.0, 0.24, 2.1));
  o.userData = { rest, arm(s, target) { const a = arms[s < 0 ? 0 : 1], sh = o.localToWorld(V(s * 1.02, 2.0, 0.1)), h = target || rest(s), mid = sh.clone().lerp(h, 0.5).add(V(s * 0.35, -0.35, 0.1)); mid.y = Math.max(mid.y, 0.45); const cu = new THREE.QuadraticBezierCurve3(sh, mid, h), k = 0.84; const c1 = new THREE.CatmullRomCurve3([...Array(12)].map((_, i) => cu.getPoint(i / 11 * k))), c2 = new THREE.CatmullRomCurve3([...Array(5)].map((_, i) => cu.getPoint(k - 0.03 + i / 4 * (1.03 - k))));
      a.t.geometry.dispose(); a.t.geometry = new THREE.TubeGeometry(c1, 24, 0.36, 16); a.w.geometry.dispose(); a.w.geometry = new THREE.TubeGeometry(c2, 8, 0.2, 14); a.h.position.copy(h); a.h.scale.set(1, 0.72, 1.12); a.th.position.copy(h).add(V(-s * 0.3, 0.02, 0.05)); } };
  o.userData.arm(-1); o.userData.arm(1); return o; }
const handTo = (P, s, target, p) => P.userData.arm(s, lerpV(P.userData.rest(s), target, p));

// ───── 금메달: 빨강·하양·파랑 끈 ─────
function makeMedal() { const o = new THREE.Group(); const c = document.createElement('canvas'); c.width = 96; c.height = 8; const q = c.getContext('2d'); ['#d3202f', '#ffffff', '#2143b5'].forEach((k, i) => { q.fillStyle = k; q.fillRect(i * 32, 0, 32, 8); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const M = new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, side: THREE.DoubleSide });
  [-1, 1].forEach(s => { const L = [V(s * 0.5, 2.78, -0.3), V(s * 0.62, 2.72, 0.2), V(s * 0.5, 2.35, 0.82), V(s * 0.27, 1.9, 1.06), V(0, 1.45, 1.1)], cu = new THREE.CatmullRomCurve3(L), n = 24, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const p = cu.getPoint(i / n), k = 0.15; P.push(p.x - k, p.y - s * 0.0, p.z, p.x + k, p.y, p.z); U.push(0, i / n, 1, i / n); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g2.setIndex(I); g2.computeVertexNormals(); o.add(shadow(new THREE.Mesh(g2, M))); });
  const gold = new THREE.MeshStandardMaterial({ color: '#f5bd1f', roughness: 0.28, metalness: 0.35, emissive: '#7a5200', emissiveIntensity: 0.35 }), d = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 48), gold)); d.rotation.x = Math.PI / 2; d.position.set(0, 1.0, 1.16); o.add(d); const r = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.04, 10, 48), gold); r.position.set(0, 1.0, 1.23); o.add(r);
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 0.12 : 0.29; i ? st.lineTo(Math.cos(a) * R, Math.sin(a) * R) : st.moveTo(Math.cos(a) * R, Math.sin(a) * R); } const sm = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 0.05, bevelEnabled: false }), mat('#ffe07a', 0.35)); sm.position.set(0, 1.0, 1.21); o.add(sm); scene.add(o); return o; }

// ───── 화면 위 2D 표시 ─────
function notes(a, t) { if (a <= 0) return; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; [[300, 350, '♪', RED], [1620, 350, '♫', '#1f63d6'], [850, 240, '♬', '#129a55'], [1075, 245, '♪', ACC]].forEach(([x, y, s, c], i) => { g.globalAlpha = a; g.fillStyle = c; g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineJoin = 'round'; g.font = '900 130px "Segoe UI Symbol"'; const Y = y + Math.sin(t * 5 + i * 1.7) * 26; g.strokeText(s, x, Y); g.fillText(s, x, Y); }); g.restore(); }
function stopBig(a, t) { if (a <= 0) return; g.save(); g.translate(W / 2, 262); const s = 1 + 0.05 * Math.sin(t * 9); g.scale(s, s); pill('그만!', 0, 0, a, { size: 140, bg: RED }); g.restore(); }
function bubble(x, y, em, a, winr) { if (a <= 0) return; const s = easeOut(a); g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#fff'; g.strokeStyle = winr ? ACC : '#c9ced6'; g.lineWidth = winr ? 14 : 8; g.beginPath(); g.arc(0, 0, 105, 0, 7); g.fill(); g.stroke(); g.font = '120px "Segoe UI Emoji"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(em, 0, 8); g.restore(); }
const rattle = (a, b) => { for (let t = a, i = 0; t < b; t += 0.26, i++) ev(t, 'tok', [0, 3, 1, 4, 2][i % 5]); };
const CC = V(0, 0, 0.3), SIDE = V(-2.5, 0, 1.6);          // 컵 자리: 가운데 / 옆

// 한 사람 차례: L 담기 → A~B 흔들기 → O 컵 열기. 주사위는 열 때 [n1, n2]
function turn(t, cup, ds, before, after, L, A, B, O) { const F = L + 2.0, sh = win(t, A, B, 0.25), cx = CC.x + Math.sin(t * 13) * 0.75 * sh, cz = CC.z + Math.cos(t * 9) * 0.3 * sh; let grip = 0;
  const D0 = [[-0.55, 0.6, 0.3], [0.75, 0.25, -0.35]], D1 = [[-0.6, 0.35, 0.35], [0.65, 0.65, -0.3]];
  if (t < F) { const f = ez(t, L, 0.7); setCup(cup, SIDE.x, SIDE.z, f, Math.sin(f * Math.PI) * 0.5); ds.forEach((d, i) => { const p = clamp((t - L - 0.8 - i * 0.4) / 0.6), a = V(D0[i][0], DS / 2, D0[i][1]), b = V(SIDE.x + (i ? 0.25 : -0.3), 0.75, SIDE.z + (i ? 0.2 : -0.15)); setDie(d, before[i], a.x, a.z, D0[i][2]); d.position.lerp(b, p); d.position.y += Math.sin(p * Math.PI) * 3.2; d.rotateY(p * 3); }); }
  else if (t < O) { const f = ez(t, F, 0.9); setCup(cup, SIDE.x + (cx - SIDE.x) * f, SIDE.z + (cz - SIDE.z) * f, 1 - f, Math.sin(f * Math.PI) * 1.4); ds.forEach(d => { d.visible = false; }); grip = f; }
  else { const u = ez(t, O, 0.6), m = ez(t, O + 0.45, 0.8), dn = ez(t, O + 1.15, 0.5); setCup(cup, CC.x + (SIDE.x - CC.x) * m, CC.z + (SIDE.z - CC.z) * m, 0, 2.0 * (u - dn)); ds.forEach((d, i) => setDie(d, after[i], D1[i][0], D1[i][1], D1[i][2])); grip = 1 - ez(t, O + 1.6, 0.5); }
  return { grip, at: cup.position.clone().add(V(0, 1.32, -0.2)) }; }
const evTurn = (L, A, B, O) => { ev(L + 1.35, 'tok', 2); ev(L + 1.75, 'tok', 4); ev(L + 2.8, 'tok', 0); rattle(A, B - 0.2); ev(B, 'ding'); ev(O, 'whoosh'); };

const CW = { p: V(0, 8.5, 12.6), l: V(0, 1.75, -1.2) };
const PX = 3.7, PZ = -3.4, two = (x = PX, z = PZ) => [makePerson(-x, z, '#3f8f8a', true, 0.22), makePerson(x, z, '#4a6fb5', false, -0.22)];

// 1 소개
function s241() { setCam(CW.p, CW.l); const [A, B] = two(), cup = makeCup(), ds = [makeDie(), makeDie()], L = 1.0, S0 = 4.0, S1 = 7.4, O = 8.6, T = 14.5; evTurn(L, S0, S1, O);
  return { T, frame(t) { const r = turn(t, cup, ds, [4, 3], [4, 3], L, S0, S1, O); handTo(A, 1, r.at, r.grip); render3D(); notes(win(t, S0, S1), t); stopBig(win(t, S1, O), t);
    title('2인 1조로 짝꿍을 이루어', win(t, 0.3, 3.4)); title('한 명씩 번갈아 가며 음악에 맞춰 컵을 신나게 흔들다가', win(t, 3.4, S1)); title("'그만!'이라고 외치면 컵을 열어", win(t, S1, O + 1.4)); title('주사위 2개의 합이 크게 나온 사람이 이기는 활동이에요', win(t, O + 1.4, T - 0.4)); fin(t, T); } }; }
// 2 준비물 (한꺼번에)
function s242() { setCam(V(0, 10.2, 9.0), V(0, 0.5, 0.2)); const cup = makeCup(), ds = [makeDie(), makeDie()], st = makeStickers(4.5, 0.2), A0 = 0.8, H1 = 3.6, T = 9.4; ev(A0, 'pop'); ev(A0 + 0.5, 'ding');
  return { T, frame(t) { const s = Math.max(0.001, easeOut(clamp((t - A0) / 0.4))); setCup(cup, -4.6, 0, 0); cup.scale.setScalar(0.98 * s); cup.position.y = CH / 2 * 0.98 * s; [[5, -0.8, 0.4, 0.3], [1, 0.6, 0.1, -0.3]].forEach(([n, x, z, y], i) => { setDie(ds[i], n, x, z, y, DS / 2 * 1.2 * s); ds[i].scale.setScalar(1.2 * s); }); st.scale.setScalar(1.25 * s);
    render3D(); const a = win(t, A0 + 0.5, T - 0.4); labelAt(V(-4.6, 0, 2.7), '컵 1개', a, { bg: ACC, size: 48 }); labelAt(V(-0.1, 0, 2.7), '주사위 2개', a, { size: 48 }); labelAt(V(4.5, 0, 2.7), '스티커 1장', a, { bg: '#c2185b', size: 48 });
    title('두 분이서 함께 사용하는 교구예요', win(t, 0.3, H1)); title('준비물은 컵 1개와 주사위 2개, 스티커 1장이에요', win(t, H1, T - 0.4)); fin(t, T); } }; }
// 3 게임: 가위바위보 → 이긴 사람 → 짝꿍 → 비교 → 스티커
function s243() { const [A, B] = two(), cup = makeCup(), ds = [makeDie(), makeDie()], st = makeStickers(4.9, 1.7, -0.08), ht = makeHeart(0.27);
  const R0 = 1.6, R1 = 4.0, L1 = 6.2, S1 = 9.6, G1 = 17.4, O1 = 19.4, E1 = 21.2, L2 = 25.6, S2 = 29.0, G2 = 32.0, O2 = 33.8, E2 = 35.6, C0 = 38.6, K0 = 42.0, K1 = 45.6, T = 53.0;
  ev(R0, 'pop', 1); ev(R0 + 0.15, 'pop', 3); ev(R1, 'ding'); evTurn(L1, S1, G1, O1); ev(E1, 'ding'); evTurn(L2, S2, G2, O2); ev(E2, 'ding'); ev(C0 + 0.5, 'pop', 2); ev(C0 + 0.9, 'pop', 5); ev(K0 + 0.8, 'whoosh'); ev(K1 + 0.9, 'pop', 4); ev(K1 + 1.3, 'ding');
  const cheek = A.localToWorld(V(0.62, 3.5, 0.84)), src = V(4.9 + (-0.0) - 0.52, 0.06, 1.7 + 0.72);
  return { T, frame(t) { setCam(CW.p, CW.l);
    const one = t < L2; const r = one ? turn(t, cup, ds, [3, 5], [6, 1], L1, S1, G1, O1) : turn(t, cup, ds, [6, 1], [4, 6], L2, S2, G2, O2);
    handTo(A, 1, r.at, one ? r.grip : 0); A.userData.arm(-1); if (t < K0) handTo(B, -1, r.at.clone().add(V(0.3, 0, 0)), one ? 0 : r.grip);
    // 스티커 하나 떼서 볼에 붙이기
    const pk = ez(t, K0 + 0.2, 0.7), mv = ez(t, K1 - 0.6, 1.6), bk = ez(t, K1 + 1.6, 0.9), peel = t > K0 + 0.9; if (peel) st.userData.peel(); ht.visible = peel; const up = V(3.0, 2.4, 0.6), q1 = ez(t, K0 + 0.9, 0.9); ht.position.copy(lerpV(lerpV(src, up, q1), cheek, mv)); ht.position.z += Math.sin(mv * Math.PI) * 1.2; ht.rotation.set(-Math.PI / 2 * (1 - q1), 0.75 * mv, 0); ht.scale.setScalar(0.27 + 0.2 * q1 * (1 - mv));
    if (t >= K0) { const tip = peel ? ht.position.clone().add(V(0.35, -0.12, 0.1)) : src.clone().add(V(0.2, 0.2, 0.1)); handTo(B, -1, tip, pk * (1 - bk)); }
    render3D(); const rp = win(t, R0, L1 - 0.2); if (rp > 0) { const [ax, ay] = proj(V(-1.2, 3.1, -2.6)), [bx, by] = proj(V(1.2, 3.1, -2.6)); bubble(ax, ay, '✊', rp, t > R1); bubble(bx, by, '✌️', rp, false); }
    notes(win(t, S1, G1) + win(t, S2, G2), t); stopBig(win(t, G1, O1) + win(t, G2, O2), t);
    const eq = (s, a) => pill(s, 1055, 970, a, { size: 90, bg: '#1f2a37' }); eq('6 + 1 = 7', win(t, E1, L2 - 1.4)); eq('4 + 6 = 10', win(t, E2, C0 - 0.4));
    const cp = win(t, C0 + 0.5, T - 0.4), cp2 = win(t, C0 + 0.9, T - 0.4); { const [x, y] = proj(A.localToWorld(V(-2.5, 3.5, 0))); pill('7', x, y, cp, { size: 120, bg: '#1f2a37' }); const [u, v] = proj(B.localToWorld(V(2.5, 3.5, 0))); pill('10', u, v, cp2, { size: 120, bg: RED }); }
    title('준비가 되었다면 가위바위보를 통해', win(t, 0.3, 3.2)); title('먼저 활동을 시작할 사람을 정해요', win(t, 3.2, L1)); title('가위바위보를 이긴 사람이 컵 안에 주사위를 담고', win(t, L1, S1)); title('음악이 나오면 컵을 신나게 마구마구 흔들어요', win(t, S1, S1 + 3.4)); title('책상 바닥에 컵을 꼭 붙여 주사위가 빠지지 않게 흔들어요', win(t, S1 + 3.4, G1)); title("앞에서 선생님이 '그만!'이라고 외치면", win(t, G1, O1)); title('컵을 열어 주사위 2개의 합을 더해 나온 숫자를 기억해요', win(t, O1, L2 - 1.4));
    title('다음은 짝꿍 어르신 차례예요', win(t, L2 - 1.4, S2)); title('음악이 나오면 신나게 주사위를 흔들다가', win(t, S2, G2)); title("'그만!'이라고 외치면", win(t, G2, O2)); title('컵을 열어 주사위 2개의 합을 더해요', win(t, O2, C0 - 0.4)); title('짝꿍 어르신과 나온 합을 비교하여', win(t, C0 - 0.4, K0)); title('숫자가 크게 나온 사람이 적게 나온 사람에게', win(t, K0, K1)); title('스티커 하나를 떼서 손등이나 손목 또는 얼굴에 붙여 주어요', win(t, K1, T - 0.4)); fin(t, T); } }; }
// 4 금메달 서로 걸어 주기
function s244() { setCam(V(0, 7.6, 11.4), V(0, 2.35, -1.5)); const X = 2.35, [A, B] = two(X, -2.4), mA = makeMedal(), mB = makeMedal(), M0 = 3.6, M1 = 6.6, T = 14.0; ev(M0, 'whoosh'); ev(M0 + 2.2, 'ding'); ev(M1, 'whoosh'); ev(M1 + 2.2, 'ding'); ev(M1 + 3.2, 'pop', 4);
  [mA, mB].forEach((m, i) => { const h = makeHeart(0.2); m.userData.h = h; h.visible = false; });
  // P가 Q의 목에 메달을 걸어 줌
  const give = (m, Q, P, s, t, t0) => { const a = ez(t, t0, 1.1), b = ez(t, t0 + 1.2, 0.9), r = ez(t, t0 + 2.5, 0.8); m.visible = t > t0 - 0.1; const k = Math.max(0.001, easeOut(clamp((t - t0 + 0.1) / 0.4))), end = Q.position.clone(), top = end.clone().add(V(0, 2.0, 1.2)), st = end.clone().lerp(P.position, 0.5).add(V(0, 0.2, 2.6)); m.position.copy(lerpV(lerpV(st, top, a), end, b)); m.rotation.y = Q.rotation.y; m.scale.setScalar(k); m.updateMatrixWorld(true);
    const on = clamp((t - t0) / 0.4) * (1 - r); if (on > 0) { const h1 = m.localToWorld(V(s * 0.62, 2.45, 0.75)); handTo(P, s * -1, h1, on); return true; } return false; };
  return { T, frame(t) { A.userData.arm(1); A.userData.arm(-1); B.userData.arm(1); B.userData.arm(-1); give(mB, B, A, -1, t, M0); give(mA, A, B, 1, t, M1);
    render3D(); const z = win(t, M1 + 3.2, T - 0.4); if (z > 0) { g.save(); g.globalAlpha = z; g.fillStyle = '#e0203a'; [[W / 2, 330, 46], [W / 2 - 75, 255, 26], [W / 2 + 80, 250, 30]].forEach(([x, y, s], i) => { heartPath(g, x, y + Math.sin(t * 4 + i) * 10, s); g.fill(); }); g.restore(); }
    title('서로가 함께 웃으며 즐겁게 활동에 임했다는 의미로', win(t, 0.3, M0)); title('금메달을 서로의 목에 걸어 주며', win(t, M0, M1 + 3.0)); title('따뜻하게 격려해 주는 시간을 가져요', win(t, M1 + 3.0, T - 0.4)); fin(t, T); } }; }
// 5 정리
function s245() { setCam(V(0.1, 12.6, 5.6), V(0.1, 0.4, 0.1)); const cup = makeCup(), ds = [makeDie(), makeDie()], st = makeStickers(5.2, 0.6), A0 = 1.0, D0 = 3.6, T = 9.6; ev(A0, 'whoosh'); ev(D0 + 0.7, 'tok', 2); ev(D0 + 1.5, 'tok', 4); ev(D0 + 2.1, 'ding');
  return { T, frame(t) { const m = ez(t, A0, 1.1); st.position.x = 5.2 - 2.3 * m; st.scale.setScalar(1.2); const f = ez(t, A0 + 0.8, 0.8); setCup(cup, -1.7, 0.2, f, Math.sin(f * Math.PI) * 0.7); ds.forEach((d, i) => { const p = clamp((t - D0 - i * 0.8) / 0.7), a = V(i ? -4.0 : -5.2, DS / 2, i ? 0.4 : 0.9), b = V(-1.7 + (i ? 0.36 : -0.4), i ? 1.35 : 1.25, i ? 0.3 : -0.1); setDie(d, i ? 6 : 1, a.x, a.z, i ? 0.3 : -0.3); d.position.lerp(b, p); d.position.y += Math.sin(p * Math.PI) * 3.3; });
    render3D(); title('활동을 마무리할 땐 스티커 1장과', win(t, 0.3, D0 - 0.3)); title('컵 안에 주사위 2개를 담아 걷어요', win(t, D0 - 0.3, T - 0.4)); fin(t, T); } }; }

const SCENES = { 241: s241, 242: s242, 243: s243, 244: s244, 245: s245 };
// 모든 장면 1.6배 빠르게(렌더할 때 적용). speed_up.py에서는 15-2를 뺀다.
const S = SCENES[SCN](), K = 1.6; EVENTS.forEach(e => { e.t = +(e.t / K).toFixed(3); }); EVENTS.sort((a, b) => a.t - b.t);
window.TOTAL = S.T / K; window.EVENTS = EVENTS;
window.frame = t => { g.clearRect(0, 0, W, H); S.frame(t * K); return out.toDataURL('image/png').split(',')[1]; };
document.fonts.load(`900 60px ${FONT}`).then(() => { document.title = 'done'; });
