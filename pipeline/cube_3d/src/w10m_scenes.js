// ───────── 10주차 거울반사 (김유천 대리님 카톡 2026-12-03, 영상 5개 받아쓰기 기준) ─────────
// 장면 121 소개 · 122 준비물 · 123 거울 잡고 놓기 · 124 활동(완성 그림 보고 반쪽 찾아 거울 대기) · 125 정리   → videos/10-1/1~5.mp4
const fin = (t, T) => { fade(1 - clamp(t / 0.4)); fade(clamp((t - (T - 0.5)) / 0.5)); };
function counter(text, a) { pill(text, W - 230, 200, a, { size: 64, bg: '#1f2a37' }); }
function fingerMark(v, a, label) { if (a <= 0) return; const [x, y] = proj(v); g.save(); g.globalAlpha = a; g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 10;
  g.fillStyle = '#f5cca8'; g.beginPath(); g.ellipse(x, y, 26, 34, 0, 0, Math.PI * 2); g.fill(); g.shadowColor = 'transparent';
  g.lineWidth = 6; g.strokeStyle = ACC; g.stroke(); g.fillStyle = '#fff3e8'; g.beginPath(); g.ellipse(x, y - 14, 15, 11, 0, 0, Math.PI * 2); g.fill(); g.restore();
  if (label) pill(label, x, y - 70, a, { size: 30, bg: ACC }); }

// 카드: 반쪽 그림(가로 3 × 세로 4.2). 오른쪽 끝(검은 선)이 local x=+1.5. 반사된 짝(mirror copy)은 좌우가 뒤집힌 그림.
const HALF_TEX = [...Array(10)].map((_, i) => { const c = document.createElement('canvas'); c.width = 600; c.height = 840; mcDraw(c.getContext('2d'), i, 0, 0, 2, true);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
const CARD_SIDE = mat('#f2f2ee', 0.5);
function makeHalfCard(i, flip = false) { const grp = new THREE.Group();
  const top = new THREE.MeshStandardMaterial({ map: HALF_TEX[i], roughness: 0.35, transparent: flip });
  const m = new THREE.Mesh(new THREE.BoxGeometry(3, 0.04, 4.2), [CARD_SIDE, CARD_SIDE, top, CARD_SIDE, CARD_SIDE, CARD_SIDE]);
  m.position.y = 0.02; m.castShadow = !flip; m.receiveShadow = true; if (flip) m.scale.x = -1; grp.add(m); scene.add(grp); return grp; }
// 거울: 받침 달린 판 거울. local x=0 이 거울 면, 길이는 z 방향 4.6, 양쪽 끝에 하얀 손잡이(받침)
function makeMirror() { const grp = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.5, 4.6), new THREE.MeshStandardMaterial({ color: '#dfe9ee', metalness: 0.85, roughness: 0.06, transparent: true, opacity: 0.3 }));
  glass.position.y = 1.4; grp.add(glass);
  const rim = mat('#9aa7ad', 0.3, 0.6); [[0, 2.66, 0, 0.08, 0.06, 4.6], [0, 0.14, 0, 0.08, 0.06, 4.6], [0, 1.4, 2.3, 0.08, 2.58, 0.06], [0, 1.4, -2.3, 0.08, 2.58, 0.06]]
    .forEach(([x, y, z, w, h, d]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), rim); b.position.set(x, y, z); grp.add(b); });
  const white = mat('#fafafa', 0.4); [-2.3, 2.3].forEach(z => { const f = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.5, 0.45, 2, 0.08), white); f.position.set(0, 0.25, z); f.castShadow = true; grp.add(f); });
  grp.userData.glass = glass; scene.add(grp); return grp; }
function reflect(copy, a) { copy.visible = a > 0.01; copy.children[0].material[2].opacity = a; }
// 선생님이 보여 주는 완성 그림 (화면 위 2D)
function showFull(i, x, y, s, a, label = '선생님이 보여 주는 그림') { if (a <= 0) return; g.save(); g.globalAlpha = a; g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 18;
  g.fillStyle = '#fff'; g.fillRect(x - 14, y - 14, 600 * s + 28, 420 * s + 28); g.shadowColor = 'transparent'; mcDraw(g, i, x, y, s, false);
  g.lineWidth = 6; g.strokeStyle = ACC; g.strokeRect(x - 14, y - 14, 600 * s + 28, 420 * s + 28); g.restore();
  if (label) pill(label, x + 300 * s, y - 50, a, { size: 34, bg: '#1f2a37' }); }
const SPREAD = k => V(-4.4 + (k % 5) * 2.2, 0, 2.9 + Math.floor(k / 5) * 2.5);   // 펼친 카드 자리 (작게 0.5배)

