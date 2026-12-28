# 13주차 기하문양블록(201~205 → videos/13-1/1~5) · 뒤집어라 엎어라(211~219 → videos/13-2/1~9)
# 사용: .\render_w13.ps1 [-Scenes 204,216]  (없으면 전부). 먼저 bash build_w13.sh 로 빌드.
param([int[]]$Scenes = @(201,202,203,204,205,211,212,213,214,215,216,217,218,219))
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$env:GPU = '1'; $env:PAGE = 'w13.html'
$tmp = Join-Path $env:TEMP 'w13_frames'
foreach ($s in $Scenes) {
  if ($s -lt 210) { $sub = '13-1'; $n = $s - 200 } else { $sub = '13-2'; $n = $s - 210 }
  $dir = "..\..\deliverable\videos\$sub"
  New-Item -ItemType Directory -Force $dir | Out-Null
  $p = Join-Path $tmp "s$s"; if (Test-Path $p) { Remove-Item -Recurse -Force $p }
  node render.js $s $p | Select-Object -Last 1
  python -I sfx.py "$p\events.json" "$p\sfx.wav" | Out-Null
  ffmpeg -y -loglevel error -framerate 30 -i "$p\f%04d.png" -i "$p\sfx.wav" -c:v libx264 -pix_fmt yuv420p -crf 21 -c:a aac -b:a 128k -shortest -movflags +faststart "$dir\$n.mp4"
  Remove-Item -Recurse -Force $p
  "done $s -> $dir\$n.mp4"
}
