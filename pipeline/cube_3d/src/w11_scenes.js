// ═════════ 11주차: 구슬 꿰기(11-1) · 엽전 따먹기(11-2) ═════════
// 김유천 대리님 카톡(2026-12-07) 영상 8개 받아쓰기 기준. 화면 글씨는 받아쓰기 내용만 쓴다("없는건 만들지마").
// 장면 131~134 → videos/11-1/1~4 (소개·준비물·활동·정리), 141~144 → videos/11-2/1~4 (소개·준비물·활동·정리)
// 대리님 요청: 구슬 상자는 배달 용기 대신 깔끔한 상자로 / 엽전은 이기고 지는 모습을 그림으로 확실히.
const fin = (t, T) => { fade(1 - clamp(t / 0.4)); fade(clamp((t - (T - 0.5)) / 0.5)); };
function counter(text, a, x = W - 230, y = 200) { pill(text, x, y, a, { size: 64, bg: '#1f2a37' }); }
function labelAt(v, text, a, opt = {}) { if (a <= 0) return; const [x, y] = proj(v); pill(text, x, y + (opt.dy || 0), a, { size: opt.size || 40, bg: opt.bg || '#1f2a37', color: opt.color }); }
let SEED = 11; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };

// ───────── 구슬 블록 ─────────
const BK_C = ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#8e24aa', '#eceff1', '#fb8c00'];
const BK_M = BK_C.map(c => mat(c, 0.38));
const HOLE_M = new THREE.MeshBasicMaterial({ color: '#2a2a2a' });
function extrudeY(shape, depth) { const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  geo.translate(0, 0, -depth / 2); geo.rotateX(-Math.PI / 2); return geo; }
const BK_SHAPES = (() => { const star = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 + i / 10 * Math.PI * 2, r = i % 2 ? 0.15 : 0.34; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const tri = new THREE.Shape(); [0, 1, 2, 3].forEach(i => { const a = Math.PI / 2 + i / 3 * Math.PI * 2; i ? tri.lineTo(Math.cos(a) * 0.32, Math.sin(a) * 0.32) : tri.moveTo(Math.cos(a) * 0.32, Math.sin(a) * 0.32); });
  const barrel = new THREE.LatheGeometry([[0.06, -0.26], [0.2, -0.26], [0.29, -0.12], [0.31, 0], [0.29, 0.12], [0.2, 0.26], [0.06, 0.26]].map(([r, y]) => new THREE.Vector2(r, y)), 28);
  return [[new RoundedBoxGeometry(0.48, 0.48, 0.48, 3, 0.07), 0.24], [new THREE.CylinderGeometry(0.26, 0.26, 0.48, 28), 0.24], [new THREE.SphereGeometry(0.3, 28, 20), 0.29],
    [extrudeY(star, 0.24), 0.15], [new THREE.CylinderGeometry(0.29, 0.29, 0.42, 6), 0.21], [barrel, 0.26], [extrudeY(tri, 0.26), 0.16]]; })();
const HOLE_GEO = new THREE.CircleGeometry(0.075, 18);
function makeBlock(i) { const [geo, hh] = BK_SHAPES[i % 7]; const grp = new THREE.Group(); const m = new THREE.Mesh(geo, BK_M[(i * 3 + Math.floor(i / 7)) % 7]); m.castShadow = true; grp.add(m);
  [1, -1].forEach(s => { const h = new THREE.Mesh(HOLE_GEO, HOLE_M); h.rotation.x = -s * Math.PI / 2; h.position.y = s * (hh + 0.035); grp.add(h); });
  grp.userData.hh = hh; scene.add(grp); return grp; }
// 끈 위 방향(접선)으로 블록 세우기
const UPY = V(0, 1, 0);
function alignBlock(b, tangent) { b.quaternion.setFromUnitVectors(UPY, tangent.clone().normalize()); }

// ───────── 상자 (깔끔한 민트색 수납 상자) ─────────
function rrect(w, d, r) { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
const BOX_W = 5.2, BOX_D = 3.8, BOX_H = 1.0;
function makeBox(x, z) { const grp = new THREE.Group(), th = 0.16;
  const wall = rrect(BOX_W, BOX_D, 0.6); wall.holes.push(rrect(BOX_W - 2 * th, BOX_D - 2 * th, 0.6 - th));
  const wg = new THREE.ExtrudeGeometry(wall, { depth: BOX_H, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 }); wg.rotateX(-Math.PI / 2);
  const w = new THREE.Mesh(wg, mat('#5dbfa9', 0.35)); w.castShadow = w.receiveShadow = true; grp.add(w);
  const bg = new THREE.ExtrudeGeometry(rrect(BOX_W - 0.1, BOX_D - 0.1, 0.55), { depth: 0.1, bevelEnabled: false }); bg.rotateX(-Math.PI / 2);
  const b = new THREE.Mesh(bg, mat('#eaf6f2', 0.6)); b.receiveShadow = true; grp.add(b);
  const lip = new THREE.ExtrudeGeometry((() => { const s = rrect(BOX_W + 0.06, BOX_D + 0.06, 0.63); s.holes.push(rrect(BOX_W - 2 * th, BOX_D - 2 * th, 0.6 - th)); return s; })(), { depth: 0.07, bevelEnabled: false });
  lip.rotateX(-Math.PI / 2); const l = new THREE.Mesh(lip, mat('#ffffff', 0.3)); l.position.y = BOX_H + 0.02; grp.add(l);
  grp.position.set(x, 0, z); scene.add(grp); return grp; }
function inBox(box, k) { const c = 7, r = Math.floor(k / c) % 5, q = k % c, lay = Math.floor(k / 35);   // 상자 안 자리 (살짝 흐트러짐)
  return V(box.position.x - 1.95 + q * 0.65 + ((r % 2) ? 0.2 : 0) + Math.sin(k * 7.3) * 0.08, 0.42 + lay * 0.5, box.position.z - 1.3 + r * 0.65 + Math.cos(k * 5.1) * 0.08); }

// ───────── 끈 ─────────
const STR_COL = { orange: '#ff6a3d', black: '#262626', green: '#3fbf5a' };
function makeString(col, rad) { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat(STR_COL[col], 0.6)); m.castShadow = true; m.userData = { rad, col }; scene.add(m);
  const knot = new THREE.Mesh(new THREE.TorusGeometry(rad * 2.2, rad * 0.9, 10, 20), m.material); knot.castShadow = true; scene.add(knot); m.userData.knot = knot; return m; }
