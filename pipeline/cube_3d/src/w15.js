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
