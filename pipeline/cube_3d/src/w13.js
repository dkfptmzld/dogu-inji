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
  const sl = add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.5, 11, 24), mat('#8ec5e8', 0.8))); sl.rotation.x = Math.PI / 2; sl.position.set(0, 0, 5.9); sl.scale.set(1.0, 1, 0.82);
  // 손 방향 고정: 손가락은 집게 끝(-z) 쪽으로 비스듬히 아래, 손등은 위. 검지·엄지 사이 가운데를 집게 쥐는 자리에 맞춤
  const f = V(0, -0.5, -1).normalize(), sd = V(1, 0, 0), u2 = sd.clone().cross(f).negate().normalize();
  const bq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(sd, u2, f.clone().negate()));
  const g = new THREE.Group(); g.add(hand); hand.quaternion.copy(bq);
  const mid = th.pad.clone().add(idx.pad).multiplyScalar(0.5).applyQuaternion(bq); hand.position.copy(V(0, 0.03, 0.95)).sub(mid);
  return g; }
// ═════════ 13주차: 기하문양블록(13-1) · 뒤집어라 엎어라(13-2) ═════════
// 김유천 대리님 카톡(2026-12-21~22) 영상 14개 받아쓰기 기준. 화면 글씨는 받아쓰기·카톡 내용만 쓴다("없는건 만들지마").
// 장면 201~205 → videos/13-1/1~5 (소개·준비물·모양 분류·작품 만들기·정리)
// 장면 211~219 → videos/13-2/1~9 (소개·준비물·그만!·손·숟가락·젓가락 연습·젓가락·숟가락+젓가락·정리)
// 손(makeGripHand)은 빌드할 때 w12_scenes.js에서 가져온다(build_w13.sh).
import DOAN1 from '../assets13/doan1.jpg';
import DOAN2 from '../assets13/doan2.jpg';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const fin = (t, T) => { fade(1 - clamp(t / 0.4)); fade(clamp((t - (T - 0.5)) / 0.5)); };
function counter(text, a, x = W - 230, y = 200) { pill(text, x, y, a, { size: 64, bg: '#1f2a37' }); }
function labelAt(v, text, a, opt = {}) { if (a <= 0) return; const [x, y] = proj(v); pill(text, x, y + (opt.dy || 0), a, { size: opt.size || 40, bg: opt.bg || '#1f2a37', color: opt.color }); }
let SEED = 13; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };
table.scale.setScalar(6); table.material.map.repeat.set(18, 18);
function rrect(w, d, r) { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function makeTray(x, z, w, d, h, col, inner) { const grp = new THREE.Group(), th = 0.12;
  const wall = rrect(w, d, 0.35); wall.holes.push(rrect(w - 2 * th, d - 2 * th, 0.35 - th));
  const wg = new THREE.ExtrudeGeometry(wall, { depth: h, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }); wg.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(wg, mat(col, 0.7)); m.castShadow = m.receiveShadow = true; grp.add(m);
  const bg = new THREE.ExtrudeGeometry(rrect(w - 0.06, d - 0.06, 0.33), { depth: 0.06, bevelEnabled: false }); bg.rotateX(-Math.PI / 2);
  const b = new THREE.Mesh(bg, mat(inner, 0.8)); b.receiveShadow = true; grp.add(b); grp.position.set(x, 0, z); scene.add(grp); return grp; }
// 끝에 '만세!'
function hooray(a, t) { if (a <= 0) return; g.save(); g.translate(W - 390, 800); const s = 1 + 0.05 * Math.sin(t * 9); g.scale(s, s); pill('만세!', 0, 0, a, { size: 120, bg: '#e53935' }); g.restore(); }

// ═════════ 13-1 기하문양블록 ═════════
const BC = { pink: '#ff8fce', white: '#eef0f4', lime: '#a4dc4a', salmon: '#ff9a8a', yellow: '#f0dc5a', sky: '#35b8ea', mint: '#5fd3cf' };
const BM = Object.fromEntries(Object.entries(BC).map(([k, c]) => [k, mat(c, 0.35)]));
const BT = 0.15, SLOT = 0.27, BARW = 0.075, deg = a => a * Math.PI / 180;
// 모양: 바깥 윤곽 점(x, z)과 홈 방향(도, 0=오른쪽, 90=앞쪽)
const poly = (pts, r) => { const s = new THREE.Shape(), n = pts.length; pts.forEach((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; const m = (q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * r / L, p[1] + (q[1] - p[1]) * r / L]; };
    const u = m(a), v = m(b); i ? s.lineTo(...u) : s.moveTo(...u); s.quadraticCurveTo(p[0], p[1], ...v); }); s.closePath(); return s.getSpacedPoints(300).map(p => [p.x, p.y]); };
const ring = (n, R, a0) => [...Array(n)].map((_, i) => [Math.cos(deg(a0 + i * 360 / n)) * R, Math.sin(deg(a0 + i * 360 / n)) * R]);
const oval = (a, b) => [...Array(300)].map((_, i) => [Math.cos(i / 300 * Math.PI * 2) * a, Math.sin(i / 300 * Math.PI * 2) * b]);
const SHAPES = { rect: { pts: poly([[-0.58, -0.78], [0.58, -0.78], [0.58, 0.78], [-0.58, 0.78]], 0.26), n: [0, 90, 180, 270] }, square: { pts: poly([[-0.64, -0.64], [0.64, -0.64], [0.64, 0.64], [-0.64, 0.64]], 0.28), n: [0, 90, 180, 270] },
  oval: { pts: oval(0.76, 0.56), n: [0, 90, 180, 270] }, tri: { pts: poly(ring(3, 0.98, -90), 0.24), n: [90, 210, 330] },
  penta: { pts: poly(ring(5, 0.76, -90), 0.24), n: [18, 90, 162, 234, 306] }, circle: { pts: oval(0.65, 0.65), n: [0, 45, 90, 135, 180, 225, 270, 315] },
  // 작품 연결용: 비스듬한 날개 홈이 있는 동그라미
  circW: { pts: oval(0.65, 0.65), n: [20, 70, 90, 110, 160, 215, 270, 325] }, circL: { pts: oval(0.65, 0.65), n: [200, 270, 340, 45, 90, 135] } };