function setString(m, pts, closed = false) { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), Math.max(40, pts.length * 6), m.userData.rad, 10, closed);
  const k = m.userData.knot; k.visible = !closed && m.visible; if (!closed) { k.position.copy(pts[0]); k.rotation.set(Math.PI / 2, 0, 0); } }
function strLine(a, b, n = 24, wig = 0.12, ph = 0) { return [...Array(n + 1)].map((_, i) => { const p = a.clone().lerp(b, i / n), d = b.clone().sub(a).normalize();
  p.add(V(-d.z, 0, d.x).multiplyScalar(Math.sin(i / n * Math.PI * 3 + ph) * wig)); return p; }); }
function strLoop(c, rx, rz, n = 30) { return [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2; return V(c.x + Math.cos(a) * rx, c.y, c.z + Math.sin(a) * rz); }); }
const lerpPts = (A, B, p) => A.map((a, i) => a.clone().lerp(B[i], p));

// ═════════ 11-1 구슬 꿰기 ═════════
// 1 소개: 블록들이 나타나고 → 끈에 하나씩 끼워져요
function s131() { setCam(V(0, 13.5, 6.5), V(0, 0, 0.4)); SEED = 3;
  const str = makeString('orange', 0.07); const A = V(-4.6, 0.08, 1.2), B = V(4.6, 0.08, 1.2); setString(str, strLine(A, B, 24, 0.05));
  const blocks = [...Array(14)].map((_, i) => makeBlock(i)), home = blocks.map((_, i) => V(-5.2 + (i % 7) * 1.7 + rnd() * 0.4, 0.3, -2.6 + Math.floor(i / 7) * 1.4 + rnd() * 0.3));
  const P0 = 1.0, K0 = 6.2, KD = 1.0, NK = 7, T = 21; blocks.forEach((_, i) => ev(P0 + i * 0.18, 'pop', i)); for (let j = 0; j < NK; j++) ev(K0 + j * KD + 0.75, 'tok', j); ev(K0 + NK * KD + 0.4, 'ding');
  return { T, frame(t) { blocks.forEach((b, i) => { const s = easeOut(clamp((t - P0 - i * 0.18) / 0.35)); b.scale.setScalar(Math.max(0.001, s)); b.visible = s > 0.01;
      if (i < NK) { const p = ez(t, K0 + i * KD, 0.75), slot = V(-2.4 + i * 0.75, 0.31, 1.2); arcMove(b, home[i], slot, p, 1.8);
        if (p > 0) alignBlock(b, V(1, 0, 0).lerp(V(0, 1, 0), 1 - p).normalize()); else b.rotation.set(0, i * 0.7, 0); }
      else { b.position.copy(home[i]); b.rotation.set(0, i * 0.7, 0); } });
    render3D();
    title('구슬 꿰기 활동', win(t, 0.3, 3.4)); title('알록달록한 색깔과 다양한 모양의 블록을', win(t, 3.4, K0 + 0.2));
    title('규칙에 맞춰 끈에 끼워 걸어 보는 활동이에요', win(t, K0 + 0.2, K0 + NK * KD + 0.4)); title("구슬 모양처럼 생겨서 이름이 '구슬 꿰기'예요", win(t, K0 + NK * KD + 0.4, T - 0.4));
    fin(t, T); } }; }
