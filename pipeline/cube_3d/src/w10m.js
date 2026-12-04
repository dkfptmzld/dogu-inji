// 색깔큐브 3D 모션그래픽. cube.html?s=1~4 로 장면을 고른다.
//  1 활동 소개 / 2 색깔 찾기 / 3 첫 번째 그림 만들기 / 4 정리 / 5 그림카드 순서(1~8번)
//  6~10 네 글자 이어 말하기: 6 소개 / 7~10 카드 묶음(7·7·7·8장)
// window.frame(t) → PNG(base64), window.TOTAL = 길이(초), window.EVENTS = 효과음 시각 [{t,type}]
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const W = 1920, H = 1080;
const SCN = +(new URLSearchParams(location.search).get('s') || 1);
const FONT = '"Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",sans-serif';
const ACC = '#e8743b', BG = '#f4f1ea';
const COL = { black: '#2a2a2a', red: '#e53935', blue: '#29b6f6', yellow: '#fdd835', green: '#2fa84f', orange: '#fb8c00' };
const NAME = { black: '검정색', red: '빨간색', blue: '파란색', yellow: '노란색', green: '초록색', orange: '주황색' };
const FACES = ['red', 'orange', 'black', 'yellow', 'blue', 'green'];          // 상자 면 순서 +x −x +y −y +z −z
const NORM = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(a => new THREE.Vector3(...a));
const V = (...a) => new THREE.Vector3(...a);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = p => p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p + 2, 3) / 2;
const easeOut = p => 1 - Math.pow(1 - p, 3);
const bounce = p => { const n = 7.5625, d = 2.75;
  if (p < 1/d) return n*p*p; if (p < 2/d) return n*(p -= 1.5/d)*p + .75; if (p < 2.5/d) return n*(p -= 2.25/d)*p + .9375; return n*(p -= 2.625/d)*p + .984375; };
const win = (t, a, b, f = 0.3) => clamp((t - a) / f) * (1 - clamp((t - (b - f)) / f));   // a~b 동안 보이고 앞뒤로 서서히

// ───────── 장면 기본 ─────────
const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.95;
const scene = new THREE.Scene(); scene.background = new THREE.Color(BG);
const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 200);
scene.add(new THREE.HemisphereLight('#ffffff', '#cdbfa8', 1.6));
const sun = new THREE.DirectionalLight('#fffaf0', 2.4); sun.position.set(-6, 14, 9); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 40 }); sun.shadow.bias = -0.0004; sun.shadow.radius = 6;
scene.add(sun);
// 탁자: 밝은 나무색 + 은은한 결
function tableTex() { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#e7dccb'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(150,120,80,${0.03 + Math.random() * 0.05})`; g.lineWidth = 1 + Math.random() * 3;
    g.beginPath(); const y = Math.random() * 1024; g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x / 140 + i) * 6); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; return t; }
const table = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: tableTex(), roughness: 0.92 }));
table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);

// ───────── 큐브 ─────────
function faceTex(color) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#e2bf8a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(140,95,45,${0.06 + Math.random() * 0.08})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const y = Math.random() * 256; g.moveTo(0, y); g.bezierCurveTo(80, y + 6, 170, y - 6, 256, y + 3); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.arc(128, 131, 104, 0, Math.PI * 2); g.fill();
  g.fillStyle = COL[color]; g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2); g.fill();
  const hl = g.createRadialGradient(95, 90, 5, 110, 110, 110); hl.addColorStop(0, 'rgba(255,255,255,0.28)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hl; g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const MATS = FACES.map(f => new THREE.MeshStandardMaterial({ map: faceTex(f), roughness: 0.6 }));
const CUBE_GEO = new RoundedBoxGeometry(1, 1, 1, 4, 0.09);
function upQuat(color, yaw = 0) { const i = FACES.indexOf(color);
  const q = new THREE.Quaternion().setFromUnitVectors(NORM[i], V(0, 1, 0));
  return new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw).multiply(q); }
