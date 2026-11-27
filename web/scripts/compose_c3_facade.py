"""Mặt đứng THẲNG tòa C3, giữ đúng bố cục ảnh phối cảnh tòa 2.4 (CAM3 DAY):
nắn phối cảnh theo từng mặt (cánh trái + mặt chính / góc bo / khối phải) về cùng một lưới tầng,
lấy 22 tầng ở (vạch sàn 0..22), thêm khối đế, đặt trên nền trời, đổi biển tên thành C3."""
import sys, json
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
SRC, OUT_IMG, OUT_JSON, PREVIEW = sys.argv[1:5]
B = np.asarray(Image.open(SRC).convert('RGB'))
P = 28.08; Y0 = 700.0; Y21 = Y0 + 21 * P
def warp(src, dst):
    H = cv2.getPerspectiveTransform(np.float32(src), np.float32(dst))
    return cv2.warpPerspective(B, H, (B.shape[1] + 200, B.shape[0]), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), H
# A: cánh trái + mặt chính (song song): 4 điểm trên mặt chính, tầng 0 và tầng 23
A, HA = warp([[1130, 724], [1300, 700], [1300, 1350], [1130, 1356]], [[1130, Y0], [1305, Y0], [1305, Y0 + 23 * P], [1130, Y0 + 23 * P]])
# B: góc bo
Bw, HB = warp([[1300, 700], [1347, 712], [1347, 1297], [1300, 1293.5]], [[1305, Y0], [1352, Y0], [1352, Y21], [1305, Y21]])
# D: trụ + khối hẹp bên phải
Dw, HD = warp([[1347, 713], [1405, 733.5], [1405, 1302], [1347, 1294.4]], [[1352, Y0], [1410, Y0], [1410, Y21], [1352, Y21]])
# toạ độ x đích của mép trái tòa (x=978 trong ảnh gốc, ở tầng giữa)
xl = cv2.perspectiveTransform(np.float32([[[978, 1000]]]), HA)[0, 0, 0]
XL, XR = int(np.floor(xl)), 1412
TOP, BOT = 560, int(round(Y0 + 22 * P)) + 2
T = np.zeros((BOT - TOP, XR - XL, 3), np.uint8)
T[:, :1305 - XL] = A[TOP:BOT, XL:1305]
T[:, 1305 - XL:1352 - XL] = Bw[TOP:BOT, 1305:1352]
T[:, 1352 - XL:] = Dw[TOP:BOT, 1352:XR]
# mặt nạ trời (nối với mép trên/trái/phải)
hsv = cv2.cvtColor(T, cv2.COLOR_RGB2HSV)
h, s, v = [hsv[..., i].astype(int) for i in range(3)]
skyish = (((h >= 95) & (h <= 125) & (s > 30)) | ((s < 45) & (v > 200) & (h > 90))).astype(np.uint8)
n, lab = cv2.connectedComponents(skyish, connectivity=4)
ids = set(np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]])).tolist()) - {0}
sky = np.isin(lab, list(ids))
body0 = int(Y0 - TOP) + 4
inner = np.zeros_like(sky); inner[body0:, 10:-8] = True
sky &= ~inner
# bỏ mép tòa bên cạnh (dưới hộp kính mái phải)
edge = cv2.perspectiveTransform(np.float32([[[1399, 1000]]]), HD)[0, 0, 0]
sky[int(Y0 - TOP) + 30:, int(edge) - XL:] = True
alpha = cv2.GaussianBlur((~sky).astype(np.float32), (3, 3), 0)

# biển tên: xoá chữ "CAPITAL SQUARE 2.4" (giữ biểu tượng), viết "CAPITAL SQUARE C3"
sxy = cv2.perspectiveTransform(np.float32([[[1217, 672]], [[1320, 696]]]), HA)[:, 0, :]
bx0, by0 = int(sxy[0, 0]) - XL, int(sxy[0, 1]) - TOP - 4
bx1, by1 = int(sxy[1, 0]) - XL + 4, int(sxy[1, 1]) - TOP + 4
box = T[by0:by1, bx0:bx1]
hb = cv2.cvtColor(box, cv2.COLOR_RGB2HSV)
m = (((hb[..., 0] > 15) & (hb[..., 0] < 40) & (hb[..., 1] > 70) & (hb[..., 2] > 140))).astype(np.uint8) * 255
T[by0:by1, bx0:bx1] = cv2.inpaint(box, cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=2), 4, cv2.INPAINT_TELEA)
timg = Image.fromarray(T)
d = ImageDraw.Draw(timg)
label = 'CAPITAL SQUARE C3'
for size in range(15, 8, -1):
    font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', size)
    l, t, r, b = d.textbbox((0, 0), label, font=font)
    if r - l <= (bx1 - bx0) - 4: break
ty = by0 + (by1 - by0 - (b - t)) // 2 - t
glow = Image.new('RGBA', timg.size, (0, 0, 0, 0))
ImageDraw.Draw(glow).text((bx0 + 2, ty), label, font=font, fill=(255, 205, 60, 160))
timg = Image.alpha_composite(timg.convert('RGBA'), glow.filter(ImageFilter.GaussianBlur(1.5)))
ImageDraw.Draw(timg).text((bx0 + 2, ty), label, font=font, fill=(255, 222, 90, 255))
timg = timg.convert('RGB')
TW, TH = timg.size

