// ═════════ 12주차: 의자 쌓기(12-1) · 색깔대칭 폼폼이(12-2) ═════════
// 김유천 대리님 카톡(2026-12-14) 영상 20개 받아쓰기 기준. 화면 글씨는 받아쓰기 내용만 쓴다("없는건 만들지마").
// 장면 151~157 → videos/12-1/1~7 (소개·준비물·깔고 쌓기·3단·4단·높이 쌓기·정리)
// 장면 161~167 → videos/12-2/1~7 (소개·준비물·나비·무지개 구름다리·꽃·뱀·정리)
// 대표님 의견(12/14): 동작별로 쪼개지 말고 활동 하나를 한 번에 보여 주는 방식.
const fin = (t, T) => { fade(1 - clamp(t / 0.4)); fade(clamp((t - (T - 0.5)) / 0.5)); };
function counter(text, a, x = W - 230, y = 200) { pill(text, x, y, a, { size: 64, bg: '#1f2a37' }); }
function labelAt(v, text, a, opt = {}) { if (a <= 0) return; const [x, y] = proj(v); pill(text, x, y + (opt.dy || 0), a, { size: opt.size || 40, bg: opt.bg || '#1f2a37', color: opt.color }); }
function warn(text, a, size = 54) { pill(text, W / 2, 86, a, { bg: '#e53935', size }); }
let SEED = 12; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };
const UPY = V(0, 1, 0);
table.scale.setScalar(6); table.material.map.repeat.set(18, 18);
function rrect(w, d, r) { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
// 네모난 상자(벽 + 바닥). col 벽 색, inner 바닥 색
function makeTray(x, z, w, d, h, col, inner) { const grp = new THREE.Group(), th = 0.12;
  const wall = rrect(w, d, 0.35); wall.holes.push(rrect(w - 2 * th, d - 2 * th, 0.35 - th));
  const wg = new THREE.ExtrudeGeometry(wall, { depth: h, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }); wg.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(wg, mat(col, 0.7)); m.castShadow = m.receiveShadow = true; grp.add(m);
  const bg = new THREE.ExtrudeGeometry(rrect(w - 0.06, d - 0.06, 0.33), { depth: 0.06, bevelEnabled: false }); bg.rotateX(-Math.PI / 2);
  const b = new THREE.Mesh(bg, mat(inner, 0.8)); b.receiveShadow = true; grp.add(b); grp.position.set(x, 0, z); scene.add(grp); return grp; }

// ═════════ 12-1 의자 쌓기 ═════════
const CH_C = { red: '#e0262b', blue: '#3a3fb0', orange: '#ff9a1a' };
const CH_NAME = { red: '빨간색', blue: '파란색', orange: '주황색' };
const CH_M = Object.fromEntries(Object.entries(CH_C).map(([k, c]) => [k, mat(c, 0.35)]));
// 의자 하나(원점 = 바닥 가운데). 다리 0~0.55, 앉는 판 0.55~0.63, 등받이는 뒤쪽(-z) 0.63~1.25
const LEG = 0.55, SEAT = 0.08, BACK = 0.62, CW = 0.86;
const CHAIR_GEOS = (() => { const L = [];
  const box = (w, h, d, x, y, z) => { const g2 = new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.3); g2.translate(x, y, z); L.push(g2); };
  const e = CW / 2 - 0.05; [[-e, -e], [e, -e], [-e, e], [e, e]].forEach(([x, z]) => box(0.08, LEG, 0.08, x, LEG / 2, z));
  box(CW, SEAT, CW, 0, LEG + SEAT / 2, 0);
  [-e, e].forEach(x => box(0.08, BACK, 0.08, x, LEG + SEAT + BACK / 2, -e));
  [0.3, 0.62].forEach(f => box(CW - 0.1, 0.09, 0.07, 0, LEG + SEAT + BACK * f, -e)); box(CW, 0.1, 0.09, 0, LEG + SEAT + BACK - 0.04, -e);
  box(CW - 0.2, 0.06, 0.06, 0, 0.18, -e); box(CW - 0.2, 0.06, 0.06, 0, 0.18, e);       // 다리 사이 가로대
  return L; })();
function makeChair(col) { const grp = new THREE.Group(); CHAIR_GEOS.forEach(g2 => { const m = new THREE.Mesh(g2, CH_M[col]); m.castShadow = m.receiveShadow = true; grp.add(m); });
  grp.userData.col = col; scene.add(grp); return grp; }
// 탑의 k번째 층 자세(2026-12-28 대리님 수정 요청): 홀수 층은 뒤집어서 앉는 판(엉덩이 닿는 부분)끼리 포개고 등받이가 앞으로 내려온다.
// 그다음 짝수 층은 뒤집힌 의자의 다리 위에 가볍게 올라앉는다. 두 층마다 높이 0.71, 다리끼리 안 겹치게 앞으로 조금씩 비켜 놓음.
const TOP = LEG + SEAT + BACK, STEP = LEG + 2 * SEAT;                 // 1.25, 0.71
function towerPose(k, yaw = 0) { const pair = Math.floor(k / 2), base = pair * STEP, z = pair * 0.2;
  if (k % 2 === 0) return { pos: V(0, base, z), flip: false, yaw }; return { pos: V(0, base + STEP + LEG, z + 0.1), flip: true, yaw }; }
function poseChair(c, pose, at = V(0, 0, 0)) { c.position.copy(pose.pos).add(at); c.rotation.set(pose.flip ? Math.PI : 0, pose.yaw || 0, 0, 'YXZ'); }
// 의자를 from 자세에서 to 자세로 옮김(뒤집힐 때는 공중에서 돌아감)
function moveChair(c, fromPos, toPose, at, p, h = 2.2) { const q = ease(p); const dest = toPose.pos.clone().add(at);
  c.position.copy(fromPos).lerp(dest, q); c.position.y += Math.sin(q * Math.PI) * h; c.rotation.set((toPose.flip ? Math.PI : 0) * clamp(q * 1.25), (toPose.yaw || 0), 0, 'YXZ'); }
// 줄 맞춰 놓는 자리
const rowX = (i, n = 8, sp = 1.0) => (i - (n - 1) / 2) * sp;
// 상자(의자 담는 하얀 통)
function chairBin(x, z) { return makeTray(x, z, 3.6, 2.6, 1.3, '#f2f2f2', '#e2e2e2'); }

// 1 소개: 빨강 줄 → 파랑 뒤집어 → 주황 반듯하게, 의자 탑 8개(완성 모습)
function s151() { setCam(V(3.4, 4.6, 8.2), V(0.1, 0.85, 0));
  const cols = ['red', 'blue', 'orange']; const ch = []; cols.forEach((c, k) => { for (let i = 0; i < 8; i++) ch.push({ c: makeChair(c), k, i }); });
  const S0 = 1.0, SD = 0.09, T = 13; ch.forEach((o, j) => ev(S0 + j * SD + 0.3, 'tok', j % 8)); ev(S0 + 24 * SD + 0.6, 'ding');
  return { T, frame(t) { ch.forEach((o, j) => { const p = ez(t, S0 + j * SD, 0.45), pose = towerPose(o.k); const at = V(rowX(o.i), 0, 0);
      o.c.visible = p > 0.01; moveChair(o.c, pose.pos.clone().add(at).add(V(0, 3, 0)), pose, at, p, 0); });
    render3D();
    title('알록달록한 색깔의 의자를', win(t, 0.3, 5.2)); title('순서와 규칙에 맞게 깔아 보거나 높이 쌓아 보는 활동이에요', win(t, 5.2, T - 0.4, 0.3)); fin(t, T); } }; }