// 1 소개
function s121() { setCam(V(-4.6, 7.4, 7.6), V(0.3, 0.9, 0));
  const c = makeHalfCard(0), cp = makeHalfCard(0, true), mr = makeMirror(); c.position.set(-1.5, 0, 0); cp.position.set(1.5, 0, 0);
  const T = 13, M0 = 3.0; ev(0.6, 'pop'); ev(M0, 'whoosh'); ev(M0 + 1.5, 'tok'); ev(M0 + 2.8, 'ding');
  return { T, frame(t) { const p = ez(t, M0, 1.5); mr.position.set(0, 4 * (1 - p), 0); mr.visible = t > M0 - 0.05; reflect(cp, ez(t, M0 + 1.5, 1.0));
    render3D(); title('거울 반사 활동', win(t, 0.3, M0 + 1.4)); title('반쪽 그림에 거울을 대면…', win(t, M0 + 1.4, M0 + 2.8)); title('하나의 완성된 그림이 돼요!', win(t, M0 + 2.8, T - 0.4));
    badge('앞에 놓인 거울과 반쪽 그림 카드로 해요', win(t, 1.0, T - 0.4)); fin(t, T); } }; }
// 2 준비물: 복주머니 속 카드 10장 꺼내 펼치기
function s122() { setCam(V(0, 14.5, 11.5), V(0, 0, 1.6));
  const pouch = makePouch(-5.4, -0.6), mr = makeMirror(); mr.rotation.y = Math.PI / 2; mr.position.set(4.0, 0, -0.9);
  const cards = [...Array(10)].map((_, i) => { const c = makeHalfCard(i); c.scale.setScalar(0.5); return c; });
  const C0 = 4.0, CD = 0.75, T = C0 + 10 * CD + 5; ev(0.6, 'pop'); ev(1.6, 'pop'); cards.forEach((_, i) => { ev(C0 + i * CD + 0.55, 'count', i + 1); }); ev(T - 4.2, 'ding');
  const mouth = V(-5.4, 2.6, -0.6);
  return { T, frame(t) { cards.forEach((c, i) => { const p = ez(t, C0 + i * CD, 0.6); c.visible = p > 0.01; arcMove(c, mouth, SPREAD(i), p, 2.2); c.rotation.y = (1 - p) * 0.8; });
    render3D(); const [px, py] = proj(V(-5.4, 3.0, -0.6)), [mx, my] = proj(V(4.0, 3.2, -0.9));
    pill('복주머니', px, py - 30, win(t, 0.6, C0), { size: 40, bg: '#1f2a37' }); pill('거울', mx, my - 30, win(t, 1.6, C0), { size: 40, bg: '#1f2a37' });
    title('준비물은 거울과 복주머니 속 그림 카드 10장', win(t, 0.3, C0 - 0.1)); title('카드를 꺼내 앞에 펼쳐 볼 수 있게 정리해요', win(t, C0 - 0.1, T - 0.4));
    const n = cards.filter((_, i) => t >= C0 + i * CD + 0.55).length; if (t > C0) counter(`${n} / 10`, win(t, C0, T - 0.5));
    fin(t, T); } }; }
// 3 거울 잡기 → 내 왼쪽에 놓기
function s123() { setCam(V(-1.2, 9.6, 11.0), V(-1.2, 0.8, 0.4));
  const mr = makeMirror(); mr.rotation.y = Math.PI / 2;
  const spot = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.6), new THREE.MeshBasicMaterial({ color: ACC, transparent: true, opacity: 0 })); spot.rotation.x = -Math.PI / 2; spot.position.set(-3.4, 0.01, 0.4); scene.add(spot);
  const H0 = 1.6, MV = 6.0, MD = 2.2, T = 14; ev(H0, 'pop'); ev(H0 + 0.5, 'pop'); ev(MV, 'whoosh'); ev(MV + MD, 'tok'); ev(MV + MD + 0.3, 'ding');
  return { T, frame(t) { const p = ez(t, MV, MD); mr.position.set(-3.4 * p, 0.5 * Math.sin(p * Math.PI), 0.4 * p); spot.material.opacity = 0.28 * win(t, MV - 1.2, MV + MD + 0.6);
    render3D(); const hL = mr.localToWorld(V(0, 0.45, -2.3)), hR = mr.localToWorld(V(0, 0.45, 2.3));
    fingerMark(hL, win(t, H0, MV + MD), t < MV ? '하얀 손잡이' : ''); fingerMark(hR, win(t, H0 + 0.5, MV + MD), t < MV ? '하얀 손잡이' : '');
    title('거울 양쪽 끝 하얀 손잡이를 잡아요', win(t, 0.3, MV - 0.1)); title('내 왼쪽 자리에 놓아요', win(t, MV - 0.1, T - 0.4));
    fin(t, T); } }; }