function edgeR(sh, a) { const d = [Math.cos(deg(a)), Math.sin(deg(a))]; let best = 0, e = 9; SHAPES[sh].pts.forEach(([x, z]) => { const u = x * d[0] + z * d[1], v = Math.abs(-x * d[1] + z * d[0]); if (u > 0 && v < e) { e = v; best = u; } }); return best; }
// 납작한 블록: 홈이 파인 바깥 테두리 + 가운데 고리 + 살
const BGEO = {}; function blockGeo(sh) { if (BGEO[sh]) return BGEO[sh]; const { pts, n } = SHAPES[sh], L = [];
  const bar = (a, b, w = BARW) => { const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz); if (len < 1e-4) return; const g2 = new THREE.BoxGeometry(len, BT, w); g2.rotateY(-Math.atan2(dz, dx)); g2.translate((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); L.push(g2); };
  const dot = (p, w = BARW) => { const g2 = new THREE.CylinderGeometry(w / 2, w / 2, BT, 12); g2.translate(p[0], 0, p[1]); L.push(g2); };
  const inset = pts.map(([x, z]) => { const r = Math.hypot(x, z); return [x * (1 - BARW / 2 / r), z * (1 - BARW / 2 / r)]; });
  const hw = 0.085 + BARW / 2; let out = [];
  const notchOf = p => n.find(a => { const d = [Math.cos(deg(a)), Math.sin(deg(a))]; return p[0] * d[0] + p[1] * d[1] > 0 && Math.abs(-p[0] * d[1] + p[1] * d[0]) < hw; });
  let start = inset.findIndex(p => notchOf(p) === undefined), prev; const N = inset.length;
  for (let k = 0; k <= N; k++) { const p = inset[(start + k) % N], a = notchOf(p); if (a === undefined) { out.push(p); prev = undefined; continue; }
    if (prev !== a) { const d = [Math.cos(deg(a)), Math.sin(deg(a))], nn = [-d[1], d[0]], R0 = edgeR(sh, a), s0 = Math.sign(p[0] * nn[0] + p[1] * nn[1]) || -1, r1 = R0 - SLOT - BARW / 2; const at = (r, s) => [d[0] * r + nn[0] * s, d[1] * r + nn[1] * s];
      const rim = s => { let b = null, e = 9; inset.forEach(q => { const u = q[0] * d[0] + q[1] * d[1], v = q[0] * nn[0] + q[1] * nn[1]; if (u > 0 && Math.abs(v - s) < e) { e = Math.abs(v - s); b = u; } }); return b; };
      out.push(at(rim(s0 * hw), s0 * hw), at(r1, s0 * hw), at(r1, -s0 * hw), at(rim(-s0 * hw), -s0 * hw)); } prev = a; }
  for (let i = 0; i < out.length; i++) { bar(out[i], out[(i + 1) % out.length]); dot(out[i]); }
  const rr = sh === 'tri' ? 0.14 : sh === 'circle' || sh[4] ? 0.17 : 0.2; const R2 = [...Array(24)].map((_, i) => [Math.cos(i / 24 * Math.PI * 2) * rr, Math.sin(i / 24 * Math.PI * 2) * rr]); R2.forEach((p, i) => bar(p, R2[(i + 1) % 24]));
  const srt = [...n].sort((a, b) => a - b); srt.forEach((a, i) => { const d = [Math.cos(deg(a)), Math.sin(deg(a))], R0 = edgeR(sh, a) - SLOT; if (R0 > rr) bar([d[0] * rr, d[1] * rr], [d[0] * R0, d[1] * R0]);
    let b = srt[(i + 1) % srt.length]; if (b <= a) b += 360; const m = (a + b) / 2, e = [Math.cos(deg(m)), Math.sin(deg(m))], R1 = edgeR(sh, m) - BARW / 2; if (srt.length < 7) bar([e[0] * rr, e[1] * rr], [e[0] * R1, e[1] * R1]);
    // 칸 안쪽 작은 살(ㅅ 모양)
    if (srt.length < 7) [-1, 1].forEach(s => { const q = m + s * 17, f = [Math.cos(deg(q)), Math.sin(deg(q))], rq = edgeR(sh, q) - BARW / 2; bar([e[0] * (rr + (R1 - rr) * 0.45), e[1] * (rr + (R1 - rr) * 0.45)], [f[0] * rq, f[1] * rq], 0.055); }); });
  return BGEO[sh] = mergeGeometries(L.map(x => x.toNonIndexed())); }
function makeBlock(sh, col) { const o = new THREE.Group(), m = new THREE.Mesh(blockGeo(sh), BM[col]); m.castShadow = m.receiveShadow = true; o.add(m); o.userData = { sh, col, m }; scene.add(o); return o; }
const FLAT = new THREE.Quaternion();
// 방향 a(도)로 세운 블록 자세: 판이 a방향과 위쪽을 품는다. spin = 블록 자체 돌림
const upQ = (a) => new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, -deg(a), 0, 'YXZ'));
// 작품(대리님이 만든 모양): 세모-네모-동그라미(날개 2)-다리 4. cols 순서대로 13개
function rocket(cols, mirror = false) { const L = [], y = 0.72; let v = 0; const [c0, c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12] = cols; const OV = 2 * SLOT - 0.02;
  const flat = (sh, col, u, w) => L.push({ sh, col, p: V(u, y, w), q: FLAT.clone(), spin: 0 }); const up = (sh, col, u, w, a, spin = 0) => L.push({ sh, col, p: V(u, y, w), q: upQ(a), spin });
  const sq = 0.64; flat('tri', c0, 0, 0); v = edgeR('tri', 90) + sq - OV; up('square', c1, 0, v, 90); v += sq + 0.78 - OV; flat('rect', c2, 0, v); v += 0.78 + sq - OV; up('square', c3, 0, v, 90); v += sq + 0.65 - OV; flat('circW', c4, 0, v);
  const w1 = v, dd = 0.65 + sq - OV; [[20, c5], [160, c6]].forEach(([a, c]) => up('square', c, Math.cos(deg(a)) * dd, w1 + Math.sin(deg(a)) * dd, a));
  v += 0.65 + 0.78 - OV; up('rect', c7, 0, v, 90, Math.PI / 2); v += 0.78 + 0.65 - OV; flat('circle', c8, 0, v);
  [[225, c9], [315, c10], [135, c11], [45, c12]].forEach(([a, c]) => up('square', c, Math.cos(deg(a)) * dd, v + Math.sin(deg(a)) * dd, a)); L.w1 = w1; L.end = v; L.dd = dd; return L; }
const RC1 = ['lime', 'white', 'pink', 'lime', 'sky', 'salmon', 'pink', 'mint', 'white', 'white', 'white', 'yellow', 'mint'], RC2 = ['yellow', 'pink', 'sky', 'white', 'salmon', 'lime', 'yellow', 'pink', 'mint', 'sky', 'lime', 'pink', 'yellow'];
function setBlock(o, s, off, sc = 1) { o.position.copy(s.p).multiplyScalar(sc).add(off); o.quaternion.copy(s.q); o.children[0].rotation.y = s.spin || 0; o.scale.setScalar(sc); }
function flyBlock(o, fromP, s, off, sc, p, h = 1.6) { const q = ease(p), to = s.p.clone().multiplyScalar(sc).add(off); o.position.copy(fromP).lerp(to, q); o.position.y += Math.sin(q * Math.PI) * h; o.quaternion.copy(FLAT).slerp(s.q, clamp(q * 1.2)); o.children[0].rotation.y = s.spin || 0; o.scale.setScalar(sc); }
// 도안 종이(세로 A4)
const IMGS = []; function sheetTex(src) { const im = new Image(); im.src = src; const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; IMGS.push(im.decode().then(() => { t.needsUpdate = true; })); return t; }
const SH_W = 4.0, SH_H = 5.66;
function makeSheet(src, x, z, ry = 0) { const grp = new THREE.Group(); const b = new THREE.Mesh(new RoundedBoxGeometry(SH_W + 0.12, 0.05, SH_H + 0.12, 2, 0.02), mat('#f7f7f7', 0.25)); b.position.y = 0.025; b.castShadow = b.receiveShadow = true; grp.add(b);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(SH_W, SH_H), new THREE.MeshStandardMaterial({ map: sheetTex(src), roughness: 0.4 })); f.rotation.x = -Math.PI / 2; f.position.y = 0.053; f.receiveShadow = true; grp.add(f);
  grp.position.set(x, 0, z); grp.rotation.y = ry; scene.add(grp); return grp; }
// 블록 30개: 6가지 모양 × 5개
const SIX = ['rect', 'square', 'oval', 'tri', 'penta', 'circle'], SIXC = { rect: 'pink', square: 'white', oval: 'lime', tri: 'salmon', penta: 'yellow', circle: 'sky' };
const CK = Object.keys(BC); const set30 = () => SIX.flatMap((sh, i) => [...Array(5)].map((_, j) => makeBlock(sh, j === 0 ? SIXC[sh] : CK[(CK.indexOf(SIXC[sh]) + j * 2 + i) % 7])));
const YB = BT / 2 + 0.01;