// 2 준비물: 빨강 8 · 파랑 8 · 주황 8 = 24개 + 상자 (한꺼번에)
function s152() { setCam(V(-0.6, 10.8, 12.6), V(-0.6, 0.4, 0.4));
  const cols = ['red', 'blue', 'orange']; const ch = []; cols.forEach((c, k) => { for (let i = 0; i < 8; i++) { const m = makeChair(c); ch.push({ m, k, i }); } });
  const bin = chairBin(6.4, -0.4);
  const A0 = 1.0, H1 = 6.0, T = 12; ev(A0, 'pop'); ev(A0 + 0.5, 'ding');
  return { T, frame(t) { const p = ez(t, A0, 0.5);
    ch.forEach(o => { o.m.visible = p > 0.01; o.m.position.set(-5.2 + o.i * 0.95, 1.5 * (1 - p), -2.2 + o.k * 2.0); o.m.rotation.set(0, 0, 0); });
    bin.visible = p > 0.01; bin.scale.setScalar(Math.max(0.001, easeOut(clamp((t - A0) / 0.4))));
    render3D();
    cols.forEach((c, k) => labelAt(V(-7.4, 0.4, -2.2 + k * 2.0), `${CH_NAME[c]} 8개`, win(t, A0 + 0.5, T - 0.4), { size: 38, bg: CH_C[c] }));
    labelAt(V(6.4, 1.4, -0.4), '의자를 담을 상자', win(t, A0 + 0.5, T - 0.4), { dy: -50, size: 36 });
    counter('총 24개', win(t, H1, T - 0.4), W - 230, 220);
    title('준비물은 빨간색 의자 8개, 파란색 의자 8개, 주황색 의자 8개', win(t, 0.3, H1)); title('총 24개 의자와 의자를 담을 상자예요', win(t, H1, T - 0.4)); fin(t, T); } }; }
// 3 깔고 쌓기: 빨강 8개 촘촘히 한 줄 → 파랑을 거꾸로 뒤집어 위에 8개 → 주황 8개 반듯하게 제일 위에
function s153() { setCam(V(3.4, 4.8, 8.4), V(0.1, 0.9, 0.2));
  const cols = ['red', 'blue', 'orange'], ch = cols.map((c, k) => [...Array(8)].map((_, i) => makeChair(c)));
  const home = (k, i) => V(-6.5 + (i % 4) * 0.2 + k * 0.1, 0, 3.6 - k * 0.5);
  const R0 = 1.0, RD = 0.55, B0 = R0 + 8 * RD + 2.6, O0 = B0 + 8 * RD + 2.8, T = O0 + 8 * RD + 4.0;
  [R0, B0, O0].forEach((a, k) => { for (let i = 0; i < 8; i++) ev(a + i * RD + 0.42, 'tok', i); ev(a + 8 * RD + 0.2, k === 2 ? 'ding' : 'pop'); });
  return { T, frame(t) { [R0, B0, O0].forEach((a, k) => ch[k].forEach((c, i) => { const p = ez(t, a + i * RD, 0.5), pose = towerPose(k), at = V(rowX(i), 0, 0);
      if (p <= 0) { c.visible = false; return; } c.visible = true; moveChair(c, home(k, i).add(V(0, 0.6, 0)), pose, at, p, 2.4); }));
    render3D();
    const fl = win(t, B0, B0 + 8 * RD + 0.6); if (fl > 0) { const i = clamp(Math.floor((t - B0) / RD), 0, 7); labelAt(V(rowX(i), 2.5, 0), '거꾸로 뒤집어', fl, { size: 38, bg: CH_C.blue }); }
    title('먼저 빨간색 의자 8개를 촘촘히 붙여 길게 쭉 놓아요', win(t, 0.3, B0)); title('파란색 의자를 거꾸로 뒤집어 엉덩이 닿는 부분끼리 포개어 올려요', win(t, B0, O0));
    title('주황색 의자는 파란색 의자 위에 반듯하게, 가볍게 톡 올려놓아요', win(t, O0, T - 0.4)); fin(t, T); } }; }
// 4 3단 쌓기: 주황 펼쳐 놓기 → 파랑 뒤집어 포개기(가장 중요) → 빨강 위에 → 3단 완성 → 똑같이 8세트
function s154() { setCam(V(0, 6.0, 9.0), V(0, 1.8, 0));
  const ORD = ['orange', 'blue', 'red'], sets = [...Array(8)].map(() => ORD.map(c => makeChair(c)));
  const O0 = 3.6, B0 = 7.0, P0 = 10.6, R0 = 14.6, D0 = 18.0, M0 = 21.0, MD = 0.32, E0 = M0 + 21 * MD + 1.8, T = E0 + 5.5;
  ev(O0 + 0.5, 'tok'); ev(B0 + 0.5, 'whoosh'); ev(B0 + 0.9, 'tok'); ev(P0, 'pop'); ev(R0 + 0.5, 'tok'); ev(D0, 'ding'); for (let j = 0; j < 21; j++) ev(M0 + j * MD + 0.4, 'tok', j % 8); ev(E0, 'ding');
  const cam0 = { p: V(2.0, 3.6, 4.9), l: V(-0.5, 1.25, 0.1) }, cam1 = { p: V(3.4, 4.8, 8.4), l: V(0.1, 0.9, 0) };
  return { T, frame(t) { const cz = ez(t, M0 - 1.2, 1.4); setCam(cam0.p.clone().lerp(cam1.p, cz), cam0.l.clone().lerp(cam1.l, cz));
    sets.forEach((s, i) => s.forEach((c, k) => { const at = V(rowX(i), 0, 0), pose = towerPose(k);
      const a = i === 3 ? [O0, B0, R0][k] : M0 + ((i > 3 ? i - 1 : i) * 3 + k) * MD; const p = ez(t, a, 0.6);
      if (p <= 0) { c.visible = false; return; } c.visible = true; moveChair(c, at.clone().add(V(k === 1 ? 2.2 : -2.2, 0.6, 3.0)), pose, at, p, 2.0); }));
    render3D();
    const c3 = V(rowX(3), 0, 0); labelAt(c3.clone().add(V(0, 2.45, 0)), '거꾸로 뒤집어서', win(t, B0, R0), { size: 40, bg: CH_C.blue });
    if (t > D0 && t < M0) labelAt(c3.clone().add(V(0, 2.5, 0)), '3단 의자 완성!', win(t, D0, M0), { size: 44, bg: ACC });
    title('선생님이 말씀하시는 색깔의 의자를 규칙과 순서에 맞춰 차곡차곡 쌓아요', win(t, 0.3, O0), 0.3); title('먼저 주황색 의자 하나를 앞에 펼쳐 놓고', win(t, O0, B0));
    title('파란색 의자를 뒤집어서 엉덩이 닿는 부분끼리 포개어요', win(t, B0, P0)); warn('⚠ 파란색 의자는 반드시 뒤집어서 놓아요!', win(t, P0, R0));
    title('마지막은 빨간색 의자를 파란색 의자 위에 가볍게 톡 올려놓아요', win(t, R0, D0)); title('이렇게 3단 의자가 완성돼요', win(t, D0, M0));
    title('이 모양을 보고 가지고 있는 의자를 전부 바닥에 놓고 똑같이 만들어요', win(t, M0, E0)); title('색깔 3개가 한 세트씩, 총 8개의 세트가 완성돼요', win(t, E0, T - 0.4));
    if (t > E0) counter('8세트', win(t, E0, T - 0.4), W - 200, 220); fin(t, T); } }; }