// 2 준비물: 두껍고 긴 끈 2개 · 얇고 짧은 끈 1개 · 블록 담을 상자
function s132() { setCam(V(0, 14, 7.2), V(0, 0, 0.6));
  const S = [['orange', 0.075, V(-6.4, 0.08, -2.6), V(1.6, 0.08, -2.6)], ['black', 0.075, V(-6.4, 0.08, -0.9), V(1.6, 0.08, -0.9)], ['green', 0.04, V(-6.4, 0.05, 0.8), V(-1.6, 0.05, 0.8)]]
    .map(([c, r, a, b], i) => { const m = makeString(c, r); m.userData.pts = strLine(a, b, 26, 0.1, i); return m; });
  const box = makeBox(4.6, 2.6); SEED = 5; const blocks = [...Array(35)].map((_, i) => { const b = makeBlock(i); b.position.copy(inBox(box, i)); b.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); return b; });
  // 준비물은 한꺼번에 나타남(2026-12-08 사용자 요청: 하나씩 말고 한 번에)
  const A0 = 1.0, L0 = A0 + 1.0, H1 = 4.6, H2 = 8.6, W0 = 12.6, W1 = 16.2, T = 20.5; ev(A0, 'whoosh'); ev(A0 + 0.1, 'pop'); ev(L0, 'ding'); [0, 0.35, 0.7].forEach(d => ev(W0 + 0.3 + d, 'tok')); ev(W1, 'pop');
  return { T, frame(t) { const p = ez(t, A0, 0.9); S.forEach(m => { const pts = m.userData.pts, n = Math.max(2, Math.round(pts.length * p)); m.visible = p > 0.01; if (m.visible) setString(m, pts.slice(0, n)); else m.userData.knot.visible = false; });
    const bp = easeOut(clamp((t - A0) / 0.6)); box.scale.setScalar(Math.max(0.001, bp)); box.visible = bp > 0.01; blocks.forEach(b => { b.visible = bp > 0.6; });
    render3D();
    [['두껍고 긴 끈', V(-2.4, 0.2, -2.6)], ['두껍고 긴 끈', V(-2.4, 0.2, -0.9)], ['얇고 짧은 끈', V(-4.0, 0.2, 0.8)]].forEach(([s, v], i) => labelAt(v, s, win(t, L0, T - 0.4), { dy: -48, size: 36, bg: i < 2 ? ACC : '#2e7d4f' }));
    labelAt(V(4.6, BOX_H + 0.6, 1.2), '구슬 블록을 담을 상자', win(t, L0, T - 0.4), { dy: -40, size: 38 });
    // 경고(2026-12-11 사용자 요청): 끈 끝 매듭은 활동을 위해 묶어 둔 것 → 절대 풀지 않기
    const wa = win(t, W0, T - 0.4); if (wa > 0) S.forEach((m, i) => { const [x, y] = proj(m.userData.pts[0]); const k = clamp((t - W0 - 0.3 - i * 0.35) / 0.3); if (k <= 0) return;
      const r = 44 + 6 * Math.sin((t - W0) * 6); g.save(); g.globalAlpha = wa * k; g.lineWidth = 9; g.strokeStyle = '#e53935'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); g.restore(); });
    title('준비물은 두껍고 긴 끈 2개', win(t, 0.3, H1)); title('얇고 짧은 끈 1개, 모두 3개의 끈이 있어요', win(t, H1, H2)); title('구슬 블록을 담을 상자가 있어요', win(t, H2, W0));
    pill('⚠ 끈 끝의 매듭은 활동을 위해 묶어 둔 거예요', W / 2, 86, win(t, W0, W1), { bg: '#e53935' }); pill('⚠ 매듭은 절대 풀지 마세요!', W / 2, 86, win(t, W1, T - 0.4), { bg: '#e53935', size: 66 });
    fin(t, T); } }; }
// 3 활동: 블록을 상자에 쏟기 → 두껍고 긴 끈 준비 → 선생님 말씀 듣고 규칙에 맞는 블록을 찾아 끼우기
function s133() { setCam(V(0, 14, 7.6), V(0, 0, 0.6));
  const box = makeBox(-2.4, -1.6), pouch = makePouch(4.6, -0.6), mouth = V(4.6, 2.8, -0.6); SEED = 9;
  const blocks = [...Array(35)].map((_, i) => { const b = makeBlock(i); b.userData.rot = [rnd() * 3, rnd() * 3, rnd() * 3]; return b; });
  const str = makeString('black', 0.075), SA = V(-5.6, 0.08, 3.2), SB = V(4.6, 0.08, 3.2), spts = strLine(SA, SB, 26, 0.04);
  const D0 = 1.2, DD = 0.09, L0 = D0 + 35 * DD + 1.6, R0 = L0 + 3.4, K0 = R0 + 3.6, KD = 1.6, pick = [4, 11, 23, 2, 17], T = K0 + pick.length * KD + 3.5;
  for (let i = 0; i < 35; i += 3) ev(D0 + i * DD + 0.4, 'tok', i); ev(L0, 'whoosh'); ev(R0, 'pop'); pick.forEach((_, j) => { ev(K0 + j * KD, 'pop', j); ev(K0 + j * KD + 1.0, 'tok', j); }); ev(T - 2.4, 'ding');
  return { T, frame(t) { blocks.forEach((b, i) => { const p = ez(t, D0 + i * DD, 0.55); b.visible = p > 0.01; arcMove(b, mouth, inBox(box, i), p, 1.4); b.rotation.set(...b.userData.rot.map(r => r * (1.5 - 0.5 * p)));
      const j = pick.indexOf(i); if (j >= 0) { const q = ez(t, K0 + j * KD + 0.3, 0.75), slot = V(-4.0 + j * 0.62, 0.32, 3.2);
        if (q > 0) { arcMove(b, inBox(box, i), slot, q, 2.0); alignBlock(b, V(1, 0, 0).lerp(V(0, 1, 0), 1 - q).normalize()); }
        const hl = win(t, K0 + j * KD, K0 + j * KD + 0.6, 0.15); b.children[0].material = hl > 0 ? b.children[0].material.clone() : BK_M[(i * 3 + Math.floor(i / 7)) % 7]; if (hl > 0) b.children[0].material.emissive.set('#ffb070').multiplyScalar(hl * 0.6); } });
    pouch.rotation.z = 0.35 * win(t, D0 - 0.4, L0 - 1.2, 0.5);
    const lp = ez(t, L0, 1.0); str.visible = lp > 0.01; if (str.visible) setString(str, spts.slice(0, Math.max(2, Math.round(spts.length * lp)))); else str.userData.knot.visible = false;
    render3D();
    labelAt(V(-2.4, BOX_H + 0.5, -1.6), '상자', win(t, D0, L0), { dy: -40 }); labelAt(V(0, 0.3, 3.2), '두껍고 긴 끈', win(t, L0 + 0.6, R0 + 0.2), { dy: 56, bg: ACC });
    if (t > R0 && t < K0) { const a = win(t, R0, K0 + 0.4); pill('선생님 말씀', W / 2, 300, a, { size: 52, bg: '#1f2a37' }); }
    title('블록을 상자에 쏟아 주세요', win(t, 0.3, L0)); title('두껍고 긴 끈을 하나 준비해요', win(t, L0, R0)); title('앞에 있는 선생님의 말씀을 잘 듣고', win(t, R0, K0));
    title('규칙에 맞춰 블록을 찾아 끼워 보아요', win(t, K0, T - 0.4)); fin(t, T); } }; }