// 1 소개: 6가지 모양 → 꾹 눌러 끼우기 → 작품
function s201() { setCam(V(0, 11.0, 5.4), V(0, 0, -0.1)); const six = SIX.map(sh => makeBlock(sh, SIXC[sh])); const R = rocket(RC1), bs = R.map(s => makeBlock(s.sh, s.col)), sc = 0.8, off = V(3.4, 0, -2.45);
  const A0 = 0.8, M0 = 3.2, MD = 0.42, T = M0 + 13 * MD + 4.2; six.forEach((_, i) => ev(A0 + i * 0.22, 'pop', i)); bs.forEach((_, i) => ev(M0 + i * MD + 0.4, 'tok', i % 8)); ev(M0 + 13 * MD + 0.4, 'ding');
  return { T, frame(t) { six.forEach((o, i) => { const s = Math.max(0.001, easeOut(clamp((t - A0 - i * 0.22) / 0.35))) * 1.15; o.scale.setScalar(s); o.position.set(-5.2 + (i % 3) * 2.1, YB, -1.3 + Math.floor(i / 3) * 2.4); });
    bs.forEach((o, i) => { const p = clamp((t - M0 - i * MD) / 0.5); o.visible = p > 0; flyBlock(o, V(off.x + (i % 2 ? 2.6 : -2.6), 1.6, off.z + R[i].p.z * sc), R[i], off, sc, p, 0.8); });
    render3D(); title('여러 가지 모양의 블록을 손으로 꾹 눌러 끼워', win(t, 0.3, M0 + 2.2)); title('창의력을 발휘하여 다양한 작품을 만들어 보는 활동이에요', win(t, M0 + 2.2, T - 0.4)); fin(t, T); } }; }
// 2 준비물 (한꺼번에)
function s202() { setCam(V(0.2, 13.8, 6.8), V(0.2, 0, 0.3)); const d1 = makeSheet(DOAN2, -5.7, 0), d2 = makeSheet(DOAN1, -1.55, 0); const bs = set30(); const plate = makeTray(6.7, 2.4, 2.5, 1.8, 0.45, '#b98a5c', '#c99e70'), pouch = yellowPouch(6.7, -0.9); pouch.scale.setScalar(0.85);
  const A0 = 1.0, H1 = 5.4, T = 11.5; ev(A0, 'pop'); ev(A0 + 0.5, 'ding'); SEED = 9; const ry = bs.map(() => (rnd() - 0.5) * 0.9), perm = bs.map((_, i) => (i * 7) % 30);
  return { T, frame(t) { const s = Math.max(0.001, easeOut(clamp((t - A0) / 0.4))); [d1, d2, plate].forEach(o => o.scale.setScalar(s)); pouch.scale.setScalar(0.85 * s);
    bs.forEach((o, i) => { const j = perm[i]; o.scale.setScalar(0.56 * s); o.position.set(1.35 + (j % 4) * 0.97 + (j > 27 ? 0.97 : 0), YB, -2.75 + Math.floor(j / 4) * 0.84); o.rotation.y = ry[i]; });
    render3D(); const a = win(t, A0 + 0.5, T - 0.4); labelAt(V(6.5, 0.4, 0.75), '블록이 들어 있는 주머니', a, { size: 34, bg: '#b58900' }); labelAt(V(2.8, 0.1, 3.95), '블록 30개', a, { size: 40, bg: ACC }); labelAt(V(6.6, 0.3, 3.95), '블록을 담을 앞접시', a, { size: 34, bg: '#8d6e4a' }); labelAt(V(-3.6, 0.1, 3.5), '참고하여 만들 도안 2장', a, { size: 38 });
    title('준비물은 블록이 들어 있는 주머니, 블록 30개', win(t, 0.3, H1)); title('블록을 담을 앞접시, 참고하여 만들 도안 2장이에요', win(t, H1, T - 0.4)); fin(t, T); } }; }
// 3 모양 분류: 색깔 상관없이 같은 모양끼리
function s203() { setCam(V(0, 12.0, 5.4), V(0, 0, 0.2)); const bs = set30(); SEED = 21; const ord = bs.map((_, i) => (i * 11 + 4) % 30), mess = bs.map((_, i) => { const j = ord[i]; return [V(-4.6 + (j % 8) * 1.3 + (rnd() - 0.5) * 0.4, YB + 0.02 * (i % 3), -2.6 + Math.floor(j / 8) * 1.6 + (rnd() - 0.5) * 0.4), rnd() * 6]; });
  const cell = (k, j) => V(-6.0 + k * 2.4, YB, -2.55 + j * 1.38); const S0 = 3.2, SD = 0.42, T = S0 + 30 * SD + 4.4; bs.forEach((_, i) => ev(S0 + i * SD + 0.4, 'tok', i % 5)); for (let k = 0; k < 6; k++) ev(S0 + (k * 5 + 5) * SD + 0.1, 'pop'); ev(T - 3.6, 'ding');
  return { T, frame(t) { bs.forEach((o, i) => { const k = Math.floor(i / 5), j = i % 5, p = ez(t, S0 + i * SD, 0.5), [m, r] = mess[i]; o.position.copy(m).lerp(cell(k, j), p); o.position.y += Math.sin(p * Math.PI) * 1.2; o.rotation.y = r * (1 - p); o.scale.setScalar(0.86); });
    render3D(); for (let k = 0; k < 6; k++) { const a = clamp((t - S0 - (k * 5 + 5) * SD) / 0.3) * (1 - clamp((t - T + 0.7) / 0.3)); outline3D(-6.0 + k * 2.4, 0.21, 2.0, 7.2, 0.02, a * 0.9, 0); }
    title('블록을 받았다면 가장 첫 번째로', win(t, 0.3, S0)); title('색깔 상관없이 같은 모양끼리', win(t, S0, S0 + 5.5)); title('구분하고 분류해서 정리해 보아요', win(t, S0 + 5.5, T - 0.4)); fin(t, T); } }; }
// 4 작품 만들기: 도안 참고 → 상상해서 → 옆 사람과 협동해 더 크게
function s204() { setCam(V(0, 13.2, 5.4), V(0, 0, 0.25)); const d1 = makeSheet(DOAN1, -6.0, 0.1), d2 = makeSheet(DOAN2, 6.0, 0.1); const sc = 0.78, R = rocket(RC1), R2 = rocket(RC2), a = R.map(s => makeBlock(s.sh, s.col)), b = R2.map(s => makeBlock(s.sh, s.col));
  const X = 2 * R.dd * Math.cos(deg(20)) * sc, Zl = (R.w1 + 2 * R.dd * Math.sin(deg(20))) * sc, z0 = -2.45; const o0 = V(0, 0, z0), oA = V(-X, 0, z0), oB = V(X, 0, z0);
  const link = [{ sh: 'circL', col: 'yellow', p: V(0, 0.72, Zl / sc), q: FLAT.clone() }, { sh: 'square', col: 'sky', p: V(0, 0.72, Zl / sc - R.dd), q: upQ(90) }, { sh: 'circle', col: 'pink', p: V(0, 0.72, Zl / sc - 2 * R.dd), q: FLAT.clone() }], lk = link.map(s => makeBlock(s.sh, s.col));
  const M0 = 4.0, MD = 0.62, D1 = M0 + 13 * MD + 0.8, C0 = D1 + 2.6, CD = 0.3, L0 = C0 + 1.4 + 13 * CD + 0.6, T = L0 + 3 * 0.7 + 4.6;
  a.forEach((_, i) => ev(M0 + i * MD + 0.5, 'tok', i % 8)); ev(D1, 'ding'); b.forEach((_, i) => ev(C0 + 1.4 + i * CD + 0.35, 'tok', i % 8)); lk.forEach((_, i) => ev(L0 + i * 0.7 + 0.5, 'tok', i + 4)); ev(L0 + 2.7, 'ding');
  return { T, frame(t) { const mv = ez(t, C0, 1.2), off = o0.clone().lerp(oA, mv);
    a.forEach((o, i) => { const p = clamp((t - M0 - i * MD) / 0.6); if (p <= 0) { o.visible = true; o.position.set(-2.4 + (i % 7) * 0.8, YB, 3.35 + Math.floor(i / 7) * 0.8); o.quaternion.copy(FLAT); o.scale.setScalar(0.55); return; } flyBlock(o, V(-2.4 + (i % 7) * 0.8, YB, 3.35 + Math.floor(i / 7) * 0.8), R[i], off, sc, p, 1.6); o.scale.setScalar(0.55 + (sc - 0.55) * ease(p)); });
    b.forEach((o, i) => { const p = clamp((t - C0 - 1.4 - i * CD) / 0.5); o.visible = p > 0; flyBlock(o, V(oB.x + (i % 2 ? 1.6 : -0.6), 2.2, oB.z + R2[i].p.z * sc + 1.5), R2[i], oB, sc, p, 0.8); });
    lk.forEach((o, i) => { const p = clamp((t - L0 - i * 0.7) / 0.6); o.visible = p > 0; flyBlock(o, V(0, 2.6, z0 + link[i].p.z * sc + 1.6), link[i], V(0, 0, z0), sc, p, 0.6); });
    render3D(); labelAt(V(-6.0, 0.1, -3.2), '도안', win(t, 0.6, C0), { size: 38 }); labelAt(V(6.0, 0.1, -3.2), '도안', win(t, 0.6, C0), { size: 38 });
    title('나눠 드린 도안을 참고하여 똑같이 만드는 것도 좋지만', win(t, 0.3, M0 + 2.2)); title('내가 머릿속으로 상상하면서 더욱 창의적으로 블록을 끼워', win(t, M0 + 2.2, M0 + 7.2)); title('다양한 작품을 만들어 보아요', win(t, M0 + 7.2, C0));
    title('옆에 있는 사람과 함께 협동해서 만들면', win(t, C0, L0)); title('모양이 더욱 커지고 멋있어져요', win(t, L0, T - 0.4)); fin(t, T); } }; }