// 5 4단 쌓기: 파랑 → 빨강 뒤집어 → 주황 반듯하게 → 파랑 뒤집어 → 4개 세트
function s155() { const ORD = ['blue', 'red', 'orange', 'blue'], sets = [...Array(4)].map(() => ORD.map(c => makeChair(c)));
  const X = i => (i - 1.5) * 1.9;
  const A = [3.0, 6.0, 9.6, 13.2], D0 = 16.6, M0 = 19.4, MD = 0.34, E0 = M0 + 12 * MD + 1.8, T = E0 + 5.0;
  A.forEach((a, k) => { ev(a + 0.55, 'tok'); if (k % 2) ev(a + 0.2, 'whoosh'); }); ev(D0, 'ding'); for (let j = 0; j < 12; j++) ev(M0 + j * MD + 0.45, 'tok', j % 8); ev(E0, 'ding');
  const cam0 = { p: V(2.0, 3.8, 5.2), l: V(-0.95, 1.35, 0.1) }, cam1 = { p: V(3.8, 5.0, 8.2), l: V(0.1, 1.1, 0) };
  return { T, frame(t) { const cz = ez(t, M0 - 1.2, 1.4); setCam(cam0.p.clone().lerp(cam1.p, cz), cam0.l.clone().lerp(cam1.l, cz));
    sets.forEach((s, i) => s.forEach((c, k) => { const at = V(X(i), 0, 0), pose = towerPose(k);
      const a = i === 1 ? A[k] : M0 + ((i > 1 ? i - 1 : i) * 4 + k) * MD; const p = ez(t, a, 0.6);
      if (p <= 0) { c.visible = false; return; } c.visible = true; moveChair(c, at.clone().add(V(k % 2 ? 2.0 : -2.0, 0.6, 3.0)), pose, at, p, 2.2); }));
    render3D();
    const c1 = V(X(1), 0, 0); [[1, A[1], A[2]], [3, A[3], D0]].forEach(([k, a, b]) => labelAt(c1.clone().add(V(0, towerPose(k).pos.y + 0.75, 0)), '거꾸로 뒤집어', win(t, a, b), { size: 38, bg: CH_C[ORD[k]] }));
    if (t > D0 && t < M0) labelAt(c1.clone().add(V(0, 2.75, 0)), '4단 의자 탑', win(t, D0, M0), { size: 44, bg: ACC });
    title('다음은 4단 쌓기예요', win(t, 0.3, A[0])); title('맨 처음 파랑, 그 위에 빨강을 뒤집어 놓고', win(t, A[0], A[2]));
    title('그 위에 주황색 의자를 다시 반듯하게 톡 올려놓고', win(t, A[2], A[3])); title('마지막은 다시 파란색 의자를 뒤집어서 4개의 의자 탑을 만들어요', win(t, A[3], M0));
    title('다 만들고 나면 한 세트씩, 총 4개의 세트가 완성돼요', win(t, M0, T - 0.4)); if (t > E0) counter('4세트', win(t, E0, T - 0.4), W - 200, 220); fin(t, T); } }; }
// 6 높이 쌓기: 왼쪽 = 줄 맞춘 높은 탑, 오른쪽 = 뒤죽박죽 높이 쌓기(2026-12-28 대리님 요청: 어르신들이 보고 고르시게 그림 하나 더)
// PILE = 의자 24개를 하나씩 떨어뜨려 실제로 쌓이는 모양을 물리 계산(rapier)으로 구한 자세 [x,y,z,qx,qy,qz,qw]
const PILE = [[-0.988,0,-0.52,0,0.998,0,-0.055],[-0.032,0.019,-0.557,-0.023,-0.085,-0.002,0.996],[1.027,0,-0.519,0,0.747,0,0.665],[-0.968,0,0.478,0,0.747,0,-0.665],[0.036,0.001,0.494,0,0.723,0.001,-0.691],[1.065,0.148,0.461,0.134,0.657,0.12,-0.732],[-0.774,1.337,-0.387,-0.784,-0.588,0.199,-0.014],[1.01,1.272,-0.358,0.217,0.685,0.695,0.038],[-0.433,1.89,0.296,-0.798,-0.001,0.603,0],[-1.636,0.996,0.768,0.15,0.677,-0.582,0.425],[0.041,1.322,-0.083,-0.073,0.783,0.458,-0.414],[0.015,1.559,0.102,-0.359,0.572,-0.193,0.712],[-0.009,1.851,0.169,0.303,0.712,0.382,-0.505],[-0.222,2.282,-0.262,-0.235,0.312,-0.475,-0.789],[-0.14,0.76,2.361,-0.124,-0.335,0.933,-0.045],[0.404,2.621,-0.491,0.785,-0.41,0.144,-0.442],[0.911,2.935,-0.31,-0.798,0.441,-0.294,-0.285],[-0.331,3.454,-0.855,-0.928,-0.024,0.019,-0.372],[0.461,1.095,1.203,0.533,0.084,0.648,0.538],[-0.236,3.024,-0.039,0.176,0.657,0.123,0.722],[-0.111,4.208,-1.012,-0.848,0.092,0.307,-0.422],[0.309,3.183,-1.472,-0.498,0.196,0.757,0.374],[-1.223,0.43,-1.976,0.158,-0.158,-0.689,0.689],[-0.055,4.207,-0.199,-0.099,0.583,-0.166,0.789]];
function s156() { SEED = 7; const mix = () => { const p = []; ['red', 'blue', 'orange'].forEach(c => { for (let i = 0; i < 8; i++) p.push(c); });
    for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; };
  const ch = mix().map(c => makeChair(c)), towers = [V(-5.4, 0, -0.3), V(-3.6, 0, -0.3), V(-1.8, 0, -0.3)], pc = mix().map(c => makeChair(c)), PX0 = V(2.9, 0, 0);
  const home = j => V(-7.2 + (j % 12) * 0.98, 0, 2.6 + Math.floor(j / 12) * 1.0);
  const yaw = ch.map(() => (rnd() - 0.5) * 0.12);
  const S0 = 2.5, SD = 0.42, M0 = S0 + 24 * SD + 1.2, MD = 0.36, T = M0 + 24 * MD + 6.0;
  ch.forEach((_, j) => ev(S0 + j * SD + 0.4, 'tok', j % 10)); pc.forEach((_, j) => ev(M0 + j * MD + 0.4, 'tok', j % 10)); ev(M0 - 0.7, 'pop'); ev(M0 + 24 * MD + 0.6, 'ding');
  table.scale.set(4, 4, 1); table.material.map.wrapS = table.material.map.wrapT = THREE.RepeatWrapping; table.material.map.repeat.multiplyScalar(4); table.material.map.needsUpdate = true;   // 카메라가 낮아 탁자 끝이 보이지 않게
  const cam0 = { p: V(-1.8, 7.0, 12.2), l: V(-1.8, 1.4, 0.6) }, cam1 = { p: V(-0.8, 8.4, 12.6), l: V(-0.8, 2.3, 0) };
  return { T, frame(t) { const cz = ez(t, M0 - 1.4, 1.6); setCam(cam0.p.clone().lerp(cam1.p, cz), cam0.l.clone().lerp(cam1.l, cz));
    ch.forEach((c, j) => { const tw = j % 3, k = Math.floor(j / 3), pose = towerPose(k, yaw[j]), p = ez(t, S0 + j * SD, 0.5);
      if (p <= 0) { c.position.copy(home(j)); c.rotation.set(0, yaw[j] * 6, 0); return; }
      moveChair(c, home(j), pose, towers[tw], p, 2.5); });
    pc.forEach((c, j) => { const a = M0 + j * MD, q = easeOut(clamp((t - a) / 0.45)), P = PILE[j]; c.visible = t > a; if (!c.visible) return;
      c.position.set(P[0], P[1], P[2]).add(PX0); c.position.y += (1 - q) * 2.6; c.quaternion.set(P[3], P[4], P[5], P[6]); });
    render3D();
    title('순서와 규칙에 맞게 깔아 보고 쌓아 보는 연습을 했다면', win(t, 0.3, S0 + 1.5)); title('이제는 순서와 규칙 상관없이 가지고 있는 의자를 전부 높이 쌓아', win(t, S0 + 1.5, S0 + 6.2));
    title('멋있고 높은 의자 탑을 만들어 보아요', win(t, S0 + 6.2, M0)); title('어떻게 의자를 놓아야 할지 생각해 보면서 높이 쌓아 보아요', win(t, M0, M0 + 24 * MD + 0.6));
    title('옆에 있는 사람과 함께 협동해서 해도 좋아요', win(t, M0 + 24 * MD + 0.6, T - 0.4)); fin(t, T); } }; }