// 4 활동: 완성 그림 보고 반쪽 찾기 → 거울 대고 비추기 (예: 하트)
function s124() { setCam(V(0, 14.5, 10.8), V(0, 0, 1.6));
  const cards = [...Array(10)].map((_, i) => { const c = makeHalfCard(i); c.scale.setScalar(0.5); c.position.copy(SPREAD(i)); return c; });
  const cp = makeHalfCard(0, true), mr = makeMirror(); mr.rotation.y = 0;
  const PLAY = V(-1.5, 0, -1.6), F0 = 1.0, P0 = 5.0, L0 = 7.6, LD = 1.4, M0 = 10.0, MD = 1.6, R0 = M0 + MD, T = 24;
  ev(F0, 'pop'); ev(P0 + 1.0, 'tok'); ev(L0, 'whoosh'); ev(M0, 'whoosh'); ev(R0, 'tok'); ev(R0 + 1.2, 'ding');
  return { T, frame(t) { const l = ez(t, L0, LD), c = cards[0]; arcMove(c, SPREAD(0), PLAY, l, 2.0); c.scale.setScalar(0.5 + 0.5 * l);
    const mp = ez(t, M0, MD); mr.visible = t > M0 - 0.05; mr.position.set(-6 + 6 * mp, 0.6 * Math.sin(mp * Math.PI), -1.6); cp.position.set(1.5, 0, -1.6); reflect(cp, ez(t, R0, 1.0));
    render3D();
    const pt = V(-4.4, 0, 2.9).lerp(SPREAD(0), 1); fingerMark(pt.clone().add(V(0.3, 0.3, 0.4)), win(t, P0, L0 + 0.2), '찾았다!');
    showFull(0, 1390, 230, 0.62, win(t, F0, T - 0.4));
    title('선생님이 완성된 그림을 보여 드려요', win(t, 0.3, P0 - 0.1)); title('반쪽 그림 중 맞는 모양을 찾아요', win(t, P0 - 0.1, M0 - 0.1));
    title('거울에 대고 비춰 똑같은 모양을 만들어요', win(t, M0 - 0.1, R0 + 1.1)); title('똑같아요! 잘하셨어요', win(t, R0 + 1.1, T - 0.4));
    fin(t, T); } }; }
// 5 정리: 10장 세기 → 보여 주는 그림을 한 장씩 찾아 주머니에
function s125() { setCam(V(0, 14.5, 10.8), V(0, 0, 1.6));
  const cards = [...Array(10)].map((_, i) => { const c = makeHalfCard(i); c.scale.setScalar(0.5); c.position.copy(SPREAD(i)); return c; });
  const pouch = makePouch(0, -2.2), mouth = V(0, 2.8, -2.2);
  const C0 = 2.4, CD = 0.55, P0 = C0 + 10 * CD + 1.4, PD = 1.5, order = [3, 7, 0, 9, 5, 1, 8, 2, 6, 4], T = P0 + 10 * PD + 4;
  cards.forEach((_, i) => ev(C0 + i * CD, 'count', i + 1)); order.forEach((k, j) => { ev(P0 + j * PD, 'pop'); ev(P0 + j * PD + 1.1, 'tok', j); }); ev(T - 3.6, 'ding');
  return { T, frame(t) { cards.forEach((c, i) => { c.position.copy(SPREAD(i)); c.position.y = 0.25 * win(t, C0 + i * CD - 0.1, C0 + i * CD + 0.45, 0.15); c.visible = true; c.scale.setScalar(0.5); });
    order.forEach((k, j) => { const p = ez(t, P0 + j * PD + 0.4, 0.75), c = cards[k]; if (p > 0) { arcMove(c, SPREAD(k), mouth, p, 2.0); c.scale.setScalar(0.5 * (1 - 0.6 * p)); c.visible = p < 0.98; } });
    render3D();
    const n = cards.filter((_, i) => t >= C0 + i * CD).length; if (t > C0 && t < P0) counter(`${n} / 10`, win(t, C0, P0 - 0.2));
    const j = Math.floor((t - P0) / PD); if (j >= 0 && j < 10) showFull(order[j], 1440, 250, 0.52, win(t, P0 + j * PD, P0 + (j + 1) * PD, 0.2), '이 그림을 찾아요');
    title('그림 카드가 10장 맞는지 세어요', win(t, 0.3, P0 - 0.1)); title('보여 드리는 그림을 한 장씩 찾아 주머니에 담아요', win(t, P0 - 0.1, T - 3.7));
    title('정리 끝! 잘하셨어요', win(t, T - 3.7, T - 0.4)); fin(t, T); } }; }

const SCENES = { 121: s121, 122: s122, 123: s123, 124: s124, 125: s125 };
const S = SCENES[SCN]();
window.TOTAL = S.T; window.EVENTS = EVENTS;
window.frame = t => { g.clearRect(0, 0, W, H); S.frame(t); return out.toDataURL('image/png').split(',')[1]; };
document.fonts.load(`900 60px ${FONT}`).then(() => { document.title = 'done'; });