// 4 정리: 왕관·목걸이·팔찌를 빼서 상자에 → 블록 35개 · 두꺼운 끈 2개 · 얇은 끈 1개 확인 → 주머니에
function s134() { setCam(V(0, 15, 7.8), V(0, 0, 0.6));
  const box = makeBox(-3.6, -2.4), pouch = makePouch(5.6, 0.4), mouth = V(5.6, 2.8, 0.4); SEED = 21;
  const W3 = [['왕관', 'orange', 0.075, V(-4.6, 0.08, 2.6), 1.35, 1.0, 6], ['목걸이', 'black', 0.075, V(-0.6, 0.08, 2.5), 1.6, 1.15, 6], ['팔찌', 'green', 0.045, V(3.0, 0.06, 2.7), 0.85, 0.7, 3]];
  const strs = W3.map(([, c, r, ctr, rx, rz], i) => { const m = makeString(c, r); m.userData.loop = strLoop(ctr, rx, rz, 30); m.userData.line = strLine(V(-6.4, ctr.y, 0.5 + i * 0.9), V(i < 2 ? 1.6 : -1.6, ctr.y, 0.5 + i * 0.9), 29, 0.06, i).slice(0, 30); return m; });
  const blocks = [...Array(35)].map((_, i) => makeBlock(i)); let k = 20; const onStr = [];
  W3.forEach(([, , , ctr, rx, rz, n], s) => { for (let j = 0; j < n; j++) { const a = Math.PI * (0.25 + 0.5 * (j + 0.5) / n) + Math.PI * 0.0, idx = k++;
    onStr.push({ idx, s, pos: V(ctr.x + Math.cos(a) * rx, 0.3, ctr.z + Math.sin(a) * rz), tan: V(-Math.sin(a) * rx, 0, Math.cos(a) * rz) }); } });
  blocks.forEach((b, i) => { b.userData.rot = [rnd() * 3, rnd() * 3, rnd() * 3]; });
  const O0 = 1.2, OD = 0.35, U0 = O0 + 15 * OD + 1.4, C0 = U0 + 2.2, CD = 0.24, S0 = C0 + 35 * CD + 1.0, P0 = S0 + 3.6, T = P0 + 7.5;
  onStr.forEach((o, j) => ev(O0 + j * OD + 0.5, 'tok', j)); ev(U0, 'whoosh'); for (let i = 0; i < 35; i++) ev(C0 + i * CD, 'count', i * 16 / 35); ev(S0, 'pop'); ev(S0 + 1.2, 'pop'); ev(P0, 'whoosh'); ev(P0 + 3.6, 'ding');
  return { T, frame(t) { const pin = ez(t, P0, 2.6);
    blocks.forEach((b, i) => { const o = onStr.find(x => x.idx === i), home = inBox(box, i);
      if (o) { const j = onStr.indexOf(o), p = ez(t, O0 + j * OD, 0.6); arcMove(b, o.pos, home, p, 1.6); if (p < 0.01) alignBlock(b, o.tan); else b.rotation.set(...b.userData.rot.map(r => r * p)); }
      else { b.position.copy(home); b.rotation.set(...b.userData.rot); }
      const ci = Math.floor((t - C0) / CD); b.scale.setScalar(t > C0 && ci >= 0 && ci < 35 && i <= ci ? 1 + 0.25 * win(t, C0 + i * CD - 0.05, C0 + i * CD + 0.2, 0.08) : 1);
      if (pin > 0) { const q = ez(t, P0 + (i % 12) * 0.08, 1.2); if (q > 0) { arcMove(b, home, mouth, q, 2.0); b.visible = q < 0.97; } } else b.visible = true; });
    strs.forEach((m, s) => { const u = ez(t, U0, 1.4); let pts = lerpPts(m.userData.loop, m.userData.line, u);
      if (t > P0 + 1.4) { const q = ez(t, P0 + 1.4 + s * 0.3, 1.2); pts = pts.map(p => { const v = p.clone().lerp(mouth, q); v.y += Math.sin(q * Math.PI) * 1.4; return v; }); m.visible = q < 0.97; }
      setString(m, pts, u < 0.02); m.userData.knot.visible = m.visible && u >= 0.02; });
    render3D();
    W3.forEach(([nm, , , ctr], s) => labelAt(V(ctr.x, 0.3, ctr.z - 1.6), nm, win(t, 0.6, U0), { size: 40, bg: ACC }));
    const ci = Math.min(35, Math.floor((t - C0) / CD) + 1); if (t > C0 && t < S0 + 0.3) counter(`블록 ${ci} / 35`, win(t, C0, S0 + 0.3), W - 300);
    [['두꺼운 끈 2개', V(-2.4, 0.3, 0.5), S0], ['얇은 끈 1개', V(-4.0, 0.3, 2.3), S0 + 1.2]].forEach(([s, v, a]) => labelAt(v, '✔ ' + s, win(t, a, P0 + 1.2), { size: 38, bg: '#2e7d4f', dy: -40 }));
    title('머리에 쓴 왕관, 목에 건 목걸이, 팔에 건 팔찌를', win(t, 0.3, O0 + 3)); title('모두 빼서 상자에 담아 주세요', win(t, O0 + 3, C0));
    title('블록의 개수가 35개가 맞는지', win(t, C0, S0)); title('두꺼운 끈 2개, 얇은 끈 1개도 같이 확인해요', win(t, S0, P0));
    title('개수가 맞다면 나눠 드린 주머니에 담아 정리해요', win(t, P0, T - 0.4)); fin(t, T); } }; }