// 7 정리: 색깔별로 8개씩 세며 → 나눠 드린 주머니에 담아요
function s157() { setCam(V(0, 11.5, 10.5), V(0, 0.4, 0.6)); SEED = 4;
  const cols = ['red', 'blue', 'orange'], ch = cols.map(c => [...Array(8)].map(() => makeChair(c))); const pouch = makePouch(5.4, 1.4), mouth = V(5.4, 2.8, 1.4);
  const mess = ch.map((r, k) => r.map((_, i) => { const a = (k * 8 + i) / 24 * Math.PI * 2 * 1.7; return [V(-1.6 + Math.cos(a) * (1.2 + (k * 8 + i) * 0.1), 0, 0.6 + Math.sin(a) * (0.8 + (k * 8 + i) * 0.06)), rnd() * 6]; }));
  const grp = (k, i) => V(-5.6 + k * 2.6 + (i % 2) * 1.0, 0, -1.8 + Math.floor(i / 2) * 1.05);
  const C0 = 1.4, CD = 0.36, P0 = C0 + 24 * CD + 1.6, T = P0 + 6.5;
  ch.forEach((r, k) => r.forEach((_, i) => ev(C0 + (k * 8 + i) * CD + 0.35, 'count', i + 1))); ev(P0, 'whoosh'); ev(P0 + 3.2, 'ding');
  return { T, frame(t) { ch.forEach((r, k) => r.forEach((c, i) => { const j = k * 8 + i, p = ez(t, C0 + j * CD, 0.45), [m, ry] = mess[k][i];
      c.position.copy(m).lerp(grp(k, i), p); c.position.y = Math.sin(p * Math.PI) * 1.2; c.rotation.set(0, ry * (1 - p), 0);
      const q = ez(t, P0 + j * 0.09, 1.0); if (q > 0) { arcMove(c, grp(k, i), mouth, q, 2.0); c.visible = q < 0.97; } else c.visible = true; }));
    render3D();
    const j = Math.floor((t - C0) / CD); if (t > C0 && t < P0 + 0.4) { const k = clamp(Math.floor(j / 8), 0, 2), n = clamp(j - k * 8 + 1, 1, 8);
      counter(`${CH_NAME[cols[k]]} ${n} / 8`, win(t, C0, P0 + 0.4), 300, 220); }
    cols.forEach((c, k) => labelAt(grp(k, 6).add(V(0.5, 0, 1.4)), '8개', win(t, C0 + (k * 8 + 8) * CD, P0 + 0.6), { size: 38, bg: CH_C[c] }));
    title('사용한 의자를 색깔별로 8개씩 개수를 세며', win(t, 0.3, P0)); title('나눠 드린 주머니에 담아 정리해요', win(t, P0, T - 0.4)); fin(t, T); } }; }

// ═════════ 12-2 색깔대칭 폼폼이 ═════════
const PP_C = { yellow: '#ffd21f', blue: '#1f6fe0', red: '#ef2a5b', green: '#0fa37f', black: '#1d1d1f' };
const PP_NAME = { green: '초록', black: '검정', red: '빨강', blue: '파랑', yellow: '노랑' };
const ST_C = { yellow: '#f6d33c', blue: '#3567d0', red: '#ee4c6c', green: '#2f8a4f', black: '#222222' };
// 폼폼(털 공): 울퉁불퉁한 구 + 거친 재질
const PP_GEO = (() => { const g2 = new THREE.IcosahedronGeometry(0.27, 4), pa = g2.attributes.position;
  for (let i = 0; i < pa.count; i++) { const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)); const n = 1 + 0.07 * Math.sin(v.x * 61) * Math.sin(v.y * 53) * Math.sin(v.z * 47) + 0.04 * Math.sin(v.x * 140 + v.z * 120);
    v.multiplyScalar(n); pa.setXYZ(i, v.x, v.y, v.z); } g2.computeVertexNormals(); return g2; })();
const PP_M = Object.fromEntries(Object.entries(PP_C).map(([k, c]) => [k, new THREE.MeshStandardMaterial({ color: c, roughness: 1.0 })]));
function makePom(col) { const m = new THREE.Mesh(PP_GEO, PP_M[col]); m.castShadow = true; m.userData.col = col; scene.add(m); return m; }
// 도안 종이(가로 8 × 세로 5.6). 그림은 canvas에 그림: u,v(-4~4, -2.8~2.8) → 픽셀
const BW = 8, BD = 5.6, PX = 200;
function boardTex(draw) { const c = document.createElement('canvas'); c.width = BW * PX; c.height = BD * PX; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); x.save(); x.translate(c.width / 2, c.height / 2); x.scale(PX, PX); draw(x); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function makeBoard(draw, pos = V(0, 0, 0)) { const grp = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(BW + 0.2, 0.05, BD + 0.2, 2, 0.02), mat('#f7f7f7', 0.25)); base.position.y = 0.025; base.receiveShadow = true; base.castShadow = true; grp.add(base);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(BW, BD), new THREE.MeshStandardMaterial({ map: boardTex(draw), roughness: 0.35 })); face.rotation.x = -Math.PI / 2; face.position.y = 0.052; grp.add(face);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 10, 30), mat('#e6e6e6', 0.3)); ring.position.set(-BW / 2 + 0.05, 0.06, -BD / 2 + 0.25); ring.rotation.x = Math.PI / 2; grp.add(ring);
  grp.position.copy(pos); scene.add(grp); return grp; }
const circ = (x, u, v, r, fill) => { x.beginPath(); x.arc(u, v, r, 0, Math.PI * 2); if (fill) { x.fillStyle = fill; x.fill(); } else { x.lineWidth = 0.022; x.strokeStyle = '#8c8c8c'; x.stroke(); } };
const CR = 0.33;   // 칸 반지름
// 나비: 왼쪽 반쪽은 색깔 스티커, 오른쪽은 빈칸
const BF_L = [[-2.9, -2.08, 'yellow'], [-2.19, -1.71, 'yellow'], [-2.56, -1.09, 'blue'], [-1.58, -1.23, 'yellow'], [-1.97, -0.64, 'blue'], [-1.15, -0.67, 'yellow'],
  [-0.62, 0.0, 'red'], [-1.57, 0.56, 'red'], [-0.88, 0.72, 'red'], [-1.18, 1.36, 'red'], [-2.22, 0.94, 'green'], [-1.9, 1.63, 'green']].map(([u, v, c]) => ({ u: u * 0.98, v: v * 0.98 + 0.1, c }));
function drawButterfly(x, done) { x.lineJoin = 'round'; x.lineWidth = 0.17; x.strokeStyle = '#111';
  [-1, 1].forEach(s => { x.save(); x.scale(s, 1);
    x.beginPath(); x.moveTo(-0.25, -0.3); x.bezierCurveTo(-1.2, -2.6, -3.0, -2.95, -3.45, -2.4); x.bezierCurveTo(-3.8, -1.7, -3.1, -0.6, -1.6, -0.25); x.bezierCurveTo(-3.0, 0.1, -3.0, 1.9, -2.2, 2.25); x.bezierCurveTo(-1.4, 2.55, -0.6, 1.6, -0.25, 0.3); x.stroke();
    x.lineWidth = 0.06; x.beginPath(); x.moveTo(-0.08, -0.9); x.quadraticCurveTo(-0.3, -1.9, -0.75, -2.3); x.stroke(); x.lineWidth = 0.17; x.restore(); });
  x.fillStyle = '#111'; x.beginPath(); x.ellipse(0, 0.25, 0.16, 1.5, 0, 0, Math.PI * 2); x.fill();
  BF_L.forEach(o => { circ(x, o.u, o.v, CR, ST_C[o.c]); circ(x, -o.u, o.v, CR, done ? ST_C[o.c] : null); }); }
// 무지개 구름다리: 반지름 3개 띠 + 구름
const RB_L = (() => { const L = [], c = [0, 1.25];
  [97, 113, 129, 145, 161, 177].forEach((a, i) => L.push({ u: c[0] + Math.cos(a / 180 * Math.PI) * 3.0, v: c[1] - Math.sin(a / 180 * Math.PI) * 3.0, c: i < 4 ? 'red' : 'yellow' }));
  [103, 126, 150, 173].forEach(a => L.push({ u: Math.cos(a / 180 * Math.PI) * 2.25, v: c[1] - Math.sin(a / 180 * Math.PI) * 2.25, c: 'green' }));
  [115, 160].forEach(a => L.push({ u: Math.cos(a / 180 * Math.PI) * 1.5, v: c[1] - Math.sin(a / 180 * Math.PI) * 1.5, c: 'black' }));
  [-3.55, -2.85, -2.15, -1.45].forEach(u => L.push({ u, v: 1.95, c: 'blue' })); return L; })();