# khối đế 4 tầng (vật liệu lam đứng + kính sảnh như khối đế trong phối cảnh)
PW = TW + 60; PH4 = 36; PHt = 4 * PH4 + 10; y2 = 10 + 2 * PH4
pod = Image.new('RGB', (PW, PHt), (60, 66, 74)); pd = ImageDraw.Draw(pod)
pd.rectangle([0, 0, PW, 9], fill=(236, 222, 200)); pd.line([(0, 9), (PW, 9)], fill=(200, 160, 90), width=2)
for x in range(0, PW, 7):
    pd.rectangle([x, 11, x + 3, y2], fill=(222, 204, 178)); pd.rectangle([x + 4, 11, x + 6, y2], fill=(70, 66, 62))
pd.rectangle([0, y2, PW, y2 + 4], fill=(186, 168, 144))
for yy in range(y2 + 4, PHt):
    k = (yy - y2) / (PHt - y2); pd.line([(0, yy), (PW, yy)], fill=(int(70 + 60 * k), int(78 + 52 * k), int(88 + 30 * k)))
cx = PW // 2
for yy in range(y2 + 22, PHt):
    k = (yy - y2 - 22) / max(1, PHt - y2 - 22); pd.line([(cx - 64, yy), (cx + 64, yy)], fill=(int(250 - 30 * k), int(214 - 40 * k), int(150 - 40 * k)))
for x in range(0, PW + 1, 44): pd.rectangle([x - 3, y2 + 4, x + 3, PHt], fill=(222, 204, 178))
pd.rectangle([cx - 80, y2 + 14, cx + 80, y2 + 22], fill=(236, 222, 200))
arr = np.asarray(pod).astype(np.float32) + np.random.default_rng(1).normal(0, 4, (PHt, PW))[..., None]
pod = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5))

# nền trời 1920x1080 từ trời trái + phải ảnh gốc
CW, CH = 1920, 1080
L = B[0:CH, 0:960].astype(np.float32); Rr = B[0:CH, 2240:3200].astype(np.float32)
skyc = np.zeros((CH, CW, 3), np.float32); skyc[:, :960] = L; skyc[:, 960:] = Rr
bw = 360; wl = np.linspace(1, 0, bw)[None, :, None]
mid_l = np.concatenate([L[:, 960 - bw // 2:], L[:, ::-1][:, :bw // 2]], axis=1)
mid_r = np.concatenate([Rr[:, ::-1][:, -bw // 2:], Rr[:, :bw // 2]], axis=1)
skyc[:, 960 - bw // 2:960 + bw // 2] = mid_l * wl + mid_r * (1 - wl)
canvas = Image.fromarray(skyc.astype(np.uint8)).convert('RGBA')

base_y = 1000
pod_y = base_y - PHt
top_y = pod_y - TH + 2
tx = CW // 2 - TW // 2
sh = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
ImageDraw.Draw(sh).ellipse([CW // 2 - PW * 0.75, base_y - 16, CW // 2 + PW * 0.75, base_y + 24], fill=(10, 14, 20, 120))
canvas = Image.alpha_composite(canvas, sh.filter(ImageFilter.GaussianBlur(18)))
canvas.paste(pod, (CW // 2 - PW // 2, pod_y))
canvas.paste(timg.filter(ImageFilter.UnsharpMask(1.0, 40, 2)), (tx, top_y), Image.fromarray((alpha * 255).astype(np.uint8)))
fade = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); fdd = ImageDraw.Draw(fade)
for yy in range(base_y - 4, CH):
    fdd.line([(0, yy), (CW, yy)], fill=(9, 12, 16, int(255 * min(1, (yy - base_y + 4) / 70))))
canvas = Image.alpha_composite(canvas, fade).convert('RGB')
canvas.save(OUT_IMG, quality=90)
canvas.crop((tx - 120, top_y - 40, tx + TW + 120, base_y + 20)).save(PREVIEW)

levels = ['26', '25', '24', '23', '22', '21', '20', '19', '18', '17', '16', '15', '14', '12A', '12', '11', '10', '9', '8', '7', '6', '5']
poly = {}
for i, lv in enumerate(levels):
    ya = top_y + (Y0 + i * P - TOP) + 1; yb = ya + P
    x0, x1 = tx + 8, tx + TW - 4
    poly[lv] = [[round(x0 / CW * 100, 3), round(ya / CH * 100, 3)], [round(x1 / CW * 100, 3), round(ya / CH * 100, 3)],
                [round(x1 / CW * 100, 3), round(yb / CH * 100, 3)], [round(x0 / CW * 100, 3), round(yb / CH * 100, 3)]]
json.dump({'image': [CW, CH], 'floors': poly}, open(OUT_JSON, 'w'))
print('ok tower', TW, TH, 'XL', XL, 'top', top_y)