// 5 정리: 블록을 전부 빼고 → 30개 세며 주머니에 → 앞접시는 담지 않고, 도안 2장은 따로 걷기
function s205() { setCam(V(0.1, 14.2, 6.6), V(0.1, 0, 0.55)); const d1 = makeSheet(DOAN1, -6.2, 0), d2 = makeSheet(DOAN2, 6.6, 0), pouch = yellowPouch(2.7, 0.2), mouth = V(2.7, 2.8, 0.2), plate = makeTray(2.5, 4.0, 2.6, 1.7, 0.45, '#b98a5c', '#c99e70');
  const R = rocket(RC1), sc = 0.66, off = V(-1.6, 0, -2.1), a = R.map(s => makeBlock(s.sh, s.col)), more = [...Array(17)].map((_, i) => makeBlock(SIX[i % 6], CK[(i * 3) % 7])), all = [...a, ...more]; SEED = 3; const spin = all.map(() => rnd() * 3);
  const spot = j => V(-3.6 + (j % 5) * 0.92, YB, -2.6 + Math.floor(j / 5) * 1.05);
  const X0 = 2.2, XD = 0.13, C0 = X0 + 13 * XD + 1.8, CD = 0.34, P0 = C0 + 30 * CD + 1.0, G0 = P0 + 2.4, T = G0 + 5.2;
  ev(X0, 'whoosh'); a.forEach((_, i) => ev(X0 + i * XD, 'tok', i % 6)); all.forEach((_, j) => ev(C0 + j * CD + 0.25, 'count', (j % 10) + 1)); ev(P0 - 0.4, 'ding'); ev(P0 + 0.3, 'pop'); ev(G0 + 0.3, 'whoosh');
  return { T, frame(t) { all.forEach((o, j) => { o.scale.setScalar(sc); o.visible = true; if (j < 13) { const p = ez(t, X0 + (12 - j) * XD, 0.7); if (p <= 0) setBlock(o, R[j], off, sc); else { const from = R[j].p.clone().multiplyScalar(sc).add(off); o.position.copy(from).lerp(spot(j), p); o.position.y += Math.sin(p * Math.PI) * 0.8; o.quaternion.copy(R[j].q).slerp(FLAT, p); } }
        else { const p = ez(t, X0 + 0.9 + (j - 13) * 0.05, 0.5); o.position.copy(V(plate.position.x - 0.8 + ((j - 13) % 5) * 0.4, 0.2 + Math.floor((j - 13) / 5) * 0.1, plate.position.z - 0.4 + (Math.floor((j - 13) / 5) % 3) * 0.4)).lerp(spot(j), p); o.position.y += Math.sin(p * Math.PI) * 1.2; o.rotation.set(0, spin[j] * (1 - p), 0); }
        const q = ez(t, C0 + j * CD, 0.6); if (q > 0) { arcMove(o, spot(j), mouth, q, 1.6); o.visible = q < 0.97; } });
    const gp = ez(t, G0, 1.6); d1.position.x = -6.2 - 0.1 * gp; d2.position.x = 6.6 + 0.05 * gp; [d1, d2].forEach(d => { d.position.y = 0.5 * gp; });
    render3D(); const j = Math.floor((t - C0) / CD) + 1; if (t > C0) counter(`${clamp(j, 1, 30)} / 30`, win(t, C0, T - 0.4), W / 2 - 200, H - 120);
    if (t > P0) { const al = win(t, P0, T - 0.4), [x, y] = proj(V(2.5, 0.3, 4.0)); g.save(); g.globalAlpha = al; g.strokeStyle = '#c62828'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 75, y - 60); g.lineTo(x + 75, y + 60); g.moveTo(x + 75, y - 60); g.lineTo(x - 75, y + 60); g.stroke(); g.restore(); }
    const la = win(t, G0 + 0.8, T - 0.4); labelAt(V(-6.0, 0.6, 3.3), '도안은 따로', la, { size: 40, bg: ACC }); labelAt(V(6.4, 0.6, 3.3), '도안은 따로', la, { size: 40, bg: ACC });
    title('활동을 정리하고 마무리할 땐 블록을 전부 빼고', win(t, 0.3, C0)); title('하나씩 하나씩 개수를 세며 나눠 드린 주머니에 담아 정리해요', win(t, C0, P0)); title('이때 앞접시는 담지 않고', win(t, P0, G0)); title('두 장의 도안은 따로따로 걷어요', win(t, G0, T - 0.4)); fin(t, T); } }; }

// ═════════ 13-2 뒤집어라 엎어라 ═════════
const CP = { sky: '#1f8fe8', lime: '#33e25a', green: '#0b9a4a', pink: '#ff72c4', navy: '#2247d8', white: '#f4f6f8', mag: '#f02bb0', yellow: '#e8d80e', black: '#1b1b1d', gray: '#666c75', red: '#dd1622' };
const CAPS = ['sky', 'lime', 'green', 'pink', 'green', 'navy', 'pink', 'white', 'mag', 'yellow', 'black', 'black', 'white', 'green', 'sky', 'black', 'gray', 'red', 'mag', 'black'];   // 대리님 영상 배치(5줄 × 4칸)
const CAPM = Object.fromEntries(Object.entries(CP).map(([k, c]) => [k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, side: THREE.DoubleSide })]));
const CAPIN = Object.fromEntries(Object.entries(CP).map(([k, c]) => [k, new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(0.62), roughness: 0.55, side: THREE.DoubleSide })]));
const CAPG = (() => { const f = a => new THREE.LatheGeometry(a.map(([r, y]) => new THREE.Vector2(r, y - 0.19)), 40); const L = [f([[0.001, 0.38], [0.36, 0.38], [0.41, 0.35], [0.43, 0.3], [0.43, 0], [0.37, 0]])]; return { out: L[0], inn: f([[0.37, 0], [0.37, 0.32], [0.001, 0.32]]), ring: f([[0.22, 0.32], [0.22, 0.2], [0.18, 0.2], [0.18, 0.32]]), rib: (() => { const g3 = []; for (let i = 0; i < 30; i++) { const b = new THREE.BoxGeometry(0.03, 0.28, 0.03); b.translate(0.43, -0.04, 0); b.rotateY(i / 30 * Math.PI * 2); g3.push(b); } return mergeGeometries(g3); })() }; })();
function makeCap(col) { const o = new THREE.Group(); [[CAPG.out, CAPM], [CAPG.inn, CAPIN], [CAPG.ring, CAPM], [CAPG.rib, CAPM]].forEach(([g2, M]) => { const m = new THREE.Mesh(g2, M[col]); m.castShadow = m.receiveShadow = true; o.add(m); }); scene.add(o); return o; }
const CS = 1.16, EGG_H = 0.42, CAPY = EGG_H + 0.1;
const eggCell = (r, k, x = 0, z = 0) => V(x + (k - 1.5) * CS, CAPY, z + (r - 2) * CS);
function makeEgg(x = 0, z = 0) { const o = new THREE.Group(), m = mat('#e4e6ea', 0.9), sh = rrect(4 * CS + 0.3, 5 * CS + 0.3, 0.3); for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) { const h = new THREE.Path(); h.absarc((k - 1.5) * CS, (r - 2) * CS, 0.49, 0, Math.PI * 2, true); sh.holes.push(h); }
  const g2 = new THREE.ExtrudeGeometry(sh, { depth: EGG_H - 0.06, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3, curveSegments: 20 }); g2.rotateX(-Math.PI / 2); const a = new THREE.Mesh(g2, m); a.position.y = 0.03; a.castShadow = a.receiveShadow = true; o.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(4 * CS, 0.06, 5 * CS), mat('#c9ccd2', 0.95)); b.position.y = 0.04; b.receiveShadow = true; o.add(b);
  for (let r = 0; r <= 5; r++) for (let k = 0; k <= 4; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.17, 0.2, 4), m); c.position.set((k - 2) * CS * 0.985, EGG_H + 0.08, (r - 2.5) * CS * 0.985); c.castShadow = true; o.add(c); }
  o.position.set(x, 0, z); scene.add(o); return o; }