function makeCube() { const m = new THREE.Mesh(CUBE_GEO, MATS.map(x => x.clone())); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
function glow(m, a) { m.material.forEach(x => x.emissive.setRGB(a * 0.35, a * 0.25, a * 0.1)); }

// ───────── 그림 카드 ─────────
const SP = 1.06;                                       // 큐브 간격
function cardTex(pat, hlCol = -1) { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 1024);
  const m = 70, s = (1024 - 2 * m) / 4; g.strokeStyle = '#d9d9d9'; g.lineWidth = 4;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(m + i * s, m); g.lineTo(m + i * s, 1024 - m); g.stroke(); g.beginPath(); g.moveTo(m, m + i * s); g.lineTo(1024 - m, m + i * s); g.stroke(); }
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { g.fillStyle = COL[pat[r][k]]; g.beginPath(); g.arc(m + (k + .5) * s, m + (r + .5) * s, s * 0.4, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const CARD = 4.4, CARD_T = 0.05;
function makeCard(pat, pages = 4) { const grp = new THREE.Group();
  const paper = new THREE.MeshStandardMaterial({ color: '#f4f4f4', roughness: 0.85 });
  for (let i = 0; i < pages; i++) { const p = new THREE.Mesh(new RoundedBoxGeometry(CARD, CARD_T, CARD, 2, 0.02), paper);
    p.position.set(i * 0.025, CARD_T / 2 + i * CARD_T, -i * 0.02); p.castShadow = p.receiveShadow = true; grp.add(p); }
  const topY = pages * CARD_T + 0.002;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(CARD - 0.12, CARD - 0.12), new THREE.MeshStandardMaterial({ map: cardTex(pat), roughness: 0.8 }));
  face.rotation.x = -Math.PI / 2; face.position.set((pages - 1) * 0.025, topY, -(pages - 1) * 0.02); grp.add(face);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 12, 40), new THREE.MeshStandardMaterial({ color: '#c8ccd2', metalness: 0.9, roughness: 0.25 }));
  ring.position.set(-CARD / 2 + 0.3, topY / 2 + 0.05, -CARD / 2 + 0.3); ring.rotation.y = Math.PI / 4; ring.castShadow = true; grp.add(ring);
  grp.userData = { face, topY, pages }; scene.add(grp); return grp; }
function cellPos(gx, gz, r, k) { return V(gx + (k - 1.5) * SP, 0.5, gz + (r - 1.5) * SP); }
function guideGrid(gx, gz) { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.strokeStyle = 'rgba(120,100,80,0.45)'; g.lineWidth = 5; g.setLineDash([18, 12]);
  const s = 512 / 4; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { g.beginPath(); g.roundRect(k * s + 8, r * s + 8, s - 16, s - 16, 14); g.stroke(); }
  const t = new THREE.CanvasTexture(c); const m = new THREE.Mesh(new THREE.PlaneGeometry(4 * SP, 4 * SP), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  m.rotation.x = -Math.PI / 2; m.position.set(gx, 0.005, gz); scene.add(m); return m; }

// ───────── 주머니 ─────────
function makePouch(x, z) { const grp = new THREE.Group();
  const prof = [[0.01,0],[1.0,0.04],[1.45,0.35],[1.62,0.95],[1.55,1.6],[1.25,2.1],[1.0,2.35],[1.12,2.55],[1.3,2.72]].map(([r, y]) => new THREE.Vector2(r, y));
  const cloth = new THREE.MeshStandardMaterial({ color: '#d7262b', roughness: 0.75, side: THREE.DoubleSide });
  const lg = new THREE.LatheGeometry(prof, 96), pa = lg.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = Math.atan2(z, x);
    const w = y > 1.9 ? 1 + 0.09 * Math.sin(a * 16) * clamp((y - 1.9) / 0.5) : 1 + 0.025 * Math.sin(a * 5 + y * 3);   // 입구 주름 + 몸통 구김
    pa.setX(i, x * w); pa.setZ(i, z * w); }
  lg.computeVertexNormals();
  const bag = new THREE.Mesh(lg, cloth); bag.castShadow = bag.receiveShadow = true; grp.add(bag);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), new THREE.MeshStandardMaterial({ color: '#4a0a0c', roughness: 1 }));
  hole.rotation.x = -Math.PI / 2; hole.position.y = 2.3; grp.add(hole);
  const cordM = new THREE.MeshStandardMaterial({ color: '#a8151b', roughness: 0.6 });
  const cord = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.06, 10, 48), cordM); cord.rotation.x = Math.PI / 2; cord.position.y = 2.36; grp.add(cord);
  const path = new THREE.CatmullRomCurve3([V(0.9, 2.36, 0.6), V(1.5, 2.0, 1.2), V(1.7, 0.9, 1.5), V(2.1, 0.06, 1.9)]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(path, 30, 0.055, 8), cordM));
  grp.position.set(x, 0, z); scene.add(grp); return grp; }

// ───────── 2D 덧그림 (글씨·화살표) ─────────
const out = document.createElement('canvas'); out.width = W; out.height = H; const g = out.getContext('2d');
function proj(v) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
function pill(text, x, y, alpha, opt = {}) { if (alpha <= 0) return; const fs = opt.size || 58;
  g.save(); g.globalAlpha = alpha; g.font = `900 ${fs}px ${FONT}`; const sw = opt.swatch ? fs * 0.9 : 0;
  const w = g.measureText(text).width + 90 + (sw ? sw + 18 : 0), h = fs * 1.75;
  g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 18; g.shadowOffsetY = 5; g.fillStyle = opt.bg || ACC;
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.shadowColor = 'transparent';
  if (opt.border) { g.lineWidth = 6; g.strokeStyle = opt.border; g.stroke(); }
  let tx = x; if (sw) { const cx = x - w / 2 + 45 + sw / 2; g.fillStyle = opt.swatch; g.beginPath(); g.arc(cx, y, sw / 2, 0, Math.PI * 2); g.fill();
    g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); tx = x + (sw + 18) / 2; }
  g.fillStyle = opt.color || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, tx, y + 3); g.restore(); }