function drawRainbow(x) { x.lineWidth = 0.035; x.strokeStyle = '#222'; const cy = 1.25;
  [3.45, 2.62, 1.88, 1.12].forEach(r => { x.beginPath(); x.arc(0, cy, r, Math.PI, 0); x.stroke(); });
  x.lineWidth = 0.09; x.beginPath(); x.moveTo(0, cy - 3.45); x.lineTo(0, cy - 1.12); x.stroke(); x.lineWidth = 0.035;
  [-1, 1].forEach(s => { x.save(); x.scale(s, 1); x.fillStyle = '#fff'; [-3.55, -2.85, -2.15, -1.45].forEach(u => { x.beginPath(); x.arc(u, 1.95, 0.42, 0, Math.PI * 2); x.fill(); x.stroke(); }); x.beginPath(); x.rect(-3.9, 1.95, 2.8, 0.45); x.fill(); x.beginPath(); x.moveTo(-3.97, 1.95); x.lineTo(-3.97, 2.4); x.lineTo(-1.03, 2.4); x.lineTo(-1.03, 1.95); x.stroke(); x.restore(); });
  RB_L.forEach(o => { circ(x, o.u, o.v, CR, ST_C[o.c]); circ(x, -o.u, o.v, CR, null); }); }
// 꽃: 가운데 노란 스티커 + 꽃잎 칸 5개, 줄기·잎·풀
const FL_C = [[-1.5, -1.6], [1.5, -1.35], [-2.0, 0.6], [1.35, 0.45]];
const FL_SLOTS = FL_C.flatMap(([u, v]) => [...Array(5)].map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return { u: u + Math.cos(a) * 0.72, v: v + Math.sin(a) * 0.72 }; }));
function drawFlower(x) { x.strokeStyle = '#2b3a55'; x.lineWidth = 0.035; x.lineCap = 'round';
  const stem = (a, b, c, d) => { x.beginPath(); x.moveTo(...a); x.bezierCurveTo(...b, ...c, ...d); x.stroke(); };
  stem([-1.5, -0.85], [-0.6, -0.2], [-0.7, 1.4], [-0.25, 2.5]); stem([1.5, -0.6], [0.9, 0.3], [2.0, 1.4], [1.7, 2.5]); stem([-2.0, 1.35], [-2.1, 1.9], [-1.9, 2.2], [-1.9, 2.5]); stem([1.35, 1.2], [1.1, 1.8], [0.9, 2.2], [0.9, 2.5]);
  const leaf = (u, v, a) => { x.save(); x.translate(u, v); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(0.35, -0.35, 0.8, 0); x.quadraticCurveTo(0.35, 0.3, 0, 0); x.stroke(); x.restore(); };
  leaf(-1.2, -0.6, -0.5); leaf(-0.65, 0.4, 0.3); leaf(1.3, 0.0, 3.4); leaf(-1.9, 1.8, -0.6); leaf(1.0, 1.9, 3.6);
  for (let u = -3.6; u < 3.6; u += 0.35) { x.beginPath(); x.moveTo(u, 2.6); x.lineTo(u + 0.08, 2.32); x.lineTo(u + 0.16, 2.6); x.lineTo(u + 0.25, 2.38); x.stroke(); }
  FL_C.forEach(([u, v]) => circ(x, u, v, 0.27, '#e2b23c')); FL_SLOTS.forEach(o => circ(x, o.u, o.v, CR, null)); }
// 뱀: 구불구불한 길 25칸 (위 7 → 오른쪽 돌기 1 → 가운데 8 → 왼쪽 돌기 1 → 아래 8)
const SN_SLOTS = (() => { const L = []; for (let i = 0; i < 7; i++) L.push({ u: -2.3 + i * 0.75, v: -1.75 }); L.push({ u: 2.9, v: -0.9 });
  for (let i = 0; i < 8; i++) L.push({ u: 2.4 - i * 0.75, v: -0.05 }); L.push({ u: -3.3, v: 0.8 }); for (let i = 0; i < 8; i++) L.push({ u: -2.8 + i * 0.75, v: 1.65 }); return L; })();
function drawSnake(x) { SN_SLOTS.forEach(o => circ(x, o.u, o.v, CR, null));
  x.save(); x.translate(-3.2, -1.8); x.fillStyle = '#f4b860'; x.strokeStyle = '#a0522d'; x.lineWidth = 0.04; x.beginPath(); x.ellipse(0, 0, 0.42, 0.34, -0.3, 0, Math.PI * 2); x.fill(); x.stroke();
  x.fillStyle = '#c0392b'; [[-0.05, -0.1], [0.18, 0.12]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 0.07, 0, Math.PI * 2); x.fill(); });
  x.fillStyle = '#222'; x.beginPath(); x.arc(-0.15, -0.12, 0.045, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#d33'; x.beginPath(); x.moveTo(-0.38, 0.12); x.lineTo(-0.55, 0.22); x.stroke(); x.restore();
  x.save(); x.translate(3.35, 1.75); x.strokeStyle = '#d98b3a'; x.lineWidth = 0.13; x.lineCap = 'round'; x.beginPath(); x.moveTo(-0.3, 0); x.quadraticCurveTo(0.1, 0.2, 0.25, -0.35); x.stroke(); x.restore(); }
// 집게
const TONG_ROLL = -1.0; // 집게를 옆으로 세워 쥠(엄지는 위 다리, 검지·중지는 아래 다리)
function makeTongs() { const grp = new THREE.Group(), m = mat('#f2f2f2', 0.3);
  [-1, 1].forEach(s => { const a = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.05, 1.7, 2, 0.02), m); a.position.set(s * 0.09, 0, 0.85); a.rotation.y = -s * 0.06; a.castShadow = true; grp.add(a); });
  const j = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.07, 0.18, 2, 0.03), m); j.position.set(0, 0, 1.7); grp.add(j); grp.add(makeGripHand()); const outer = new THREE.Group(); grp.rotation.z = TONG_ROLL; outer.add(grp); scene.add(outer); return outer; }
