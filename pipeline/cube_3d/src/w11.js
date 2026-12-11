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