function title(text, alpha) { pill(text, W / 2, 86, alpha); }
function badge(text, alpha) { pill(text, W / 2, H - 92, alpha, { size: 66 }); }
function numberAt(v, n, alpha, s = 1) { if (alpha <= 0) return; const [x, y] = proj(v); g.save(); g.globalAlpha = alpha;
  g.translate(x, y); g.scale(s, s); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 14; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 54, 0, Math.PI * 2); g.fill();
  g.shadowColor = 'transparent'; g.lineWidth = 7; g.strokeStyle = ACC; g.stroke(); g.fillStyle = '#1f2a37'; g.font = `900 60px ${FONT}`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 4); g.restore(); }
function outline3D(cx, cz, w, d, y, alpha, t) { if (alpha <= 0) return; const pts = [V(cx - w/2, y, cz - d/2), V(cx + w/2, y, cz - d/2), V(cx + w/2, y, cz + d/2), V(cx - w/2, y, cz + d/2)].map(proj);
  g.save(); g.globalAlpha = alpha * (0.7 + 0.3 * Math.sin(t * 7)); g.lineJoin = 'round';
  for (const [lw, col] of [[18, 'rgba(255,255,255,0.9)'], [9, ACC]]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke(); }
  g.restore(); }
function arrow2D(x0, y0, x1, y1, alpha) { if (alpha <= 0) return; const ang = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  g.save(); g.globalAlpha = alpha; g.translate(x1, y1); g.rotate(ang + Math.PI); const sw = 24, hw = 64, hl = 66;
  const path = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(hl, -hw / 2); g.lineTo(hl, -sw / 2); g.lineTo(L, -sw / 2); g.lineTo(L, sw / 2); g.lineTo(hl, sw / 2); g.lineTo(hl, hw / 2); g.closePath(); };
  g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 12; path(); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#fff'; g.stroke();
  g.shadowColor = 'transparent'; path(); g.fillStyle = ACC; g.fill(); g.restore(); }
function fade(a) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = BG; g.fillRect(0, 0, W, H); g.restore(); }

// ───────── 도안 ─────────
// ═════════ 8~10주차: 산가지(8-2) · 스트로우 블록(9-1) · 매듭풀기(9-2) · 고리블록(10-2) ═════════
// 빌드: base.js + 이 파일 → w810.js → esbuild → w810.bundle.js, w810.html?s=번호
// 내용은 김유천 대리님 카톡(2026-11-23) 영상·설명을 따랐다. 손은 넣지 않고 물건이 스스로 움직이며 글씨로 안내(지오보드와 같은 방식).

const EVENTS = []; const ev = (t, type, p = 0) => EVENTS.push({ t: +t.toFixed(3), type, p });
const ez = (t, a, d) => ease(clamp((t - a) / d));
function arcMove(o, from, to, p, h = 1.5) { o.position.copy(from).lerp(to, p); o.position.y += Math.sin(p * Math.PI) * h; }
function setCam(pos, look) { camera.position.copy(pos); camera.lookAt(look); camera.updateMatrixWorld(); }
function render3D() { renderer.render(scene, camera); g.drawImage(cv, 0, 0); }
const mat = (color, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m });
function recolorPouch(p, cloth, hole, cord) { p.children[0].material = p.children[0].material.clone(); p.children[0].material.color.set(cloth);
  p.children[1].material = p.children[1].material.clone(); p.children[1].material.color.set(hole);
  for (const i of [2, 3]) { p.children[i].material = p.children[i].material.clone(); p.children[i].material.color.set(cord); } return p; }
const yellowPouch = (x, z) => recolorPouch(makePouch(x, z), '#f2cf1d', '#5a4a08', '#c9a512');

