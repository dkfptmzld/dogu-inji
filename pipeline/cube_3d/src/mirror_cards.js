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