// 집게를 쥔 손(오른손). 손가락 마디·손바닥 살·손톱이 있는 사람 손. 집게 묶음 안에 넣어 같이 움직임
// 손 자체 좌표: 손목 = 원점, 손가락은 -z, 손등은 +y, 엄지는 -x 쪽
const SKIN = '#ebb795';
function makeGripHand() { const hand = new THREE.Group(), sk = mat(SKIN, 0.62), nail = mat('#f4d3c6', 0.35);
  const add = (m) => { m.castShadow = true; hand.add(m); return m; };
  const ball = (p, r, sc = [1, 1, 1]) => { const m = add(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), sk)); m.position.copy(p); m.scale.set(...sc); return m; };
  const bone = (a, b, ra, rb) => { const d = b.clone().sub(a), L = d.length(); const m = add(new THREE.Mesh(new THREE.CylinderGeometry(rb, ra, L, 16, 1, true), sk));
    m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); return m; };
  // 손가락 하나: 시작점, 방향 기준(앞=dir, 손등=up), 마디 길이, 굽힘 각(도), 굵기 → 끝점 반환
  const finger = (base, dir, up, lens, flex, r, isThumb) => { let p = base.clone(), d = dir.clone().normalize(), u = up.clone().normalize(); const side = d.clone().cross(u).normalize();
    let rr = r; ball(p, rr * 1.12, [1, 0.85, 1]);
    lens.forEach((L, i) => { const q = new THREE.Quaternion().setFromAxisAngle(side, -flex[i] * Math.PI / 180); d.applyQuaternion(q); u.applyQuaternion(q);
      const e = p.clone().addScaledVector(d, L), re = rr * (i === lens.length - 1 ? 0.86 : 0.9); bone(p, e, rr, re);
      if (i < lens.length - 1) ball(e, re * 1.07, [1, 0.88, 1]); else { ball(e, re, [1, 0.8, 1.1]);
        const n = add(new THREE.Mesh(new THREE.SphereGeometry(re * 0.78, 14, 10), nail)); n.position.copy(e).addScaledVector(u, re * 0.58).addScaledVector(d, -L * 0.28); n.scale.set(1, 0.32, 1.25);
        n.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, u, d.clone().negate())); }
      p = e; rr = re; });
    return { tip: p, pad: p.clone().addScaledVector(u, -rr * 0.7) }; };
  // 손바닥·손등 살 (겹친 타원으로 둥글게)
  ball(V(0.0, 0.0, -0.5), 0.5, [0.86, 0.36, 1.0]);
  ball(V(0.02, 0.01, -0.86), 0.44, [0.95, 0.36, 0.32]);
  ball(V(-0.22, -0.06, -0.38), 0.3, [0.62, 0.5, 1.0]);   // 엄지 두덩
  ball(V(0.3, -0.03, -0.45), 0.22, [0.6, 0.55, 1.4]);    // 새끼 쪽 두덩
  ball(V(0.0, 0.0, 0.0), 0.3, [1.0, 0.62, 0.9]);         // 손목 이음
  bone(V(0, 0, 0.0), V(0, 0, 0.55), 0.27, 0.26).scale.set(1, 1, 0.68);
  // 네 손가락 (검지는 뻗어 집게를 누르고, 가운데는 받치고, 약지·새끼는 말아 쥠)
  const up = V(0, 1, 0), fw = V(0, 0, -1);
  const idx = finger(V(-0.27, 0.02, -0.98), V(-0.1, -0.05, -1), up, [0.42, 0.25, 0.2], [46, 48, 20], 0.088);
  finger(V(-0.09, 0.04, -1.02), V(-0.02, -0.05, -1), up, [0.46, 0.29, 0.21], [58, 74, 40], 0.09);
  finger(V(0.1, 0.03, -0.98), V(0.05, -0.05, -1), up, [0.43, 0.27, 0.2], [76, 88, 48], 0.084);
  finger(V(0.27, 0.0, -0.88), V(0.12, -0.05, -1), up, [0.34, 0.21, 0.18], [82, 90, 50], 0.072);
  // 엄지: 손바닥 아래쪽에서 앞으로 뻗어 검지 끝과 마주 봄
  const th = finger(V(-0.34, -0.12, -0.32), V(-0.4, -0.9, -1), V(-0.6, 0.75, 0.0), [0.42, 0.3, 0.24], [-14, 4, 4], 0.1);
  // 소매
  const sl = add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 4.0, 24), mat('#8ec5e8', 0.8))); sl.rotation.x = Math.PI / 2; sl.position.set(0, 0, 2.4); sl.scale.set(1.0, 1, 0.82);
  // 손 방향 고정: 손가락은 집게 끝(-z) 쪽으로 비스듬히 아래, 손등은 위. 검지·엄지 사이 가운데를 집게 쥐는 자리에 맞춤
  const f = V(0, -0.5, -1).normalize(), sd = V(1, 0, 0), u2 = sd.clone().cross(f).negate().normalize();
  const bq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(sd, u2, f.clone().negate()));
  const g = new THREE.Group(); g.add(hand); hand.quaternion.copy(bq);
  const mid = th.pad.clone().add(idx.pad).multiplyScalar(0.5).applyQuaternion(bq); hand.position.copy(V(0, 0.03, 0.95)).sub(mid);
  return g; }
// 앞접시(갈색 종이 접시)
const makePlate = (x, z) => makeTray(x, z, 2.6, 1.9, 0.38, '#c9a273', '#d8b88e');
const plateSpot = (pl, k) => V(pl.position.x - 0.85 + (k % 4) * 0.56 + (Math.floor(k / 4) % 2) * 0.2, 0.32 + Math.floor(k / 16) * 0.32, pl.position.z - 0.6 + (Math.floor(k / 4) % 4) * 0.42);
const COLS5 = ['green', 'black', 'red', 'blue', 'yellow'];
const pool25 = () => COLS5.flatMap(c => [c, c, c, c, c]);
const slotV = (o, y = 0.3) => V(o.u, y, o.v);
// 공 하나를 집게로 집어 옮김: p=0~1. 집게 끝이 공을 따라감
function tongsCarry(tg, pom, from, to, p) { const q = ease(p); arcMove(pom, from, to, q, 1.3); tg.position.copy(pom.position).add(V(0.12, 0.05, 0.05)); tg.rotation.set(0.5, -0.5, 0); }
// 공 n개 채우기 공통: slots(목표), cols(색), t0, dt
function fillPlan(poms, plate, slots, t0, dt, startK = 0) { return slots.map((s, j) => ({ m: poms[j], from: plateSpot(plate, startK + j), to: slotV(s), a: t0 + j * dt })); }
function runFill(plan, tg, t, dt) { let act = null; plan.forEach(o => { const p = clamp((t - o.a) / (dt * 0.85)); if (p <= 0) o.m.position.copy(o.from); else if (p >= 1) o.m.position.copy(o.to); else { act = o; } });
  if (act) tongsCarry(tg, act.m, act.from, act.to, clamp((t - act.a) / (dt * 0.85))); else { const last = plan.filter(o => t >= o.a).pop(); tg.position.copy(last ? last.to.clone().add(V(0.6, 0.4, 0.6)) : V(5.4, 0.3, 1.8)); tg.rotation.set(0.3, -0.5, 0); } }
function ppCam() { setCam(V(1.2, 10.5, 5.6), V(1.2, 0, 0.4)); }

// 1 소개: 나비 한쪽 그림 → 반대쪽 같은 자리에 똑같은 색깔 → 완성
function s161() { ppCam(); const board = makeBoard(x => drawButterfly(x, false)), plate = makePlate(5.8, 0.6), tg = makeTongs();
  const poms = BF_L.map(o => makePom(o.c)), plan = fillPlan(poms, plate, BF_L.map(o => ({ u: -o.u, v: o.v })), 6.0, 0.62);
  const T = 6.0 + 12 * 0.62 + 4.5; plan.forEach((o, j) => ev(o.a + 0.5, 'tok', j)); ev(T - 3.6, 'ding');
  return { T, frame(t) { runFill(plan, tg, t, 0.62); render3D();
    const ar = win(t, 2.6, 6.0); if (ar > 0) { const [x0, y0] = proj(V(-1.8, 0.1, -0.3)), [x1, y1] = proj(V(1.8, 0.1, -0.3)); arrow2D(x0, y0, x1, y1, ar); }
    title('한쪽 그림에 놓인 색깔과 위치를 잘 보고', win(t, 0.3, 3.6)); title('반대쪽 빈칸에 똑같은 색깔을', win(t, 3.6, 6.6)); title('같은 자리에 채워 넣는 활동이에요', win(t, 6.6, T - 0.4)); fin(t, T); } }; }
// 2 준비물: 반쪽 색깔 도안 · 5가지 색깔 공 5개씩 25개 · 집게 · 앞접시 (한꺼번에)
function s162() { setCam(V(1.4, 11.5, 6.4), V(1.4, 0, 0.6));
  const boards = [drawSnake, drawFlower, drawRainbow, drawButterfly].map((d, i) => makeBoard(x => d(x, false), V(-2.4 - (3 - i) * 0.12, i * 0.06, -0.2 + (3 - i) * 0.12)));
  const poms = pool25().map(c => makePom(c)), tg = makeTongs(), plate = makePlate(5.6, 2.2);
  const A0 = 1.0, H1 = 4.4, H2 = 8.6, T = 13.0; ev(A0, 'pop'); ev(A0 + 0.5, 'ding');
  return { T, frame(t) { const p = ez(t, A0, 0.5), s = Math.max(0.001, easeOut(clamp((t - A0) / 0.4)));
    poms.forEach((m, j) => { m.visible = p > 0.01; m.position.set(3.6 + (j % 5) * 0.58, 0.27 + 1.5 * (1 - p), -2.0 + Math.floor(j / 5) * 0.58); });
    [...boards, plate].forEach(b => { b.visible = p > 0.01; b.scale.setScalar(s); }); tg.visible = p > 0.01; tg.position.set(3.2, 0.05, 1.0); tg.rotation.set(0, Math.PI / 2 - 0.2, 0); tg.scale.setScalar(s);
    render3D();
    labelAt(V(-2.2, 0.3, 3.0), '반쪽 색깔 도안', win(t, A0 + 0.5, T - 0.4), { dy: 0, size: 36 }); labelAt(V(7.0, 0.3, -0.9), '색깔 공 25개', win(t, A0 + 0.5, T - 0.4), { size: 36, bg: ACC });
    labelAt(V(3.9, 0.1, 1.9), '집게', win(t, A0 + 0.5, T - 0.4), { dy: 40, size: 36, bg: '#2e7d4f' }); labelAt(V(5.6, 0.4, 3.3), '앞접시', win(t, A0 + 0.5, T - 0.4), { dy: 10, size: 36, bg: '#8d6e4a' });
    title('준비물은 반쪽 색깔 도안', win(t, 0.3, H1)); title('5개 색깔에 각각 5개씩, 총 25개의 색깔 공과', win(t, H1, H2)); title('집게, 그리고 공을 담을 앞접시예요', win(t, H2, T - 0.4)); fin(t, T); } }; }