// ───────── 산가지 막대기 ─────────
const STICK_C = ['#f06292', '#42a5f5', '#fdd835', '#66bb6a', '#ef5350', '#ab47bc', '#ffa726'];
const STICK_L = 4.4, STICK_T = 0.15;
const STICK_GEO = new RoundedBoxGeometry(STICK_L, STICK_T, STICK_T, 2, 0.03);
function makeStick(i) { const m = new THREE.Mesh(STICK_GEO, mat(STICK_C[i % STICK_C.length], 0.45)); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
// 세모·네모로 포개 쌓기: k번째 막대(0부터)의 자리 [위치, y회전, 기울기]
function triSlot(k) { const L = k % 3, lay = Math.floor(k / 3), s = 3.1, R = s / Math.sqrt(3);
  const A = [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; return V(Math.cos(a) * R, 0, Math.sin(a) * R); });
  const p = A[L], q = A[(L + 1) % 3], mid = p.clone().add(q).multiplyScalar(0.5), d = q.clone().sub(p);
  const y = STICK_T / 2 + lay * STICK_T * 1.02 + STICK_T * 0.5;
  return { pos: V(mid.x, y, mid.z), ry: -Math.atan2(d.z, d.x), tilt: Math.atan2(STICK_T, s) }; }           // 한쪽 끝이 다음 막대 위로(세모를 포개는 방법)
function sqSlot(k) { const lay = Math.floor(k / 2), side = k % 2, h = 1.55;
  const y = STICK_T / 2 + lay * STICK_T * 0.98; const z = side ? h : -h;
  return lay % 2 === 0 ? { pos: V(0, y, z), ry: 0, tilt: 0 } : { pos: V(z, y, 0), ry: Math.PI / 2, tilt: 0 }; }
function placeStick(m, s) { m.position.copy(s.pos); m.rotation.set(0, s.ry, s.tilt || 0); }

// ───────── 매듭풀기: 육각 그림판 + 색깔끈 ─────────
const KN_C = ['#f48fb1', '#ffa726', '#b39ddb', '#3949ab', '#4dd0e1', '#ff7043', '#e53935', '#a1887f', '#1e88e5', '#283593'];
const KN_NAME = ['분홍', '주황', '연보라', '남색', '하늘', '귤색', '빨강', '갈색', '파랑', '진파랑'];
const HOLES = 22, HEX_R = 3.35, HOLE_R = 2.75, BOARD_T = 0.22;
function holePos(i) { const a = -Math.PI / 2 + (i + 0.5) / HOLES * Math.PI * 2; return V(Math.cos(a) * HOLE_R, BOARD_T, Math.sin(a) * HOLE_R); }
function makeKnotBoard() { const sh = new THREE.Shape(); const pts = [...Array(6)].map((_, i) => { const a = i / 6 * Math.PI * 2; return [Math.cos(a) * HEX_R, Math.sin(a) * HEX_R]; });
  const rc = 0.45; pts.forEach(([x, y], i) => { const [px, py] = pts[(i + 5) % 6], [nx, ny] = pts[(i + 1) % 6];
    const a = [x + (px - x) * rc / HEX_R, y + (py - y) * rc / HEX_R], b = [x + (nx - x) * rc / HEX_R, y + (ny - y) * rc / HEX_R];
    i ? sh.lineTo(...a) : sh.moveTo(...a); sh.quadraticCurveTo(x, y, ...b); });
  for (let i = 0; i < HOLES; i++) { const p = holePos(i), h = new THREE.Path(); h.absarc(p.x, -p.z, 0.12, 0, Math.PI * 2, true); sh.holes.push(h); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: BOARD_T, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 3, curveSegments: 24 });
  geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, mat('#1c1c1f', 0.7)); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
const KNOB_GEO = (() => { const sh = new THREE.Shape(); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, r = i % 2 ? 0.14 : 0.2; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const g2 = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }); g2.rotateX(-Math.PI / 2); return g2; })();
// 끈 한 줄: 양끝 꽃 모양 꼭지 + 가는 줄. a,b = 두 끝 위치, lift = 가운데 높이(겹친 순서)
function cordCurve(a, b, lift, slack = 0) { const m = a.clone().lerp(b, 0.5); m.y = Math.max(a.y, b.y) + lift;
  const n = V(-(b.z - a.z), 0, b.x - a.x).normalize().multiplyScalar(slack); m.add(n);
  return new THREE.CatmullRomCurve3([a.clone().add(V(0, 0.08, 0)), a.clone().lerp(m, 0.5).add(V(0, lift * 0.2, 0)), m, b.clone().lerp(m, 0.5).add(V(0, lift * 0.2, 0)), b.clone().add(V(0, 0.08, 0))]); }
function makeCord(ci) { const grp = new THREE.Group(); const c = KN_C[ci];
  const k1 = new THREE.Mesh(KNOB_GEO, mat(c, 0.4)), k2 = new THREE.Mesh(KNOB_GEO, mat(c, 0.4)); k1.castShadow = k2.castShadow = true;
  const line = new THREE.Mesh(new THREE.BufferGeometry(), mat(c, 0.5)); line.castShadow = true; grp.add(k1, k2, line);
  grp.userData = { k1, k2, line, c }; scene.add(grp); return grp; }