// 하얀 둥근 상자(숟가락·젓가락·병뚜껑 담는 통)
function makeBowl(x, z, s = 1) { const o = new THREE.Group(); const p = [[0.01, 0.05], [1.35, 0.05], [1.5, 0.2], [1.75, 1.05], [1.9, 1.1], [1.9, 1.16], [1.7, 1.14], [1.43, 0.24], [1.3, 0.12], [0.01, 0.12]].map(a => new THREE.Vector2(...a)); const m = new THREE.Mesh(new THREE.LatheGeometry(p, 60), new THREE.MeshStandardMaterial({ color: '#eef1f5', roughness: 0.5, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; o.add(m); o.position.set(x, 0, z); o.scale.setScalar(s); scene.add(o); return o; }
// 숟가락: 끝(오목한 곳) = 원점, 손잡이 +z
function makeSpoon() { const o = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#2a2a2d', roughness: 0.25, side: THREE.DoubleSide }); const bg = new THREE.SphereGeometry(0.36, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); bg.scale(0.85, 0.42, 1.3); const b = new THREE.Mesh(bg, m); b.position.set(0, 0.14, 0.2); b.castShadow = true; o.add(b);
  const h = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.07, 2.3, 2, 0.03), m); h.position.set(0, 0.15, 1.78); h.castShadow = true; o.add(h); scene.add(o); return o; }
// 젓가락 한 짝: 끝 = 원점, 손잡이 +z
function makeStick1() { const o = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.045, 3.4, 12), mat('#dcc48c', 0.6)); m.rotation.x = Math.PI / 2; m.position.set(0, 0, 1.7); m.castShadow = true; o.add(m); scene.add(o); return o; }
function makePair() { const o = new THREE.Group(); const L = [-1, 1].map(s => { const a = makeStick1(); o.add(a); a.position.x = s * 0.3; a.rotation.y = -s * 0.13; return a; }); o.userData.L = L; scene.add(o); return o; }
// 손을 도구에 끼움: 엄지·검지 사이가 도구의 (0,0,at)에 오도록. left = 왼손(거울)
function giveHand(o, at, left = false, y = 0.05) { const h = makeGripHand(); const w = new THREE.Group(); w.add(h); if (left) w.scale.x = -1; h.position.set(0, y, at - 0.95); h.traverse(m => { if (m.geometry && m.geometry.parameters && m.geometry.parameters.height === 11) m.castShadow = false; }); o.add(w); o.userData.hand = w; return o; }
const handOnly = (left) => { const o = new THREE.Group(); giveHand(o, 0, left); scene.add(o); return o; };
// 뚜껑 뒤집기: p 0→1, 들렸다가 앞으로 돌며 제자리에
function flipCap(c, at, p) { const q = clamp(p); c.position.copy(at); c.position.y += Math.sin(q * Math.PI) * 0.95; c.rotation.set(ease(q) * Math.PI, 0, 0); }
// 양손 순서: 왼쪽 두 칸·오른쪽 두 칸을 동시에 (줄마다 바깥 → 안쪽)
const PAIRS = [...Array(10)].map((_, i) => { const r = Math.floor(i / 2); return i % 2 ? [[r, 1], [r, 2]] : [[r, 0], [r, 3]]; });
const cellI = ([r, k]) => r * 4 + k;
function toolAt(o, target, yaw, pitch, lift = 0) { o.position.copy(target).add(V(0, lift, 0)); o.rotation.set(-pitch, yaw, 0, 'YXZ'); }
// 도구가 순서대로 칸을 돌며 뒤집음. seq: [[칸]...], t0, dt → 도구 자리(칸 위 + 뒤집는 동안 같이 올라감)
function toolPath(seq, t, t0, dt, base) { const f = (t - t0) / dt, i = clamp(Math.floor(f), 0, seq.length - 1), u = clamp(f - i); const at = j => base(seq[clamp(j, 0, seq.length - 1)]);
  if (f < 0) return { p: at(0).clone().add(V(0, 0.5 * clamp(-f), 0.6 * clamp(-f))), i: -1, u: 0 }; const mv = ease(clamp(u / 0.35)), cur = (i ? at(i - 1) : at(0)).clone().lerp(at(i), mv); cur.y += Math.sin(mv * Math.PI) * 0.35; const fl = clamp((u - 0.35) / 0.6); cur.y += Math.sin(clamp(fl * 1.6) * Math.PI) * 0.5; return { p: cur, i, u: fl }; }
const flipP = (t, t0, dt, i) => clamp((t - t0 - i * dt - 0.35 * dt) / (dt * 0.6));
function eggScene(cam = [V(0.9, 12.1, 6.2), V(0.9, 0, 0.05)]) { setCam(...cam); const egg = makeEgg(0, 0), caps = CAPS.map(c => makeCap(c)), bowl = makeBowl(5.3, -1.6, 0.95); return { egg, caps, bowl }; }
const inBowl = (o, bowl, k) => { o.position.set(bowl.position.x - 0.75 + k * 0.28, 0.75 + k * 0.05, bowl.position.z + 0.55); o.rotation.set(-0.28, -0.75 + k * 0.12, 0, 'YXZ'); };
const allDone = (caps, a, t) => {};

// 1 소개: 뚜껑 20개 끼우기 → 뒤집기 (손·숟가락·젓가락)
function s211() { const { caps, bowl } = eggScene(); bowl.visible = false; const sp = makeSpoon(), st = [makeStick1(), makeStick1()]; const S0 = 0.8, SD = 0.13, F0 = 5.2, FD = 0.2, T = F0 + 20 * FD + 3.6;
  caps.forEach((_, j) => { ev(S0 + j * SD + 0.3, 'tok', j % 8); ev(F0 + j * FD + 0.2, 'pop', j % 8); }); ev(F0 + 20 * FD + 0.4, 'ding');
  return { T, frame(t) { caps.forEach((c, j) => { const at = eggCell(Math.floor(j / 4), j % 4), p = ez(t, S0 + j * SD, 0.4); c.visible = p > 0.01; if (t < F0) { c.position.copy(at); c.position.y += (1 - p) * 2; c.rotation.set(0, 0, 0); } else flipCap(c, at, j % 3 === 2 ? 0 : (t - F0 - j * FD) / 0.6); });
    sp.position.set(4.0, 0.02, -1.4); sp.rotation.y = 0.12; st.forEach((s, i) => { s.position.set(5.3 + i * 0.35, 0.09, -1.5); s.rotation.y = 0.05; });
    render3D(); title('계란판 안에 20개의 병뚜껑을 끼워 넣고', win(t, 0.3, F0 - 0.6)); title('손가락, 숟가락, 젓가락 등을 사용해 모두 뒤집어 보는 활동이에요', win(t, F0 - 0.6, T - 0.4)); fin(t, T); } }; }
