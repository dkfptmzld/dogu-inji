# 11주차 구슬꿰기(131~134 → videos/11-1/1~4) · 엽전따먹기(141~144 → videos/11-2/1~4)
# 사용: .\render_w11.ps1 [-Scenes 131,143]  (없으면 전부). 먼저 bash build_w11.sh 로 빌드.
param([int[]]$Scenes = @(131,132,133,134,141,142,143,144))
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$env:GPU = '1'; $env:PAGE = 'w11.html'
$tmp = Join-Path $env:TEMP 'w11_frames'
foreach ($s in $Scenes) {
  if ($s -lt 140) { $sub = '11-1'; $n = $s - 130 } else { $sub = '11-2'; $n = $s - 140 }
  $dir = "..\..\deliverable\videos\$sub"
  New-Item -ItemType Directory -Force $dir | Out-Null
  $p = Join-Path $tmp "s$s"; if (Test-Path $p) { Remove-Item -Recurse -Force $p }
  node render.js $s $p | Select-Object -Last 1
  python -I sfx.py "$p\events.json" "$p\sfx.wav" | Out-Null
  ffmpeg -y -loglevel error -framerate 30 -i "$p\f%04d.png" -i "$p\sfx.wav" -c:v libx264 -pix_fmt yuv420p -crf 21 -c:a aac -b:a 128k -shortest -movflags +faststart "$dir\$n.mp4"
  Remove-Item -Recurse -Force $p
  "done $s -> $dir\$n.mp4"
}