function setCord(cd, a, b, lift = 0.1, slack = 0) { const u = cd.userData; u.k1.position.copy(a); u.k2.position.copy(b);
  u.line.geometry.dispose(); u.line.geometry = new THREE.TubeGeometry(cordCurve(a, b, lift, slack), 40, 0.035, 6); }

// ───────── 스트로우 블록 ─────────
const STR_C = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5'];
const STR_M = STR_C.map(c => mat(c, 0.35));
const HUB_M = mat('#f6c21a', 0.45);
function makeHub() { const grp = new THREE.Group(); const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), HUB_M); core.castShadow = true; grp.add(core);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.24, 8), HUB_M);
    p.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0); p.rotation.z = a - Math.PI / 2; p.castShadow = true; grp.add(p); }
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), HUB_M); b.position.z = s * 0.14; grp.add(b); }
  scene.add(grp); return grp; }
// 빨대 한 개: 점 목록(곡선)을 따라 굵은 관
function makeStraw(ci, pts) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.085, 10), STR_M[ci % 5]); m.castShadow = true; scene.add(m); m.userData.ci = ci; return m; }
function setStraw(m, pts) { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.085, 10); }
const line = (a, b, n = 8) => [...Array(n + 1)].map((_, i) => a.clone().lerp(b, i / n));
const arc = (c, r, a0, a1, n = 16) => [...Array(n + 1)].map((_, i) => { const a = a0 + (a1 - a0) * i / n; return V(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, c.z); });
// 도형 설계: { hubs:[V], straws:[[ci, pts]] } (세로로 세운 판: x 가로, y 세로)
function shapeCircle(c = V(0, 3.2, 0), r = 2.0) { const hubs = [0, 1, 2, 3].map(i => V(c.x + Math.cos(Math.PI / 2 + i * Math.PI / 2) * r, c.y + Math.sin(Math.PI / 2 + i * Math.PI / 2) * r, 0));
  return { hubs, straws: [0, 1, 2, 3].map(i => [i, arc(c, r, Math.PI / 2 + i * Math.PI / 2 + 0.07, Math.PI / 2 + (i + 1) * Math.PI / 2 - 0.07)]) }; }
function shapeTri(c = V(0, 3.0, 0), s = 3.4, up = true) { const R = s / Math.sqrt(3), o = up ? Math.PI / 2 : -Math.PI / 2;
  const hubs = [0, 1, 2].map(i => V(c.x + Math.cos(o + i * 2 * Math.PI / 3) * R, c.y + Math.sin(o + i * 2 * Math.PI / 3) * R, 0));
  return { hubs, straws: [0, 1, 2].map(i => [i + 1, line(hubs[i].clone().lerp(hubs[(i + 1) % 3], 0.05), hubs[i].clone().lerp(hubs[(i + 1) % 3], 0.95))]) }; }
function shapeIce() { const t = shapeTri(V(0, 2.2, 0), 3.0, false); const a = t.hubs[1], b = t.hubs[2];   // 뒤집은 세모 위에 동그라미
  const c = a.clone().lerp(b, 0.5).add(V(0, 1.35, 0)), r = c.distanceTo(a), top = V(c.x, c.y + r, 0);
  const aA = Math.atan2(a.y - c.y, a.x - c.x), aB = Math.atan2(b.y - c.y, b.x - c.x);
  return { hubs: [...t.hubs, top], straws: [...t.straws, [4, arc(c, r, aA, Math.PI / 2 - 0.06)], [0, arc(c, r, Math.PI / 2 + 0.06, aB + Math.PI * 2)]] }; }
function shapeSquare(c = V(0, 3.1, 0), s = 3.3, rot = 0) { const hubs = [0, 1, 2, 3].map(i => { const a = rot + Math.PI / 4 + i * Math.PI / 2, R = s / Math.SQRT2; return V(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R, 0); });
  return { hubs, straws: [0, 1, 2, 3].map(i => [i, line(hubs[i].clone().lerp(hubs[(i + 1) % 4], 0.05), hubs[i].clone().lerp(hubs[(i + 1) % 4], 0.95))]) }; }
function shapeFish() { const N = V(2.4, 0, 0), J = V(-1.3, 0, 0), T1 = V(-2.7, 1.25, 0), T2 = V(-2.7, -1.25, 0);   // 둥근 몸통 + 세모 꼬리
  const bez = (a, c, b, n = 16) => [...Array(n + 1)].map((_, i) => { const u = i / n; return a.clone().multiplyScalar((1 - u) ** 2).add(c.clone().multiplyScalar(2 * u * (1 - u))).add(b.clone().multiplyScalar(u * u)); });
  const seg = (a, b) => line(a.clone().lerp(b, 0.06), a.clone().lerp(b, 0.94));
  return { hubs: [N, J, T1, T2], eye: V(1.3, 0.35, 0.1), straws: [[4, bez(J, V(0.5, 2.6, 0), N).slice(1, -1)], [3, bez(J, V(0.5, -2.6, 0), N).slice(1, -1)], [0, seg(J, T1)], [1, seg(T1, T2)], [2, seg(T2, J)]] }; }
