# 소개 장 '완성품' 정지 그림 만들기: 각 프로그램 영상에서 완성된 순간을 뽑아(위 제목 띠는 잘라냄) 한 장으로 붙임
import subprocess, sys, os, json
from PIL import Image, ImageFilter, ImageStat
V = 'deliverable/videos'
OUT = sys.argv[1] if len(sys.argv) > 1 else 'previews/intro_still'
def dur(p):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]).decode())
def grab(v, t, box=None):
    p = f'{V}/{v}.mp4'
    if t < 0: t = dur(p) + t
    tmp = os.path.join(OUT, '_g.png')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(t),'-i',p,'-frames:v','1',tmp], check=True)
    im = Image.open(tmp).convert('RGB'); w, h = im.size
    if box: return im.crop((int(w*box[0]), int(h*box[1]), int(w*box[2]), int(h*box[3])))  # 완성품 부분만
    return im.crop((0, int(h*0.14), w, h))          # 위 제목 띠 빼기
# 프로그램 → [(영상, 시각)]  시각이 음수면 끝에서부터
PICK = {
 '02-1': [('02-1/1', -5.0)],
 '03-1': [('03-1/7', -1.5)],
 '04-1': [('04-1/3', -1.5, (.352,.20,.53,.85)), ('04-1/5', -1.5, (.435,.28,.603,.62)), ('04-1/6', -1.5, (.345,.15,.607,.60))],
 '08-2': [('08-2/5', -1.5, (.28,.28,.72,.80)), ('08-2/6', -1.5, (.28,.25,.72,.84))],
 '09-1': [('09-1/5', -1.5, (.17,.12,.89,.86)), ('09-1/8', 'h', (.24,.16,.76,.93))],
 '09-2': [('09-2/4', -1.5)],
 '10-1': [('10-1/1', -1.5)],
 '10-2': [('10-2/2', -1.5, (.25,.12,.75,.84)), ('10-2/6', 'q', (.22,.17,.78,.872))],
 '11-1': [('11-1/4', 1.0)],
 '11-2': [('11-2/3', 2.5)],   # 사용자 선택(2026-12-11): 게임 영상 첫 화면
 '12-1': [('12-1/1', -1.0)],
 '12-2': [('12-2/1', -1.0)],
 '13-1': [('13-1/1', -1.0)],
 '13-2': [('13-2/1', -1.0)],
 '15-1': [('15-1/1', -1.0)],
 '15-2': [('15-2/1', -1.0)],
 '18-1': [('18-1/1', -1.5), ('18-1/2', -1.5), ('18-1/3', -1.5), ('18-1/4', -1.5)],
}
W, H = 1600, 900
os.makedirs(OUT, exist_ok=True)
for k, lst in PICK.items():
    ims = []
    for it in lst:
        v, t = it[0], it[1]; box = it[2] if len(it) > 2 else None
        if t == 'h': t = dur(f'{V}/{v}.mp4') / 2 - 1.5
        if t == 'q': t = dur(f'{V}/{v}.mp4') / 4 - 1.5
        ims.append(grab(v, t, box))
    st = ImageStat.Stat(ims[0].crop((0, 0, 24, 24)))
    bg = tuple(int(v) for v in st.median)
    canvas = Image.new('RGB', (W, H), bg)
    n = len(ims); cols = 2 if n == 4 else n; rows = 2 if n == 4 else 1
    cw, ch = W // cols, H // rows
    for i, im in enumerate(ims):
        s = min(cw / im.size[0], ch / im.size[1]) * (0.86 if n > 1 else 1)
        im2 = im.resize((int(im.size[0]*s), int(im.size[1]*s)), Image.LANCZOS)
        x = (i % cols) * cw + (cw - im2.size[0]) // 2; y = (i // cols) * ch + (ch - im2.size[1]) // 2
        if n > 1:   # 칸 가장자리를 부드럽게 흐려 배경에 녹임
            f = 22; m = Image.new('L', im2.size, 0)
            m.paste(255, (f, f, im2.size[0]-f, im2.size[1]-f)); m = m.filter(ImageFilter.GaussianBlur(f/2))
            canvas.paste(im2, (x, y), m)
        else:
            canvas.paste(im2, (x, y))
    canvas.save(os.path.join(OUT, f'intro_{k}.jpg'), quality=90)
    print('ok', k)
os.remove(os.path.join(OUT, '_g.png'))