// 2 준비물 (한꺼번에)
function s212() { setCam(V(0.5, 13.6, 6.8), V(0.5, 0, 0.45)); const egg = makeEgg(-4.9, 0), caps = CAPS.map(c => makeCap(c)), st = [makeStick1(), makeStick1()], sp = [makeSpoon(), makeSpoon()], bowl = makeBowl(6.4, 0, 1.0); const A0 = 1.0, H1 = 5.0, T = 11.5; ev(A0, 'pop'); ev(A0 + 0.5, 'ding');
  return { T, frame(t) { const s = Math.max(0.001, easeOut(clamp((t - A0) / 0.4))); [egg, bowl, ...caps, ...st, ...sp].forEach(o => o.scale.setScalar(s));
    caps.forEach((c, j) => c.position.set(-1.35 + (j % 4) * 1.0, 0.2, -2.1 + Math.floor(j / 4) * 1.05)); st.forEach((o, i) => o.position.set(2.75 + i * 0.3, 0.08, -1.8)); sp.forEach((o, i) => o.position.set(3.6 + i * 0.75, 0.02, -1.7));
    render3D(); const a = win(t, A0 + 0.5, T - 0.4); labelAt(V(-4.9, 0.3, 3.6), '계란판 1개', a, { size: 38 }); labelAt(V(0.15, 0.3, 3.6), '병뚜껑 20개', a, { size: 38, bg: ACC }); labelAt(V(3.35, 0.1, 2.2), '젓가락 한 세트', a, { size: 32, bg: '#a07b32' }); labelAt(V(4.1, 0.1, 3.05), '숟가락 2개', a, { size: 34 }); labelAt(V(6.4, 0.3, 2.5), '상자', a, { size: 38, bg: '#4a6fa5' });
    title('준비물은 계란판 하나, 병뚜껑 스무 개, 젓가락 한 세트, 숟가락 두 개', win(t, 0.3, H1), 0.3); title('그리고 숟가락과 젓가락, 병뚜껑을 담을 상자예요', win(t, H1, T - 0.4)); fin(t, T); } }; }
// 3 그만!: 뒤집다가 선생님이 '그만!' → 멈추고 뒤집은 개수 세기
function s213() { const { caps, bowl } = eggScene(); const sp = [makeSpoon(), makeSpoon()], st = [makeStick1(), makeStick1()]; [...sp, ...st].forEach((o, k) => inBowl(o, bowl, k)); const HL = handOnly(true), HR = handOnly(false);
  const F0 = 3.0, DT = 0.85, N = 4, STOP = F0 + N * DT + 0.1, C0 = STOP + 4.2, CD = 0.62, T = C0 + 8 * CD + 4.2; const seq = PAIRS.slice(0, N), done = seq.flat().map(cellI).sort((a, b) => a - b);
  for (let i = 0; i < N; i++) ev(F0 + (i + 0.6) * DT, 'pop', i); ev(STOP + 0.1, 'ding'); done.forEach((_, i) => ev(C0 + i * CD, 'count', i + 1)); ev(C0 + 8 * CD + 0.3, 'ding');
  return { T, frame(t) { caps.forEach((c, j) => { const at = eggCell(Math.floor(j / 4), j % 4), i = seq.findIndex(p => p.some(q => cellI(q) === j)); flipCap(c, at, i < 0 ? 0 : flipP(t, F0, DT, i)); });
    const back = ez(t, STOP + 0.3, 0.9); [[HL, 0, 0.5], [HR, 1, -0.5]].forEach(([h, s, yaw]) => { const P = toolPath(seq.map(p => p[s]), t, F0, DT, q => eggCell(...q).add(V(0, 0.2, 0.3))); h.visible = t > 1.2 && back < 0.99; toolAt(h, P.p.add(V((s ? 1 : -1) * 3 * back, 1.2 * back, 5 * back + 4 * (1 - ez(t, 1.2, 1.2)))), s ? 0.45 : -0.45, 0.35); });
    render3D(); done.forEach((j, i) => numberAt(eggCell(Math.floor(j / 4), j % 4).add(V(0, 0.2, 0)), i + 1, clamp((t - C0 - i * CD) / 0.15) * (1 - clamp((t - T + 0.7) / 0.3)), 0.82));
    const k = win(t, STOP, C0 - 0.6, 0.15); if (k > 0) { g.save(); g.translate(W / 2 - 60, H / 2 + 60); const s = 1 + 0.35 * Math.exp(-(t - STOP) * 7); g.scale(s, s); pill('그만!', 0, 0, k, { size: 170, bg: '#e53935' }); g.restore(); }
    if (t > C0) counter(`${clamp(Math.floor((t - C0) / CD) + 1, 1, 8)}개`, win(t, C0, T - 0.4), W - 330, 780);
    title("활동 중에 앞에서 선생님이 '그만!'이라고 외치면", win(t, 0.3, STOP)); title('병뚜껑을 뒤집는 동작을 멈추고', win(t, STOP, C0 - 0.4)); title('현재까지 뒤집은 병뚜껑의 개수를 차근차근 세어요', win(t, C0 - 0.4, T - 0.4)); fin(t, T); } }; }
// 4 손으로 뒤집기: 20개 끼우기 → 숟가락·젓가락은 상자에 → 시작! → 만세!
function s214() { const { caps, bowl } = eggScene(); const sp = [makeSpoon(), makeSpoon()], st = [makeStick1(), makeStick1()], tl = [...sp, ...st], HL = handOnly(true), HR = handOnly(false);
  const S0 = 1.2, SD = 0.24, B0 = S0 + 20 * SD + 1.6, G0 = B0 + 4.2, F0 = G0 + 2.6, DT = 0.72, E0 = F0 + 10 * DT + 0.4, T = E0 + 4.6;
  caps.forEach((_, j) => ev(S0 + j * SD + 0.35, 'tok', j % 8)); tl.forEach((_, k) => ev(B0 + 0.6 + k * 0.35 + 0.5, 'tok', k)); ev(G0 + 0.9, 'ding'); PAIRS.forEach((_, i) => ev(F0 + (i + 0.6) * DT, 'pop', i)); ev(E0, 'ding'); ev(E0 + 0.5, 'ding');
  const rest = k => k < 2 ? [V(3.6 + k * 0.75, 0.02, 1.0), 0] : [V(5.2 + (k - 2) * 0.3, 0.08, 1.0), 0]; const tmp = new THREE.Object3D();
  return { T, frame(t) { caps.forEach((c, j) => { const at = eggCell(Math.floor(j / 4), j % 4), p = ez(t, S0 + j * SD, 0.42), i = PAIRS.findIndex(q => q.some(z => cellI(z) === j)); c.visible = p > 0.01; if (t < F0) { c.rotation.set(0, 0, 0); c.position.copy(at); c.position.y += (1 - p) * 2; } else flipCap(c, at, flipP(t, F0, DT, i)); });
    tl.forEach((o, k) => { const q = ez(t, B0 + 0.6 + k * 0.35, 0.8); inBowl(tmp, bowl, k); const [r] = rest(k); o.position.copy(r).lerp(tmp.position, q); o.position.y += Math.sin(q * Math.PI) * 1.5; o.quaternion.copy(FLAT).slerp(tmp.quaternion, q); });
    const inn = ez(t, G0 + 0.4, 1.4), back = ez(t, E0 - 0.1, 0.8); [[HL, 0], [HR, 1]].forEach(([h, s]) => { const P = toolPath(PAIRS.map(p => p[s]), t, F0, DT, q => eggCell(...q).add(V(0, 0.2, 0.3))); h.visible = inn > 0.01 && back < 0.99; toolAt(h, P.p.add(V((s ? 1 : -1) * 3 * back, 1.2 * back, 6 * back + 5 * (1 - inn))), s ? 0.45 : -0.45, 0.35); });
    render3D(); const k = win(t, G0 + 0.8, F0 + 0.3, 0.15); pill('시작!', W / 2 - 60, H / 2 + 40, k, { size: 150, bg: ACC }); labelAt(V(5.3, 1.2, -3.6), '상자에 보관', win(t, B0 + 1.2, G0), { size: 40, bg: '#4a6fa5' });
    title('가장 먼저 병뚜껑을 계란판의 구멍에 꾹 눌러 20개를 끼워요', win(t, 0.3, B0)); title('이때 젓가락과 숟가락은 나눠 드린 상자에 담아 보관하고', win(t, B0, G0)); title("양손을 이용해 '시작'이라는 말과 함께 병뚜껑을 모두 뒤집어요", win(t, G0, E0), 0.3); title('스무 개를 모두 뒤집었다면 만세를 크게 외쳐 주세요', win(t, E0, T - 0.4)); hooray(win(t, E0 + 0.4, T - 0.4), t); fin(t, T); } }; }