function shapeHeart() { const bot = V(0, 0.9, 0), l = V(-2.1, 3.3, 0), r = V(2.1, 3.3, 0), mid = V(0, 3.6, 0);
  const cl = l.clone().lerp(mid, 0.5).add(V(0, 0.1, 0)), cr = r.clone().lerp(mid, 0.5).add(V(0, 0.1, 0)), rr = cl.distanceTo(l);
  const seg = (a, b) => line(a.clone().lerp(b, 0.05), a.clone().lerp(b, 0.95));
  return { hubs: [bot, l, r, mid], straws: [[0, seg(bot, l)], [0, seg(r, bot)], [2, arc(cl, rr, Math.PI + 0.1, 0.05)], [1, arc(cr, rr, Math.PI - 0.05, -0.1)]] }; }
function buildShape(sp, scale = 1, off = V(0, 0, 0)) {   // off = 도형 가운데가 올 자리
  const all = [...sp.hubs, ...sp.straws.flatMap(([, p]) => p)], bb = new THREE.Box3().setFromPoints(all), ctr = bb.getCenter(V(0, 0, 0));
  const T = p => p.clone().sub(ctr).multiplyScalar(scale).add(off);
  const res = { hubs: sp.hubs.map(h => { const m = makeHub(); m.position.copy(T(h)); m.scale.setScalar(Math.max(0.8, scale)); return m; }), straws: sp.straws.map(([ci, pts]) => makeStraw(ci, pts.map(T))) };
  if (sp.eye) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), mat('#1f2a37', 0.3)); e.position.copy(T(sp.eye)); scene.add(e); res.eye = e; }
  return res; }

// ───────── 고리 블록(체인) ─────────
const LINK_C = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'];
const LINK_M = LINK_C.map(c => mat(c, 0.35));
const LINK_GEO = (() => { const L = 0.5, R = 0.22, pts = [];
  for (let i = 0; i <= 40; i++) { const u = i / 40; let p;          // 틈(금) 있는 길쭉한 고리
    const per = 2 * L + 2 * Math.PI * R, s = 0.04 + u * (per - 0.08);
    if (s < L) p = V(-L / 2 + s, 0, R); else if (s < L + Math.PI * R) { const a = (s - L) / R; p = V(L / 2 + Math.sin(a) * R, 0, Math.cos(a) * R); }
    else if (s < 2 * L + Math.PI * R) p = V(L / 2 - (s - L - Math.PI * R), 0, -R); else { const a = (s - 2 * L - Math.PI * R) / R; p = V(-L / 2 - Math.sin(a) * R, 0, -Math.cos(a) * R); }
    pts.push(p); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.065, 10); })();
const LINK_SP = 0.66;
function makeLink(ci) { const m = new THREE.Mesh(LINK_GEO, LINK_M[ci % 6]); m.castShadow = true; scene.add(m); return m; }
// 곡선을 따라 고리를 사슬처럼 놓기(번갈아 눕히고 세움)
function chainOn(curve, links, closed = true, y = 0.09) { const n = links.length, L = curve.getLength();
  links.forEach((m, i) => { const u = closed ? i / n : (i * LINK_SP) / L; const p = curve.getPointAt(Math.min(1, u)), tg = curve.getTangentAt(Math.min(1, u));
    m.position.set(p.x, y + (i % 2 ? 0.07 : 0), p.z); m.rotation.set(0, -Math.atan2(tg.z, tg.x), 0); if (i % 2) m.rotateX(Math.PI / 2 * 0.85); }); }
const circleCurve = (c, r) => new THREE.CatmullRomCurve3([...Array(24)].map((_, i) => V(c.x + Math.cos(i / 24 * Math.PI * 2) * r, 0, c.z + Math.sin(i / 24 * Math.PI * 2) * r)), true);
const polyline = pts => new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.2);

// ═════════ 미리보기(정지 화면) ═════════
function pvSticks() { setCam(V(0, 13, 7.5), V(0, 0, 0.6));
  const tri = []; for (let k = 0; k < 24; k++) { const m = makeStick(k); const s = triSlot(k); placeStick(m, s); m.position.x -= 3.2; tri.push(m); }
  const sq = []; for (let k = 0; k < 24; k++) { const m = makeStick(k + 3); placeStick(m, sqSlot(k)); m.position.x += 3.4; sq.push(m); }
  return { T: 1, frame() { render3D(); title('막대기를 서로 포개어 높이 쌓아요', 1); const [x1, y1] = proj(V(-3.2, 0, 3.0)), [x2, y2] = proj(V(3.4, 0, 3.0));
    pill('세모', x1, y1 + 40, 1, { size: 48, bg: '#1f2a37' }); pill('네모', x2, y2 + 40, 1, { size: 48, bg: '#1f2a37' }); badge('색깔 막대기 25개', 1); } }; }
