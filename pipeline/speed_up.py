# 영상 빠르게 재생 (2026-12-11 사용자 요청: 영상은 빨리 지나가고, 강사가 멈춘 마지막 화면을 보며 다시 설명)
# deliverable/videos 의 mp4를 1.6배 빠르게 바꾼다. 원래 속도 영상은 originals/원래속도/<폴더>/ 에 남겨 두고,
# 다시 돌려도 항상 원래 속도 파일에서 만들므로 두 번 빨라지지 않는다.
# 영상을 새로 렌더했으면 originals/원래속도/ 의 그 파일을 지우고 이 스크립트를 다시 돌릴 것.
# 11-2(엽전 따먹기)는 w11_scenes.js 의 SPEED로 렌더할 때 이미 빠르게 만들므로 뺀다.
# 사용: python -I pipeline/speed_up.py [폴더들...]   (없으면 전부)
import subprocess, sys, shutil
from pathlib import Path

K = 1.6
ROOT = Path(__file__).resolve().parent.parent
VID = ROOT / 'deliverable' / 'videos'
BAK = ROOT / 'originals' / '원래속도'
SKIP = {'11-2', '12-1', '12-2', '13-1', '13-2', '15-1', '15-2'}   # 렌더할 때 SPEED로 이미 빠르게 만든 폴더

def has_audio(p):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', str(p)],
                         capture_output=True, text=True).stdout.strip()
    return bool(out)

folders = sys.argv[1:] or sorted(d.name for d in VID.iterdir() if d.is_dir())
for f in folders:
    if f in SKIP: continue
    for mp4 in sorted((VID / f).glob('*.mp4')):
        bak = BAK / f / mp4.name
        if not bak.exists():
            bak.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(mp4, bak)
        tmp = mp4.with_suffix('.tmp.mp4')
        cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', str(bak), '-filter:v', f'setpts=PTS/{K},fps=30']
        if has_audio(bak): cmd += ['-filter:a', f'atempo={K}', '-c:a', 'aac', '-b:a', '128k']
        cmd += ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '21', '-movflags', '+faststart', str(tmp)]
        subprocess.run(cmd, check=True); tmp.replace(mp4)
        print('ok', f, mp4.name, flush=True)
