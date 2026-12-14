# 12주차 의자 쌓기(151~157 → videos/12-1/1~7) · 색깔대칭 폼폼이(161~167 → videos/12-2/1~7)
# 사용: .\render_w12.ps1 [-Scenes 154,163]  (없으면 전부). 먼저 bash build_w12.sh 로 빌드.
param([int[]]$Scenes = @(151,152,153,154,155,156,157,161,162,163,164,165,166,167))
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$env:GPU = '1'; $env:PAGE = 'w12.html'
$tmp = Join-Path $env:TEMP 'w12_frames'
foreach ($s in $Scenes) {
  if ($s -lt 160) { $sub = '12-1'; $n = $s - 150 } else { $sub = '12-2'; $n = $s - 160 }
  $dir = "..\..\deliverable\videos\$sub"
  New-Item -ItemType Directory -Force $dir | Out-Null
  $p = Join-Path $tmp "s$s"; if (Test-Path $p) { Remove-Item -Recurse -Force $p }
  node render.js $s $p | Select-Object -Last 1
  python -I sfx.py "$p\events.json" "$p\sfx.wav" | Out-Null
  ffmpeg -y -loglevel error -framerate 30 -i "$p\f%04d.png" -i "$p\sfx.wav" -c:v libx264 -pix_fmt yuv420p -crf 21 -c:a aac -b:a 128k -shortest -movflags +faststart "$dir\$n.mp4"
  Remove-Item -Recurse -Force $p
  "done $s -> $dir\$n.mp4"
}