function pvKnot() { setCam(V(0, 12.5, 4.5), V(0, 0, 0.3));
  const b = makeKnotBoard(); const pairs = [[0, 11], [2, 13], [4, 15], [6, 17], [8, 19], [10, 21], [1, 9], [3, 16], [5, 20], [7, 14]];
  pairs.forEach(([a, c], i) => { const cd = makeCord(i); setCord(cd, holePos(a), holePos(c), 0.08 + i * 0.05); });
  return { T: 1, frame() { render3D(); title('가장 위에 있는 끈부터 하나씩 빼요', 1); badge('구멍 22개 · 색깔끈 10개 → 구멍 2개가 남아요', 1); } }; }
function pvStraw() { setCam(V(0, 3.0, 15.5), V(0, 3.0, 0)); table.visible = false;
  const L = [['동그라미', shapeCircle(V(0, 0, 0), 2.0), -6.0, 5.0], ['세모', shapeTri(V(0, 0, 0), 3.4), -2.0, 5.0], ['아이스크림', shapeIce(), 2.0, 4.6], ['네모', shapeSquare(V(0, 0, 0), 3.3), 6.0, 5.0],
    ['물고기', shapeFish(), -4.0, 0.4], ['하트', shapeHeart(), 3.0, 0.4]];
  L.forEach(([, sp, x, y]) => buildShape(sp, 0.6, V(x, y, 0)));
  return { T: 1, frame() { render3D(); title('빨대 블록과 노란 꽂이로 모양 만들기', 1);
    L.forEach(([s, , x, y]) => { const [px, py] = proj(V(x, y - 1.75, 0)); pill(s, px, py, 1, { size: 34, bg: '#1f2a37' }); }); } }; }
function pvRing() { setCam(V(0, 12.5, 5.5), V(0, 0, 0.4));
  const crown = [...Array(20)].map((_, i) => makeLink(i)); chainOn(circleCurve(V(-4.2, 0, -0.6), 20 * LINK_SP / (2 * Math.PI)), crown);
  const brace = [...Array(8)].map((_, i) => makeLink(i + 2)); chainOn(circleCurve(V(-4.2, 0, 3.4), 8 * LINK_SP / (2 * Math.PI)), brace);
  const hp = []; for (let i = 0; i <= 48; i++) { const t = i / 48 * Math.PI * 2; hp.push(V(16 * Math.sin(t) ** 3, 0, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))).multiplyScalar(0.15).add(V(2.6, 0, 0.3))); }
  const hc = new THREE.CatmullRomCurve3(hp, true); const heart = [...Array(Math.round(hc.getLength() / LINK_SP))].map((_, i) => makeLink(i)); chainOn(hc, heart);
  return { T: 1, frame() { render3D(); title('고리를 이어 왕관·팔찌·하트를 만들어요', 1);
    [['왕관 20개', -4.2, -2.9], ['팔찌 8개', -4.2, 4.6], ['하트', 2.6, 3.2]].forEach(([s, x, z]) => { const [px, py] = proj(V(x, 0, z)); pill(s, px, py, 1, { size: 40, bg: '#1f2a37' }); }); } }; }