// 두 손에 도구 하나씩 들고 뒤집기 공통 (숟가락 2개 / 숟가락+젓가락)
function twoTools(TL, TR, lines, warnT, hoorayText) { const { caps, bowl, egg } = eggScene(); const F0 = 5.4, DT = 0.95, E0 = F0 + 10 * DT + 0.4, T = E0 + 4.6; ev(2.2, 'whoosh'); PAIRS.forEach((_, i) => ev(F0 + (i + 0.6) * DT, 'pop', i)); ev(E0, 'ding'); ev(E0 + 0.5, 'ding');
  return { T, E0, F0, bowl, frame(t) { caps.forEach((c, j) => flipCap(c, eggCell(Math.floor(j / 4), j % 4), flipP(t, F0, DT, PAIRS.findIndex(q => q.some(z => cellI(z) === j)))));
    const inn = ez(t, 1.2, 1.8), back = ez(t, E0 - 0.1, 0.9); [[TL, 0], [TR, 1]].forEach(([o, s]) => { const P = toolPath(PAIRS.map(p => p[s]), t, F0, DT, q => eggCell(...q).add(V((s ? 1 : -1) * 0.1, 0.12, 0.3))); const scoop = P.i >= 0 ? Math.sin(clamp(P.u * 1.4) * Math.PI) : 0; toolAt(o, P.p.add(V((s ? 1 : -1) * 2.5 * back, 0.3 * back, 7.0 * back + 6 * (1 - inn))), s ? 0.42 : -0.42, 0.38 - 0.25 * scoop); });
    render3D(); lines(t, F0, E0, T); title(hoorayText, win(t, E0, T - 0.4)); hooray(win(t, E0 + 0.4, T - 0.4), t); fin(t, T); } }; }
