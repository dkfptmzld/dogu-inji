# 15주차 요트다이스(241~245 → videos/15-2/1~5)
# 사용: .\render_w15y.ps1 [-Scenes 243,244]  (없으면 전부). 먼저 bash build_w15y.sh 로 빌드.
param([int[]]$Scenes = @(231,232,243,244,235))
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$env:GPU = '1'; $env:PAGE = 'w15y.html'
$tmp = Join-Path $env:TEMP 'w15y_frames'
foreach ($s in $Scenes) {
  $sub = '15-2'; $n = $s - 240
  $dir = "..\..\deliverable\videos\$sub"
  New-Item -ItemType Directory -Force $dir | Out-Null
  $p = Join-Path $tmp "s$s"; if (Test-Path $p) { Remove-Item -Recurse -Force $p }
  node render.js $s $p | Select-Object -Last 1
  python -I sfx.py "$p\events.json" "$p\sfx.wav" | Out-Null
  ffmpeg -y -loglevel error -framerate 30 -i "$p\f%04d.png" -i "$p\sfx.wav" -c:v libx264 -pix_fmt yuv420p -crf 21 -c:a aac -b:a 128k -shortest -movflags +faststart "$dir\$n.mp4"
  Remove-Item -Recurse -Force $p
  "done $s -> $dir\$n.mp4"
}