// ═════════ 11-2 엽전 따먹기 ═════════
const COIN_R = 0.44;
const COIN_TEX = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  const gr = x.createRadialGradient(200, 180, 40, 256, 256, 280); gr.addColorStop(0, '#c9a45c'); gr.addColorStop(1, '#7c5a26'); x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
  x.strokeStyle = 'rgba(60,40,10,.55)'; x.lineWidth = 14; x.beginPath(); x.arc(256, 256, 228, 0, Math.PI * 2); x.stroke(); x.strokeRect(256 - 82, 256 - 82, 164, 164);
  x.fillStyle = 'rgba(55,35,8,.75)'; x.font = `900 120px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  [['常', 256, 108], ['平', 256, 404], ['通', 404, 256], ['寶', 108, 256]].forEach(([s, px, py]) => x.fillText(s, px, py + 6));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(1 / (2 * COIN_R), 1 / (2 * COIN_R)); t.offset.set(0.5, 0.5); return t; })();
const COIN_GEO = (() => { const s = new THREE.Shape(); s.absarc(0, 0, COIN_R, 0, Math.PI * 2, false); const h = new THREE.Path(), q = 0.085; h.moveTo(-q, -q); h.lineTo(q, -q); h.lineTo(q, q); h.lineTo(-q, q); h.lineTo(-q, -q); s.holes.push(h);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 40 }); geo.rotateX(-Math.PI / 2); return geo; })();
const COIN_M = [new THREE.MeshStandardMaterial({ map: COIN_TEX, roughness: 0.45, metalness: 0.55 }), mat('#8a6a32', 0.4, 0.6)];
function makeCoin() { const m = new THREE.Mesh(COIN_GEO, COIN_M); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
// 내 자리(side 0, 아래) / 짝꿍 자리(side 1, 위): 4개씩 줄, 줄은 바깥쪽으로 늘어남
function coinSlot(side, k) { const col = k % 4, row = Math.floor(k / 4), sg = side ? -1 : 1; return V(-1.6 + col * 1.05 + (side ? 0 : 0), 0.04, sg * (1.6 + row * 1.0)); }
// 주사위: 면 순서 +x −x +y −y +z −z = 3 4 1 6 2 5
const DIE_V = [3, 4, 1, 6, 2, 5];
function dieTex(v) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#2fa84f'; x.fillRect(0, 0, 256, 256);
  const P = { 1: [[128, 128]], 2: [[70, 70], [186, 186]], 3: [[64, 64], [128, 128], [192, 192]], 4: [[70, 70], [186, 70], [70, 186], [186, 186]], 5: [[64, 64], [192, 64], [128, 128], [64, 192], [192, 192]], 6: [[70, 58], [186, 58], [70, 128], [186, 128], [70, 198], [186, 198]] }[v];
  x.fillStyle = '#ffffff'; P.forEach(([px, py]) => { x.beginPath(); x.arc(px, py, v === 1 ? 34 : 24, 0, Math.PI * 2); x.fill(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function makeDie() { const m = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.62, 0.62, 3, 0.08), DIE_V.map(v => new THREE.MeshStandardMaterial({ map: dieTex(v), roughness: 0.25, transparent: true, opacity: 0.94 })));
  m.castShadow = true; scene.add(m); return m; }
function dieQuat(v, yaw = 0.3) { return new THREE.Quaternion().setFromAxisAngle(UPY, yaw).multiply(new THREE.Quaternion().setFromUnitVectors(NORM[DIE_V.indexOf(v)], UPY)); }
function rollDie(d, from, to, v, p) { arcMove(d, from, to, easeOut(p), 1.6); d.position.y += 0.31;
  d.quaternion.copy(dieQuat(v)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0.4, 0.7).normalize(), (1 - easeOut(p)) * Math.PI * 5)); }
// 하트 스티커 한 장
const HEART_C = ['#d9dde3', '#1e6fe0', '#1e6fe0', '#e3263a', '#e3263a', '#1f9e4a', '#1f9e4a', '#f2d21b'];
function heartPath(x, cx, cy, s) { x.beginPath(); x.moveTo(cx, cy + s * 0.9); x.bezierCurveTo(cx - s * 1.3, cy, cx - s * 1.0, cy - s * 1.0, cx, cy - s * 0.35); x.bezierCurveTo(cx + s * 1.0, cy - s * 1.0, cx + s * 1.3, cy, cx, cy + s * 0.9); x.closePath(); }
function makeSheet() { const c = document.createElement('canvas'); c.width = 800; c.height = 420; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 800, 420);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { heartPath(x, 70 + k * 94, 70 + r * 94, 40); x.fillStyle = HEART_C[k]; x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 1.36), [0, 0, 0, 0, 0, 0].map((_, i) => i === 2 ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }) : mat('#f4f4f4')));
  m.receiveShadow = true; scene.add(m); return m; }
function sideLabels(t, a, n0, n1, extra = {}) { labelAt(V(-4.6, 0, 2.2), '나', a, { size: 46, bg: ACC }); labelAt(V(-4.6, 0, -2.2), '짝꿍', a, { size: 46, bg: '#3a6fd8' });
  if (n0 != null) labelAt(V(4.8, 0, 2.2), `${n0}개`, a, { size: 46, bg: '#1f2a37' }); if (n1 != null) labelAt(V(4.8, 0, -2.2), `${n1}개`, a, { size: 46, bg: extra.lose ? '#c62828' : '#1f2a37' }); }
// 엽전 주고받기 기록으로 각 엽전 위치 계산. moves = [[시각, 가져가는 쪽, 개수], ...]
function coinGame(coins, moves) { const own = coins.map((_, i) => i < 8 ? 0 : 1); const plan = []; const cnt = [8, 8];
  const slotOf = coins.map((_, i) => i % 8); moves.forEach(([t0, side, n]) => { const from = 1 - side; for (let j = 0; j < n; j++) { const ci = own.findLastIndex((o, i) => o === from && slotOf[i] === cnt[from] - 1);
      plan.push({ ci, t: t0 + j * 0.45, a: coinSlot(from, cnt[from] - 1), b: coinSlot(side, cnt[side]) }); own[ci] = side; slotOf[ci] = cnt[side]; cnt[from]--; cnt[side]++; } });
  return { plan, place(t) { const cn = [0, 0]; coins.forEach((c, i) => { c.position.copy(coinSlot(i < 8 ? 0 : 1, i % 8)); });
    plan.forEach(m => { const p = ez(t, m.t, 0.55); if (p > 0) arcMove(coins[m.ci], m.a, m.b, p, 1.0); }); },
    count(t) { const n = [8, 8]; plan.forEach(m => { if (t >= m.t + 0.55) { const s = coinSlot(0, 0).z * 0; const to = m.b.z > 0 ? 0 : 1; n[to]++; n[1 - to]--; } }); return n; } }; }
// 1 소개
function s141() { setCam(V(0, 13.5, 4.2), V(0, 0, 0.2));
  const coins = [...Array(16)].map(() => makeCoin()), die = makeDie(), G = coinGame(coins, [[11.4, 0, 3]]);
  const P0 = 1.0, R0 = 8.6, T = 20; coins.forEach((_, i) => ev(P0 + i * 0.12, 'tok', i)); ev(R0, 'whoosh'); ev(R0 + 1.2, 'tok'); G.plan.forEach((m, j) => ev(m.t + 0.5, 'count', j + 4)); ev(13.4, 'ding');
  return { T, frame(t) { G.place(t); coins.forEach((c, i) => { const s = easeOut(clamp((t - P0 - i * 0.12) / 0.3)); c.scale.setScalar(Math.max(0.001, s)); });
    die.visible = t > R0 - 0.05; rollDie(die, V(-3.4, 0, 0.6), V(3.4, 0, 0), 3, clamp((t - R0) / 1.3));
    render3D(); const n = G.count(t); sideLabels(t, win(t, P0, T - 0.4), n[0], n[1]);
    if (t > R0 + 1.3) { const [x, y] = proj(V(3.4, 0.8, 0)); pill('3', x, y - 50, win(t, R0 + 1.3, 13.6), { size: 64, bg: '#2fa84f' }); }
    title('엽전 따먹기 활동', win(t, 0.3, 3.4)); title('2명씩 짝꿍이 되어 엽전을 내 앞에 펼쳐 놓고', win(t, 3.4, R0));
    title('서로 번갈아 주사위를 굴려', win(t, R0, R0 + 2.6)); title('나온 숫자만큼 짝꿍의 엽전을 가져오는 활동이에요', win(t, R0 + 2.6, T - 0.4)); fin(t, T); } }; }
// 2 준비물: 한 사람당 엽전 8개 · 짝꿍 두 분이 주사위 1개와 스티커 1장
function s142() { setCam(V(0, 12.5, 4.6), V(0, 0, 0.3));
  const coins = [...Array(8)].map(() => makeCoin()), die = makeDie(), sheet = makeSheet();
  // 준비물은 한꺼번에 나타남(2026-12-08 사용자 요청)
  const A0 = 1.0, H1 = 5.0, T = 11; ev(A0, 'pop'); ev(A0 + 0.5, 'ding');
  return { T, frame(t) { const p = ez(t, A0, 0.5); coins.forEach((c, i) => { c.visible = p > 0.01; c.position.set(-1.6 + (i % 4) * 1.05, 0.04 + 1.5 * (1 - p), 1.4 + Math.floor(i / 4) * 1.0 - 0.5); c.rotation.y = i * 0.6; });
    const dp = easeOut(clamp((t - A0) / 0.4)); die.visible = dp > 0.01; die.scale.setScalar(Math.max(0.001, dp)); die.position.set(2.2, 0.31, -1.6); die.quaternion.copy(dieQuat(1, 0.3));
    sheet.visible = dp > 0.01; sheet.scale.setScalar(Math.max(0.001, dp)); sheet.position.set(-1.2, 0.01, -1.8);
    render3D(); labelAt(V(0, 0.2, 2.4), '엽전 8개', win(t, A0 + 0.5, T - 0.4), { dy: 40, size: 38 });
    labelAt(V(2.2, 0.8, -1.6), '주사위 1개', win(t, A0 + 0.5, T - 0.4), { dy: -44, bg: '#2fa84f' }); labelAt(V(-1.2, 0.2, -2.6), '스티커 1장', win(t, A0 + 0.5, T - 0.4), { dy: -36, bg: '#c2185b' });
    title('준비물은 한 사람당 엽전 8개와', win(t, 0.3, H1)); title('짝꿍 두 분이서 주사위 하나, 그리고 스티커 한 장', win(t, H1, T - 0.4)); fin(t, T); } }; }
// 3 활동: 가위바위보 → 이긴 사람 먼저 굴리기 → 숫자만큼 가져오기 → 한쪽 엽전이 모두 없어지면 끝 → 승리 그림 → 스티커
const ROUNDS = [[0, 3], [1, 2], [0, 4], [1, 1], [0, 4]];   // [굴리는 쪽, 숫자] → 나 16개, 짝꿍 0개
function faceAndHand(t, a, stick) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(31,42,55,.55)'; g.fillRect(0, 0, W, H);
  const cx = 760, cy = 560; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(330, 220, 1260, 700, 40); g.fill();
  g.fillStyle = '#e6e6e6'; [[-150, -120, 90], [0, -175, 100], [150, -120, 90], [-200, -10, 70], [200, -10, 70]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); g.fill(); });
  g.fillStyle = '#ffe6d6'; g.strokeStyle = '#f0c2a8'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, 200, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#3a2a22'; [-70, 70].forEach(dx => { g.beginPath(); g.arc(cx + dx, cy - 10, 14, 0, Math.PI * 2); g.fill(); });
  g.fillStyle = '#ffadb5'; [-110, 110].forEach(dx => { g.beginPath(); g.ellipse(cx + dx, cy + 50, 30, 18, 0, 0, Math.PI * 2); g.fill(); });
  g.strokeStyle = '#e0b090'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy + 10); g.quadraticCurveTo(cx - 16, cy + 46, cx + 4, cy + 50); g.stroke();
  g.strokeStyle = '#d0605a'; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy + 70, 50, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
  const hx = 1300, hy = 620; g.fillStyle = '#ffe0cc'; g.strokeStyle = '#eab89c'; g.lineWidth = 5;   // 손등(손가락 위로)
  [[-75, -150, 34, 150], [-25, -175, 34, 175], [25, -165, 34, 165], [72, -130, 32, 130]].forEach(([dx, dy, w, h]) => { g.beginPath(); g.roundRect(hx + dx - w / 2, hy + dy, w, h, 16); g.fill(); g.stroke(); });
  g.beginPath(); g.roundRect(hx - 100, hy - 30, 200, 210, 50); g.fill(); g.stroke(); g.beginPath(); g.ellipse(hx - 120, hy + 40, 28, 70, -0.6, 0, Math.PI * 2); g.fill(); g.stroke();
  const spots = [['이마', cx, cy - 120], ['코', cx + 4, cy + 30], ['손등', hx, hy + 70]];
  spots.forEach(([s, x, y], i) => { const b = 0.5 + 0.5 * Math.sin(t * 6 + i); g.setLineDash([12, 10]); g.lineWidth = 6; g.strokeStyle = ACC; g.globalAlpha = a * (0.5 + 0.5 * b); g.beginPath(); g.arc(x, y, 46, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); g.globalAlpha = a;
    pill(s, x + (i === 1 ? 140 : 0), y + (i === 1 ? 0 : i === 0 ? -80 : 140), a, { size: 38, bg: ACC }); });
  if (stick > 0) { const [, x1, y1] = spots[0], x0 = 1500, y0 = 260, p = easeOut(stick); const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 120;
    heartPath(g, x, y, 34); g.fillStyle = '#e3263a'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); }
  g.restore(); }
function s143() { setCam(V(0.6, 18.5, 5.0), V(0.6, 0, 0.5));
  const coins = [...Array(16)].map(() => makeCoin()), die = makeDie(), sheet = makeSheet(); sheet.position.set(6.4, 0.01, 0); sheet.scale.setScalar(0.7);
  const R0 = 7.0, RD = 4.8, moves = ROUNDS.map(([s, n], j) => [R0 + j * RD + 1.6, s, n]), G = coinGame(coins, moves), E = R0 + ROUNDS.length * RD + 0.4, WN = E, ST = WN + 9.5, T = ST + 12;
  ev(1.0, 'pop'); ev(3.4, 'pop'); ROUNDS.forEach(([s, n], j) => { ev(R0 + j * RD, 'whoosh'); ev(R0 + j * RD + 1.2, 'tok'); }); G.plan.forEach((m, j) => ev(m.t + 0.5, 'tok', j));
  ev(WN + 0.4, 'ding'); ev(ST + 1.0, 'pop'); ev(ST + 4.6, 'whoosh'); ev(ST + 5.6, 'tok'); ev(ST + 6.0, 'ding');
  return { T, frame(t) { G.place(t); const j = clamp(Math.floor((t - R0) / RD), 0, ROUNDS.length - 1), [side, v] = ROUNDS[j], rp = clamp((t - R0 - j * RD) / 1.2);
    const from = side ? V(-3.0, 0, -0.6) : V(-3.0, 0, 0.6), to = side ? V(2.8, 0, -0.5) : V(2.8, 0, 0.5); die.visible = t > R0 - 0.05; if (t < R0) die.visible = false; else rollDie(die, from, to, v, rp);
    // 승리 그림: 이긴 쪽 엽전이 반짝, 진 쪽 빈자리 점선
    const wa = win(t, WN, ST + 0.2, 0.4); coins.forEach(c => { c.material = COIN_M; }); if (wa > 0) { const k = 0.25 + 0.25 * Math.sin(t * 6); COIN_M[0].emissive.set('#ffcc55').multiplyScalar(k * wa); } else COIN_M[0].emissive.set('#000');
    render3D(); const n = G.count(t);
    if (wa > 0) { outline3D(-0.025, -2.05, 4.4, 2.2, 0.02, wa, t); const [x, y] = proj(V(0, 0, -2.05)); pill('엽전 0개', x, y, wa, { size: 58, bg: '#c62828' });
      const [x2, y2] = proj(V(4.8, 0, 3.9)); pill('승리!', x2, y2, wa, { size: 70, bg: '#f2a100' }); arrow2D(...proj(V(-2.8, 0, -1.6)), ...proj(V(-2.8, 0, 1.6)), wa * 0.9); }
    sideLabels(t, win(t, 0.6, ST), n[0], wa > 0.05 ? null : n[1]);
    if (t > 3.2 && t < R0 + 0.4) { const [x, y] = proj(V(-1.0, 0, 3.0)); pill('먼저!', x + 240, y - 10, win(t, 3.4, R0 + 1.6), { size: 44, bg: '#f2a100' }); }
    if (t > R0 + 1.2) { const [x, y] = proj(die.position.clone().add(V(0, 0.6, 0))); pill(String(v), x, y - 50, win(t - j * RD, R0 + 1.2, R0 + RD - 0.3, 0.2) * (t < E ? 1 : 0), { size: 64, bg: '#2fa84f' }); }
    faceAndHand(t, win(t, ST, T - 0.3, 0.5), clamp((t - ST - 4.6) / 1.0));
    title('가위바위보로 순서를 정하고', win(t, 0.3, 3.3)); title('이긴 사람이 먼저 주사위를 굴려요', win(t, 3.3, R0 + 1.2));
    title('나온 숫자만큼 상대방 어르신의 엽전을 가져와요', win(t, R0 + 1.2, R0 + 2 * RD)); title('한쪽의 엽전이 모두 없어질 때까지 계속해요', win(t, R0 + 2 * RD, E));
    title('엽전을 모두 따 온 사람이 승리해요', win(t, WN, ST)); title('이긴 사람이 진 사람에게 스티커를 하나 떼서', win(t, ST, ST + 4.4)); title('이마나 손등, 코에 하나 붙여 줘요', win(t, ST + 4.4, T - 0.4));
    fin(t, T); } }; }
// 4 정리: 엽전 8개 세어 봉투에 → 꾹 눌러 닫기 → 스티커·주사위는 봉투에 넣지 않고 선생님이 따로 걷어요
function makeZipBag() { const grp = new THREE.Group(); const body = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.12, 3.4, 2, 0.05), new THREE.MeshStandardMaterial({ color: '#e8f1f6', roughness: 0.12, transparent: true, opacity: 0.45 }));
  body.position.y = 0.06; grp.add(body); const zip = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 0.14), mat('#5c8fd6', 0.4)); zip.position.set(0, 0.13, -1.45); grp.add(zip); grp.userData.zip = zip; scene.add(grp); return grp; }
function s144() { setCam(V(0, 12.5, 4.6), V(0, 0, 0.3));
  const coins = [...Array(8)].map(() => makeCoin()), bag = makeZipBag(), die = makeDie(), sheet = makeSheet(); bag.position.set(-2.6, 0, 0.6);
  const home = i => V(1.4 + (i % 4) * 1.05, 0.04, 0.2 + Math.floor(i / 4) * 1.0), inBag = i => V(-3.5 + (i % 4) * 0.62, 0.16 + i * 0.01, 0.2 + Math.floor(i / 4) * 0.8);
  const C0 = 1.2, CD = 0.95, Z0 = C0 + 8 * CD + 0.8, X0 = Z0 + 4.2, Y0 = X0 + 5.2, T = Y0 + 6.5;
  coins.forEach((_, i) => { ev(C0 + i * CD + 0.55, 'count', i + 1); }); ev(Z0 + 0.6, 'tok'); ev(Z0 + 1.6, 'tok'); ev(Z0 + 2.4, 'ding'); ev(X0, 'pop'); ev(Y0, 'whoosh');
  return { T, frame(t) { coins.forEach((c, i) => { const p = ez(t, C0 + i * CD, 0.7); arcMove(c, home(i), inBag(i), p, 1.4); });
    const press = Math.max(win(t, Z0 + 0.4, Z0 + 0.9, 0.2), win(t, Z0 + 1.4, Z0 + 1.9, 0.2)); bag.scale.y = 1 - 0.5 * press; bag.userData.zip.material.color.set(t > Z0 + 1.6 ? '#2f6fc4' : '#5c8fd6');
    const yp = ez(t, Y0, 1.6); die.position.set(3.4 + 7 * yp, 0.31, -1.2); die.quaternion.copy(dieQuat(4, 0.3)); sheet.position.set(5.8 + 7 * yp, 0.01, -1.3);
    render3D(); const n = coins.filter((_, i) => t >= C0 + i * CD + 0.55).length; if (t > C0) counter(`엽전 ${n} / 8`, win(t, C0, Z0 + 2.6), W - 280);
    labelAt(V(-2.6, 0.3, 2.4), '봉투', win(t, 0.6, Z0 + 2.6), { dy: 30 });
    if (press > 0) { const [x, y] = proj(V(-2.6, 0.3, -1.45)); g.save(); g.globalAlpha = press; g.fillStyle = '#f5cca8'; g.strokeStyle = ACC; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y - 40 + 20 * press, 28, 36, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); pill('꾹!', x + 110, y - 60, press, { size: 46, bg: ACC }); }
    if (t > X0 && t < Y0 + 0.4) { const a = win(t, X0, Y0 + 0.3); [V(3.4, 0.3, -1.2), V(5.8, 0.05, -1.3)].forEach(v => { const [dx, dy] = proj(v); g.save(); g.globalAlpha = a; g.strokeStyle = '#c62828'; g.lineWidth = 16; g.lineCap = 'round';
      g.beginPath(); g.moveTo(dx - 60, dy - 60); g.lineTo(dx + 60, dy + 60); g.moveTo(dx + 60, dy - 60); g.lineTo(dx - 60, dy + 60); g.stroke(); g.restore(); }); }
    if (t > Y0) { pill('선생님', W - 170, 560, win(t, Y0 + 0.6, T - 0.4), { size: 50, bg: '#1f2a37' }); }
    title('엽전 8개를 나눠 드린 봉투에 잘 세어 담아 주고', win(t, 0.3, Z0)); title('봉투를 꾹 눌러 주세요', win(t, Z0, X0)); title('그리고 스티커와 주사위는 봉투에 담지 않고', win(t, X0, Y0));
    title('선생님들이 함께 따로 걷어요', win(t, Y0, T - 0.4)); fin(t, T); } }; }

// 미리보기 한 장(대표 장면들)
const SCENES = { 131: s131, 132: s132, 133: s133, 134: s134, 141: s141, 142: s142, 143: s143, 144: s144 };
// 빠르게 재생(2026-12-11 사용자 요청: 영상은 빨리 지나가고 강사가 마지막 화면을 보며 다시 설명). 장면 → 배속
const SPEED = { 142: 1.6, 143: 1.6, 144: 1.6 };
const S = SCENES[SCN](), K = SPEED[SCN] || 1; EVENTS.forEach(e => { e.t = +(e.t / K).toFixed(3); });
window.TOTAL = S.T / K; window.EVENTS = EVENTS;
window.frame = t => { g.clearRect(0, 0, W, H); S.frame(t * K); return out.toDataURL('image/png').split(',')[1]; };
document.fonts.load(`900 60px ${FONT}`).then(() => { document.title = 'done'; });