// 3 나비: 주의사항(손으로 올리지 않고 반드시 집게) → 색깔 보고 옆 빈칸 같은 자리에 → 나비 완성
function handNo(a) { if (a <= 0) return; const cx = W / 2, cy = 560; g.save(); g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 150, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffe0cc'; g.strokeStyle = '#eab89c'; g.lineWidth = 5;
  [[-58, -95, 28, 110], [-20, -115, 28, 125], [18, -108, 28, 118], [54, -82, 26, 95]].forEach(([dx, dy, w, h]) => { g.beginPath(); g.roundRect(cx + dx - w / 2, cy + dy, w, h, 13); g.fill(); g.stroke(); });
  g.beginPath(); g.roundRect(cx - 78, cy - 10, 156, 120, 40); g.fill(); g.stroke(); g.beginPath(); g.ellipse(cx - 92, cy + 20, 22, 50, -0.6, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#e53935'; g.lineWidth = 18; g.beginPath(); g.arc(cx, cy, 140, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(cx - 99, cy - 99); g.lineTo(cx + 99, cy + 99); g.stroke(); g.restore(); }
function s163() { ppCam(); const board = makeBoard(x => drawButterfly(x, false)), plate = makePlate(5.8, 0.6), tg = makeTongs();
  const poms = BF_L.map(o => makePom(o.c)); const extra = ['green', 'black', 'black', 'black', 'black', 'black', 'yellow', 'blue', 'blue', 'blue', 'green', 'green', 'red'].map(c => makePom(c));
  extra.forEach((m, k) => m.position.copy(plateSpot(plate, 12 + k)));
  const W1 = 3.6, W2 = 7.6, G0 = 11.6, F0 = 15.6, DT = 0.75, E0 = F0 + 12 * DT + 0.6, T = E0 + 4.5;
  const plan = fillPlan(poms, plate, BF_L.map(o => ({ u: -o.u, v: o.v })), F0, DT); plan.forEach((o, j) => ev(o.a + 0.6, 'tok', j)); ev(E0, 'ding'); ev(W1 + 0.3, 'pop'); ev(W2 + 0.3, 'pop');
  return { T, frame(t) { runFill(plan, tg, t, DT); if (t < F0) { tg.position.set(4.4, 0.4, 2.2); tg.rotation.set(0.3, -0.5, 0); }
    // 한 번 들었다 놓는 집게 시범(반드시 집게)
    if (t > W2 && t < G0) { const p = clamp((t - W2 - 0.6) / 2.4); const m = extra[11]; const a = plateSpot(plate, 23); tongsCarry(tg, m, a, a.clone().add(V(-0.3, 0, -0.1)), p); }
    render3D();
    const hl = win(t, G0, F0); if (hl > 0) BF_L.slice(0, 3).forEach(o => { const [x, y] = proj(V(o.u, 0.06, o.v)); g.save(); g.globalAlpha = hl; g.lineWidth = 7; g.strokeStyle = ACC; g.setLineDash([10, 8]); g.beginPath(); g.arc(x, y, 34, 0, Math.PI * 2); g.stroke(); g.restore(); });
    if (hl > 0) labelAt(V(-2.0, 0.1, -2.9), '색깔이 있는 쪽은 그대로', hl, { size: 36, dy: -10 });
    handNo(win(t, W1, W2)); if (t > W2 && t < G0) labelAt(V(4.6, 0.4, 3.0), '집게', win(t, W2, G0), { size: 42, bg: '#2e7d4f' });
    warn('⚠ 손이 불편하신 분들을 제외하고는 절대로 손으로 올려놓지 않아요', win(t, W1, W2), 46);
    title('활동의 주의사항이에요', win(t, 0.3, W1)); title('반드시 집게를 이용해 빈칸에 알맞게 놓아요', win(t, W2, G0));
    title('그림 도안에 나와 있는 색깔에는 같은 색깔을 올릴 필요가 없어요', win(t, G0, F0), 0.3); title('색깔을 잘 보고 옆에 있는 빈칸 똑같은 자리에 색깔을 맞춰요', win(t, F0, E0));
    title('나비 그림 도안이 완성되었어요', win(t, E0, T - 0.4)); fin(t, T); } }; }
// 4 무지개 구름다리: 한 장 넘겨 → 반쪽 무지개를 똑같이 채워요 → 완성
function s164() { ppCam(); const bfly = makeBoard(x => drawButterfly(x, true)), board = makeBoard(x => drawRainbow(x)), plate = makePlate(5.8, 0.6), tg = makeTongs();
  const poms = RB_L.map(o => makePom(o.c)); const F0 = 5.2, DT = 0.5, E0 = F0 + 16 * DT + 0.6, T = E0 + 4.2;
  const plan = fillPlan(poms, plate, RB_L.map(o => ({ u: -o.u, v: o.v })), F0, DT); plan.forEach((o, j) => ev(o.a + 0.4, 'tok', j)); ev(1.0, 'whoosh'); ev(E0, 'ding');
  return { T, frame(t) { const fp = ez(t, 1.0, 1.2); bfly.position.set(-12 * fp, 0.06 + Math.sin(fp * Math.PI) * 1.5, 0); bfly.rotation.z = fp * 0.8; bfly.visible = fp < 0.98;
    runFill(plan, tg, t, DT); render3D();
    title('한 장을 넘겨 두 번째는 반쪽짜리 무지개 구름다리를 똑같이 채워요', win(t, 0.3, F0), 0.3); title('앞접시에 색깔 공을 잘 담고 나비 그림과 같이 알맞게 채워 넣어요', win(t, F0, E0));
    title('무지개 구름다리의 완성 모습이에요', win(t, E0, T - 0.4)); fin(t, T); } }; }
// 5 꽃: 색깔이 없는 꽃 그림 → 내가 생각하는 알록달록 예쁜 꽃
function s165() { ppCam(); const rb = makeBoard(x => drawRainbow(x)), board = makeBoard(x => drawFlower(x)), plate = makePlate(5.8, 0.6), tg = makeTongs();
  // 2026-12-28 대리님 요청: 꽃잎 색깔을 5개씩 똑같이(꽃 4송이 = 20개), 남는 노란 공은 노란 가운데에 쏙 넣어 입체적으로
  const cols = ['red', 'blue', 'green', 'black'].flatMap(c => [c, c, c, c, c]), F0 = 5.0, DT = 0.42, Y0 = F0 + 20 * DT + 0.8, YD = 0.75, E0 = Y0 + 4 * YD + 0.5, T = E0 + 4.0;
  const poms = cols.map(c => makePom(c)), yel = [...Array(5)].map(() => makePom('yellow')); yel[4].position.copy(plateSpot(plate, 24));
  const plan = [...fillPlan(poms, plate, FL_SLOTS, F0, DT), ...FL_C.map(([u, v], j) => ({ m: yel[j], from: plateSpot(plate, 20 + j), to: V(u, 0.29, v + 0.04), a: Y0 + j * YD }))];
  plan.forEach((o, j) => ev(o.a + 0.35, 'tok', j % 10)); ev(1.0, 'whoosh'); ev(E0, 'ding');
  return { T, frame(t) { const fp = ez(t, 1.0, 1.2); rb.position.set(-12 * fp, 0.06 + Math.sin(fp * Math.PI) * 1.5, 0); rb.rotation.z = fp * 0.8; rb.visible = fp < 0.98;
    runFill(plan, tg, t, DT); render3D();
    title('한 장을 넘겨 세 번째는 색깔이 없는 꽃 그림이에요', win(t, 0.3, F0)); title('가지고 있는 색깔 공으로 내가 생각하는 알록달록 예쁜 꽃을', win(t, F0, F0 + 4.5));
    title('집게를 사용해 빈칸에 채워 넣고', win(t, F0 + 4.5, Y0)); title('남는 색깔 공은 노란 가운데에 쏙 넣어 꽃을 완성해요', win(t, Y0, T - 0.4)); fin(t, T); } }; }
// 6 뱀: 구불구불한 길 모양의 뱀 그림 → 빈칸에 색깔 공을 채워 완성
function s166() { ppCam(); const fl = makeBoard(x => drawFlower(x)), board = makeBoard(x => drawSnake(x)), plate = makePlate(5.8, 0.6), tg = makeTongs();
  const cols = [...Array(25)].map((_, i) => COLS5[i % 5]); const poms = cols.map(c => makePom(c)); const F0 = 4.6, DT = 0.36, E0 = F0 + 25 * DT + 0.6, T = E0 + 4.0;
  const plan = fillPlan(poms, plate, SN_SLOTS, F0, DT); plan.forEach((o, j) => ev(o.a + 0.3, 'tok', j)); ev(1.0, 'whoosh'); ev(E0, 'ding');
  return { T, frame(t) { const fp = ez(t, 1.0, 1.2); fl.position.set(-12 * fp, 0.06 + Math.sin(fp * Math.PI) * 1.5, 0); fl.rotation.z = fp * 0.8; fl.visible = fp < 0.98;
    runFill(plan, tg, t, DT); render3D();
    title('마지막 네 번째 그림은 색깔이 없는 구불구불한 길 모양의 뱀 그림이에요', win(t, 0.3, F0), 0.3); title('빈칸에 색깔 공을 채워 넣어 그림을 완성해요', win(t, F0, T - 0.4)); fin(t, T); } }; }
// 7 정리: 나비 그림이 제일 첫 번째로 → 색깔별 5개씩 25개 세기 → 주머니에 → 앞접시는 따로 걷어요
function s167() { setCam(V(0.9, 12.2, 6.6), V(0.9, 0, 0.6));
  const order = [drawSnake, drawFlower, drawRainbow, drawButterfly]; const boards = order.map((d, i) => makeBoard(x => d(x, true), V(-3.6, i * 0.06, -0.2)));
  const pouch = recolorPouch(makePouch(6.2, 0.8), '#262626', '#0d0d0d', '#3a3a3a'), mouth = V(6.2, 2.8, 0.8), plate = makePlate(3.0, 3.0);
  const poms = pool25().map(c => makePom(c)); SEED = 5; const mess = poms.map(() => V(1.6 + rnd() * 2.8, 0.27, -2.0 + rnd() * 3.4));
  const row = (j) => V(1.8 + Math.floor(j / 5) * 0.62, 0.27, -1.9 + (j % 5) * 0.58);
  const tg = makeTongs(); tg.children[0].children[tg.children[0].children.length - 1].visible = false; const tgAt = V(3.0, 0.1, 2.6);   // 접시 옆에 놓인 집게(손 없이)
  const B0 = 1.0, G0 = 4.6, C0 = 8.0, CD = 0.34, P0 = C0 + 25 * CD + 1.4, X0 = P0 + 4.0, T = X0 + 5.0;
  ev(B0 + 0.3, 'whoosh'); ev(G0 + 0.5, 'whoosh'); ev(G0 + 1.9, 'tok'); poms.forEach((_, j) => ev(C0 + j * CD + 0.3, 'count', (j % 5) + 1)); ev(P0, 'whoosh'); ev(P0 + 2.6, 'ding'); ev(X0, 'pop');
  return { T, frame(t) { const bp = ez(t, B0, 1.4); boards.forEach((b, i) => { if (i < 3) return; b.position.set(-3.6 + Math.sin(bp * Math.PI) * 2.5, 0.18 + Math.sin(bp * Math.PI) * 1.2, -0.2); });
    poms.forEach((m, j) => { const p = ez(t, C0 + j * CD, 0.35); m.position.copy(mess[j]).lerp(row(j), p); m.position.y = 0.27 + Math.sin(p * Math.PI) * 0.6;
      const q = ez(t, P0 + j * 0.05, 1.0); if (q > 0) { arcMove(m, row(j), mouth, q, 1.6); m.visible = q < 0.97; } else m.visible = true; });
    { const q = ez(t, G0 + 0.4, 1.5); arcMove(tg, tgAt, mouth.clone().add(V(0, 0.2, 0)), q, 1.8); tg.rotation.set(-1.2 * q, 0.9 * (1 - q), 0); tg.visible = q < 0.97; }
    plate.position.x = 3.0 + 9 * ez(t, X0 + 0.8, 1.6);
    render3D();
    labelAt(V(-3.6, 0.3, 2.5), '나비 그림이 맨 위', win(t, B0 + 1.4, C0), { size: 38, bg: ACC });
    const j = Math.floor((t - C0) / CD); if (t > C0 && t < P0 + 0.4) { const k = clamp(Math.floor(j / 5), 0, 4), n = clamp(j - k * 5 + 1, 1, 5); counter(`${PP_NAME[COLS5[k]]} ${n} / 5`, win(t, C0, P0 + 0.4), W / 2 + 520, 220); }
    if (t > X0) { const [x, y] = proj(V(3.0, 0.3, 3.0)); g.save(); g.globalAlpha = win(t, X0, X0 + 1.2, 0.2); g.strokeStyle = '#c62828'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 70, y - 70); g.lineTo(x + 70, y + 70); g.moveTo(x + 70, y - 70); g.lineTo(x - 70, y + 70); g.stroke(); g.restore(); }
    if (t > X0) pill('선생님', W - 170, 600, win(t, X0 + 1.4, T - 0.4), { size: 50, bg: '#1f2a37' });
    title('활동을 정리할 땐 나비 그림이 제일 첫 번째로 오도록 하고', win(t, 0.3, G0)); title('집게를 먼저 주머니에 담고', win(t, G0, C0)); title('초록 5개, 검정 5개, 빨강 5개, 파랑 5개, 노랑 5개', win(t, C0, C0 + 25 * CD));
    title('총 25개의 공이 잘 있는지 개수를 세어', win(t, C0 + 25 * CD, P0)); title('나눠 드린 주머니에 담아 정리해요', win(t, P0, X0)); title('이때 앞접시는 넣지 않고 따로 걷어요', win(t, X0, T - 0.4)); fin(t, T); } }; }

const SCENES = { 151: s151, 152: s152, 153: s153, 154: s154, 155: s155, 156: s156, 157: s157, 161: s161, 162: s162, 163: s163, 164: s164, 165: s165, 166: s166, 167: s167 };
// 모든 장면 1.6배 빠르게(2026-12-11 사용자 요청과 같은 방식). speed_up.py에서는 12-1·12-2를 뺀다.
const SPEED = Object.fromEntries(Object.keys(SCENES).map(k => [k, 1.6]));
const S = SCENES[SCN](), K = SPEED[SCN] || 1; EVENTS.forEach(e => { e.t = +(e.t / K).toFixed(3); });
window.TOTAL = S.T / K; window.EVENTS = EVENTS;
window.frame = t => { g.clearRect(0, 0, W, H); S.frame(t * K); return out.toDataURL('image/png').split(',')[1]; };
document.fonts.load(`900 60px ${FONT}`).then(() => { document.title = 'done'; });