// 5 숟가락 두 개
function s215() { const L = giveHand(makeSpoon(), 2.0, true, 0.2), R = giveHand(makeSpoon(), 2.0, false, 0.2); const st = [makeStick1(), makeStick1()]; const S = twoTools(L, R, (t, F0, E0) => { title('두 번째로는 양손에 숟가락을 하나씩 잡고', win(t, 0.3, F0 - 0.4)); title('두 개의 숟가락으로 병뚜껑을 모두 뒤집어요', win(t, F0 - 0.4, F0 + 5.0)); pill('⚠ 이때 손은 절대로 쓰지 않아요', W / 2, 86, win(t, F0 + 5.0, E0), { bg: '#e53935' }); }, 0, '다 했다면 만세를 외쳐 주세요'); st.forEach((o, k) => inBowl(o, S.bowl, k + 2)); return S; }
// 6 젓가락 잡는 두 가지 방법 → 10초 연습 (이 장면만 실제 시간 10초)
function s216() { setCam(V(0, 14.0, 7.4), V(0, 0, 0.75)); const XL = -4.0, XR = 4.0; makeEgg(XL, 0.75); makeEgg(XR, 0.75); const cl = CAPS.map(c => makeCap(c)), cr = CAPS.map(c => makeCap(c));
  const A = giveHand(makeStick1(), 2.2, true), B = giveHand(makeStick1(), 2.2, false), C = makePair(); giveHand(C, 2.0, false);
  const M1 = 5.2, M2 = 11.6, K0 = 18.4, DT = 1.6, T = K0 + 16 + 2.6; const n1 = 13, n2 = 10; const oA = [...Array(20)].map((_, i) => [Math.floor(i / 4), i % 4]);
  const tA = i => M1 + 0.8 + i * DT, tC = i => M2 + 0.8 + i * DT; for (let i = 0; i < 18; i++) if (tA(i) + DT < K0 + 16) ev(tA(i) + 0.6 * DT, 'pop', i % 8); for (let i = 0; i < 14; i++) if (tC(i) + DT < K0 + 16) ev(tC(i) + 0.6 * DT + 0.2, 'tok', i % 8); ev(M1, 'pop'); ev(M2, 'pop'); for (let i = 0; i < 10; i++) ev(K0 + i * 1.6, 'tok', 3); ev(K0 + 16, 'ding');
  const N1 = Math.floor((K0 + 16 - M1 - 0.8) / DT), N2 = Math.floor((K0 + 16 - M2 - 0.8) / DT);
  return { T, frame(t) { const tt = Math.min(t, K0 + 16);
    cl.forEach((c, j) => flipCap(c, eggCell(Math.floor(j / 4), j % 4, XL, 0.75), j < N1 ? flipP(tt, M1 + 0.8, DT, j) : 0)); cr.forEach((c, j) => flipCap(c, eggCell(Math.floor(j / 4), j % 4, XR, 0.75), j < N2 ? flipP(tt, M2 + 0.8, DT, j) : 0));
    [[A, -1], [B, 1]].forEach(([o, s]) => { const P = toolPath(oA.slice(0, N1), tt, M1 + 0.8, DT, q => eggCell(...q, XL, 0.75).add(V(s * 0.42, 0.2, 0.12))); o.visible = t > 2.4; toolAt(o, P.p.add(V(0, 0, 6 * (1 - ez(t, 2.4, 1.6)))), s * 0.5, 0.4); });
    const P = toolPath(oA.slice(0, N2), tt, M2 + 0.8, DT, q => eggCell(...q, XR, 0.75).add(V(0, 0.2, 0.05))); C.visible = t > M2 - 1.6; toolAt(C, P.p.add(V(0, 0, 6 * (1 - ez(t, M2 - 1.6, 1.5)))), 0.25, 0.42); const grip = P.i >= 0 && P.u > 0 && P.u < 1 ? 0.46 : 0.58; C.userData.L.forEach((a, i) => { a.position.x = (i ? 1 : -1) * grip; a.rotation.y = -(i ? 1 : -1) * (grip - 0.2) / 3.4; });
    render3D(); const e = T - 0.4; labelAt(V(XL, 0.4, -3.0), '① 양손에 하나씩 잡아서', win(t, M1, e), { size: 42, bg: '#2e7d4f' }); labelAt(V(XR, 0.4, -3.0), '② 반찬을 집을 때처럼 한 손으로', win(t, M2, e), { size: 42, bg: '#3a5fb0' });
    title('다음으로 젓가락을 사용해 뒤집어 보는 활동이에요', win(t, 0.3, 2.8)); title('젓가락을 잡을 땐 두 가지 방법이 있어요', win(t, 2.8, M1)); title('양손에 하나씩 잡아서 다코야키를 뒤집듯이 뒤집는 동작', win(t, M1, M2)); title('반찬을 집을 때처럼 한 손으로 집고 뒤집는 동작', win(t, M2, K0)); title('나한테 어떤 젓가락질이 편한지 10초 동안 연습해 보아요', win(t, K0, e));
    const ka = win(t, K0, e, 0.2); if (ka > 0) { const n = Math.max(0, 10 - Math.floor((t - K0) / 1.6)), f = clamp((t - K0) / 16), x = W / 2, y = 560; g.save(); g.globalAlpha = ka; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 16; g.beginPath(); g.arc(x, y, 92, 0, Math.PI * 2); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 16; g.strokeStyle = '#eadfce'; g.beginPath(); g.arc(x, y, 82, 0, Math.PI * 2); g.stroke(); g.strokeStyle = ACC; g.beginPath(); g.arc(x, y, 82, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - f)); g.stroke(); g.fillStyle = '#1f2a37'; g.font = `900 84px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), x, y + 5); g.restore(); }
    fin(t, T); } }; }
// 7 젓가락으로 모두 뒤집기
function s217() { const { caps, bowl } = eggScene(); const sp = [makeSpoon(), makeSpoon()]; sp.forEach((o, k) => inBowl(o, bowl, k)); const C = giveHand(makePair(), 2.0, false); const F0 = 4.0, DT = 0.62, E0 = F0 + 20 * DT + 0.4, T = E0 + 4.6; const seq = [...Array(20)].map((_, i) => [Math.floor(i / 4), i % 4]); seq.forEach((_, i) => ev(F0 + (i + 0.6) * DT, 'pop', i % 8)); ev(E0, 'ding'); ev(E0 + 0.5, 'ding');
  return { T, frame(t) { caps.forEach((c, j) => flipCap(c, eggCell(Math.floor(j / 4), j % 4), flipP(t, F0, DT, j))); const P = toolPath(seq, t, F0, DT, q => eggCell(...q).add(V(0, 0.2, 0.05))), back = ez(t, E0 - 0.1, 0.9); toolAt(C, P.p.add(V(2.5 * back, 0.3 * back, 7.0 * back + 6 * (1 - ez(t, 1.0, 1.8)))), 0.3, 0.42); const grip = P.i >= 0 && P.u > 0 && P.u < 1 ? 0.46 : 0.58; C.userData.L.forEach((a, i) => { a.position.x = (i ? 1 : -1) * grip; a.rotation.y = -(i ? 1 : -1) * (grip - 0.2) / 3.4; });
    render3D(); title('나한테 맞는 젓가락질을 찾았다면', win(t, 0.3, F0)); title('본격적으로 젓가락을 사용해 병뚜껑을 뒤집어요', win(t, F0, E0)); title('다 한 사람은 만세를 크게 외쳐 주세요', win(t, E0, T - 0.4)); hooray(win(t, E0 + 0.4, T - 0.4), t); fin(t, T); } }; }
// 8 숟가락 + 젓가락
function s218() { const L = giveHand(makeSpoon(), 2.0, true, 0.2), R = giveHand(makeStick1(), 2.2, false); const S = twoTools(L, R, (t, F0, E0) => { title('마지막은 숟가락과 젓가락을 사용해', win(t, 0.3, F0)); title('병뚜껑 스무 개를 뒤집어 보는 활동이에요', win(t, F0, E0)); }, 0, '다 한 사람은 만세를 크게 외쳐 주세요'); const a = makeSpoon(), b = makeStick1(); inBowl(a, S.bowl, 0); inBowl(b, S.bowl, 2); return S; }
// 9 정리: 뚜껑 20 · 숟가락 2 · 젓가락 1세트 세며 주머니에 → 계란판·상자는 따로
function s219() { setCam(V(0.1, 13.8, 6.8), V(0.1, 0, 0.6)); const egg = makeEgg(-5.6, 0.2), bowl = makeBowl(6.2, 0.2, 1.0), pouch = makePouch(2.5, 0.2), mouth = V(2.5, 2.8, 0.2), caps = CAPS.map(c => makeCap(c)), sp = [makeSpoon(), makeSpoon()], st = [makeStick1(), makeStick1()];
  const C0 = 2.6, CD = 0.34, P1 = C0 + 20 * CD + 0.9, P2 = P1 + 1.9, G0 = P2 + 2.6, T = G0 + 5.0; caps.forEach((_, j) => ev(C0 + j * CD + 0.3, 'count', (j % 10) + 1)); sp.forEach((_, i) => ev(P1 + i * 0.6 + 0.3, 'count', i + 1)); ev(P2 + 0.3, 'count', 1); ev(P2 + 1.2, 'ding'); ev(G0 + 0.2, 'whoosh');
  const cs = j => V(-2.55 + (j % 4) * 0.98, 0.2, -2.6 + Math.floor(j / 4) * 0.96), ss = i => V(-2.4 + i * 0.8, 0.02, 2.4), ks = i => V(-0.5 + i * 0.3, 0.08, 2.1);
  const put = (o, from, a, tilt = true) => { const q = ez(t0, a, 0.7); if (q > 0) { arcMove(o, from, mouth, q, 1.7); if (tilt) o.rotation.x = 1.2 * q; o.visible = q < 0.97; } else { o.position.copy(from); o.rotation.set(0, 0, 0); o.visible = true; } }; let t0 = 0;
  return { T, frame(t) { t0 = t; caps.forEach((c, j) => put(c, cs(j), C0 + j * CD, false)); sp.forEach((o, i) => put(o, ss(i), P1 + i * 0.6)); st.forEach((o, i) => put(o, ks(i), P2)); const gp = ez(t, G0, 1.4); egg.position.set(-5.6, 0.5 * gp, 0.2); bowl.position.set(6.2, 0.5 * gp, 0.2);
    render3D(); const e = T - 0.4; if (t > C0) pill(`병뚜껑 ${clamp(Math.floor((t - C0) / CD) + 1, 1, 20)} / 20`, W / 2 + 300, H - 290, win(t, C0, e), { size: 46, bg: ACC }); if (t > P1) pill(`숟가락 ${clamp(Math.floor((t - P1) / 0.6) + 1, 1, 2)} / 2`, W / 2 + 300, H - 195, win(t, P1, e), { size: 46, bg: '#1f2a37' }); if (t > P2) pill('젓가락 1세트', W / 2 + 300, H - 100, win(t, P2, e), { size: 46, bg: '#a07b32' });
    const la = win(t, G0 + 0.7, e); labelAt(V(-5.5, 0.9, 3.8), '따로 걷어요', la, { size: 42, bg: '#c62828' }); labelAt(V(6.2, 0.9, 2.8), '따로 걷어요', la, { size: 42, bg: '#c62828' });
    title('병뚜껑 20개와 숟가락 2개, 젓가락 1세트가 맞는지', win(t, 0.3, C0 + 4.4)); title('꼼꼼히 개수를 세며 나눠 드린 주머니에 담아 정리해요', win(t, C0 + 4.4, G0)); title('계란판과 상자는 따로 걷어요', win(t, G0, e)); fin(t, T); } }; }

const SCENES = { 201: s201, 202: s202, 203: s203, 204: s204, 205: s205, 211: s211, 212: s212, 213: s213, 214: s214, 215: s215, 216: s216, 217: s217, 218: s218, 219: s219 };
// 모든 장면 1.6배 빠르게(렌더할 때 적용). speed_up.py에서는 13-1·13-2를 뺀다.
const S = SCENES[SCN](), K = 1.6; EVENTS.forEach(e => { e.t = +(e.t / K).toFixed(3); }); EVENTS.sort((a, b) => a.t - b.t);
window.TOTAL = S.T / K; window.EVENTS = EVENTS;
window.frame = t => { g.clearRect(0, 0, W, H); S.frame(t * K); return out.toDataURL('image/png').split(',')[1]; };
Promise.all([document.fonts.load(`900 60px ${FONT}`), ...IMGS]).then(() => { document.title = 'done'; });
