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