// 10주차 거울반사 그림 카드 10장 (김유천 대리님 카톡 2026-12-03 사진을 보고 다시 그림)
// 그림판 600×420, 가운데 세로선 x=300 기준 좌우 대칭. 반쪽 카드 = 왼쪽 절반(x 0~300).
const MC_NAMES = ['하트', '별', '꽃', '태양', '십자가', '나무', '동그라미', '세모', '네모', '톱니바퀴'];
function mcPoly(pts) { return 'M' + pts.map(p => p.join(' ')).join(' L') + ' Z'; }
function mcEll(cx, cy, rx, ry) { return `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`; }
function mcMirror(left) { return left.concat(left.slice().reverse().map(([x, y]) => [600 - x, y])); }
const MC_RED = '#e8403c', MC_BLUE = '#2f6fd6', MC_YEL = '#f5c518', MC_GRN = '#5aae3c', MC_ORG = '#f07a2a', MC_PUR = '#7a4bc4', MC_WHT = '#ffffff';
const MC_ART = [
  // 1 하트 + 파란 받침
  [['M300 250 C 250 215, 150 165, 158 98 C 165 50, 245 42, 300 98 C 355 42, 435 50, 442 98 C 450 165, 350 215, 300 250 Z', MC_RED],
   [mcEll(205, 95, 22, 12), MC_WHT, 'none'], [mcEll(395, 95, 22, 12), MC_WHT, 'none'],
   [mcPoly([[195, 268], [405, 268], [405, 330], [195, 330]]), MC_BLUE]],
  // 2 별 + 보라 반달
  [['M190 345 A110 110 0 0 1 410 345 Z', MC_PUR],
   [mcPoly([...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 52 : 128; return [300 + Math.cos(a) * r, 175 + Math.sin(a) * r]; })), MC_YEL]],
  // 3 꽃
  [[mcEll(165, 210, 62, 34), MC_YEL], [mcEll(435, 210, 62, 34), MC_YEL],
   [mcEll(238, 148, 62, 46), MC_ORG], [mcEll(362, 148, 62, 46), MC_ORG], [mcEll(238, 272, 62, 46), MC_ORG], [mcEll(362, 272, 62, 46), MC_ORG],
   [mcEll(300, 210, 78, 44), MC_GRN]],
  // 4 태양
  [...[...Array(12)].map((_, k) => { const a = (15 + k * 30) * Math.PI / 180, d = 0.17, P = r => [300 + Math.cos(a) * r, 210 - Math.sin(a) * r];
    const L = [300 + Math.cos(a + d) * 92, 210 - Math.sin(a + d) * 92], R = [300 + Math.cos(a - d) * 92, 210 - Math.sin(a - d) * 92]; return [mcPoly([L, P(170), R]), MC_ORG]; }),
   [mcEll(300, 210, 108, 108), MC_YEL]],
  // 5 십자가
  [[mcPoly(mcMirror([[262, 55], [262, 108], [212, 108], [212, 160], [150, 160], [150, 260], [212, 260], [212, 312], [262, 312], [262, 365]])), MC_BLUE],
   [mcEll(300, 210, 56, 42), MC_YEL]],
  // 6 나무 (네잎 모양 + 노란 마름모)
  [['CLOVER', MC_GRN], [mcPoly([[300, 138], [372, 210], [300, 282], [228, 210]]), MC_YEL]],
  // 7 동그라미
  [[mcEll(300, 210, 152, 122), MC_PUR], [mcEll(300, 210, 108, 84), MC_WHT], [mcEll(300, 210, 62, 46), MC_YEL]],
  // 8 세모 (마름모 겹)
  [[mcPoly([[300, 80], [480, 210], [300, 340], [120, 210]]), MC_RED], [mcPoly([[300, 130], [410, 210], [300, 290], [190, 210]]), MC_WHT], [mcPoly([[300, 168], [358, 210], [300, 252], [242, 210]]), MC_YEL]],
  // 9 네모
  [[mcPoly([[128, 88], [472, 88], [472, 332], [128, 332]]), MC_BLUE], [mcPoly([[172, 124], [428, 124], [428, 296], [172, 296]]), MC_WHT],
   [mcPoly([[208, 154], [392, 154], [392, 266], [208, 266]]), MC_YEL], [mcPoly([[244, 184], [356, 184], [356, 236], [244, 236]]), MC_RED]],
  // 10 톱니바퀴
  [[mcPoly([...Array(64)].map((_, i) => { const k = Math.floor(i / 4), j = i % 4, base = Math.PI / 2 + k * Math.PI * 2 / 16, w = Math.PI * 2 / 16;
     const a = base + [-0.42, -0.24, 0.24, 0.42][j] * w, r = (j === 0 || j === 3) ? 128 : 160; return [300 + Math.cos(a) * r, 210 - Math.sin(a) * r]; })), MC_GRN],
   [mcEll(300, 210, 96, 96), MC_WHT], [mcEll(300, 210, 56, 46), MC_RED]],
];
// 카드 그리기: g = 2D context, (ox, oy) 왼쪽 위, s = 배율. half=true 이면 왼쪽 절반만(오른쪽 끝에 검은 선)
function mcDraw(g, idx, ox, oy, s, half) {
  g.save(); g.translate(ox, oy); g.scale(s, s);
  g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, half ? 300 : 600, 420);
  if (half) { g.beginPath(); g.rect(0, 0, 300, 420); g.clip(); }
  g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#151515';
  for (const [d, fill, st] of MC_ART[idx]) {
    if (d === 'CLOVER') { const cs = [[240, 150], [360, 150], [240, 270], [360, 270]];
      cs.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 72, 0, Math.PI * 2); g.stroke(); });
      g.fillStyle = fill; cs.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 68, 0, Math.PI * 2); g.fill(); }); g.fillRect(240, 150, 120, 120); continue; }
    const p = new Path2D(d); g.fillStyle = fill; g.fill(p); if (st !== 'none') g.stroke(p); }
  g.restore();
  if (half) { g.save(); g.fillStyle = '#151515'; g.fillRect(ox + 300 * s - 5 * s, oy, 5 * s, 420 * s); g.restore(); }
}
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
