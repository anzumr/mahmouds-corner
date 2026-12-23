"""Hoodie with arms, and the two thumbs that rest on the rim. Units: logo x3, like cut_man.py.

hd/arms.png is the drawn pose (source/arms.png, x4). It was drawn over a render of the scene, so REG maps
scene pixels to drawing pixels; the logo's own colours are then fitted onto it.
"""
from common import *
import cv2
from scipy import ndimage as nd
K, S, OX, OY = 4 / 3, .42, 670.1, 1129.9                 # out px per unit; logo unit -> truck units; his waist
BOX = (42, 412)                                          # where hd/arms.png starts in the drawing
REG = np.array([[.9999, .0021, .1233], [-.0021, .9999, 1.1254], [0, 0, 1]])
W, H = 1341, 1330
# output px -> logo unit -> truck unit -> scene px -> drawing px -> hd px
M = (np.array([[4, 0, -4 * BOX[0]], [0, 4, -4 * BOX[1]], [0, 0, 1]]) @ REG @ np.diag([1136 / 1140, 1408 / 1424, 1])
     @ np.array([[2, 0, 2 * (1125 - 840)], [0, 2, 2 * (452 + 40)], [0, 0, 1]])
     @ np.array([[S / K, 0, -OX * S], [0, S / K, -OY * S], [0, 0, 1]]))
size = (round(W * K), round(H * K))
def warp(im, m, border):
    k = np.hypot(m[0, 0], m[1, 0]); im = cv2.GaussianBlur(im, (0, 0), max(k * .36, .01))
    return cv2.warpAffine(im, m[:2], size, flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_CONSTANT, borderValue=border)
art = warp(np.asarray(Image.open(HD / 'arms.png').convert('RGB')), M, (0, 190, 78)).astype(float)

# keep: not the green backdrop. drop: the tray, which is a separate moving piece on the page
r, g, b = art.transpose(2, 0, 1)
solid = (g - np.maximum(r, b) < 14).astype('uint8')
scene = M.copy(); scene = np.linalg.inv(np.array([[4, 0, -4 * BOX[0]], [0, 4, -4 * BOX[1]], [0, 0, 1]]) @ REG @ np.diag([1136 / 1140, 1408 / 1424, 1])) @ M
tray = warp(np.asarray(Image.open(HD / 'tray-tipped.png').convert('L')), scene, 0) > 100
f = lambda pts: [((x, y)) for x, y in ((np.linalg.inv(M) @ [4 * (x - BOX[0]), 4 * (y - BOX[1]), 1])[:2] for x, y in pts)]
thumbL = f([(292,902),(298,914),(303,925),(305.3,935),(303.5,946),(297.5,954),(289,959.3),(280,960.6),(271,958.6),(263,954),(254,946),(244,936),(236,926),(231,912),(232,897),(241,887),(257,883.5),(272,887),(284,894)])
thumbR = f([(858,901),(846,912),(837,923),(829.5,934),(826.2,946),(828,957),(835,966),(845,971),(855,971.4),(866,967),(876,960),(887,950),(898,939),(907,928),(911,914),(907,901),(896,891.5),(882,888.8),(869,892.5)])
thumbs = np.maximum(*(np.asarray(mask(size, t, 1, feather=1.1)) for t in (thumbL, thumbR)))

# fit the logo's blues to the hoodie, on the part of it that both drawings share
logo = np.asarray(Image.open(HD / 'logo-clean.png').convert('RGB').resize((round(1341 * K), round(1341 * K)), Image.LANCZOS)).astype(float)
ref = np.zeros_like(art); h = min(ref.shape[0], logo.shape[0]); ref[:h] = logo[:h]
A, R = (np.stack([cv2.medianBlur(a[..., i].clip(0, 255).astype('uint8'), 9) for i in range(3)], -1).astype(float) for a in (art, ref))
blue = lambda a: a[..., 2] > np.maximum(a[..., 0], a[..., 1]) + 14
skin = lambda a: (a[..., 0] > a[..., 2] + 14) & (a[..., 0] > a[..., 1] + 14)
m = blue(A) & blue(R) & (np.abs(A - R).sum(-1) < 90) & ~cv2.dilate(tray.astype('uint8'), np.ones((17, 17))).astype(bool)
x = np.c_[A[m], np.ones(m.sum())]; c = np.linalg.lstsq(x.T @ x + np.diag([4 * m.sum()] * 3 + [0]), x.T @ (R[m] - A[m]), rcond=None)[0]
print('hoodie colour difference from the logo', np.abs(R[m] - A[m]).mean().round(1), '->', np.abs(R[m] - A[m] - x @ c).mean().round(1), 'of 255')
cloth = nd.gaussian_filter(blue(art).astype(float), 1.2)[..., None]
col = art + cloth * np.c_[art.reshape(-1, 3), np.ones(size[0] * size[1])].dot(c).reshape(art.shape)
col[..., 1] = np.minimum(col[..., 1], np.maximum(col[..., 0], col[..., 2]))        # no green spill on the edges

thumbs = (thumbs * nd.gaussian_filter(nd.binary_closing(skin(art), iterations=3).astype(float), 1).clip(0, 1)).astype('uint8')

# drop leftovers of the drawn tray and neck, then carry the nearest cloth or skin colour in behind the real ones
from cut_man import hat, face, body
near = lambda m, d: nd.distance_transform_edt(~m) < d
rows = np.arange(size[1])[:, None]
stray = (~blue(art) | (np.abs(art - art.mean(-1, keepdims=True)).sum(-1) < 46)) & ~skin(art)
low = rows > 1090 * K                                     # below the grip: nothing but foil and backdrop may be cut away here
base = stray & (art.max(-1) > 96) & near(tray, 80) & low
hole = (near(tray, 5) | stray & near(tray, 26) & (rows > 1020 * K) & ~low | nd.binary_dilation(base, iterations=3)) & (thumbs < 128)
outline = np.asarray(mask(size, hat + face, K, feather=0)) > 128; bust = np.asarray(mask(size, body, K, feather=0)) > 128
neck = near(outline, 7) | near(outline, 30) & ~blue(art) & (rows > 560 * K) & bust
src = (solid > 0) & ~hole & ~neck & (blue(art) | skin(art))
d, i = nd.distance_transform_edt(~src, return_indices=True)
col = np.where((hole | (solid == 0))[..., None], col[i[0], i[1]], col); col[hole & (d > 16)] = (38, 46, 118); col[neck] = (44, 55, 140)
palm = hole & (d < 16) & skin(art)[i[0], i[1]] & (rows - i[0] < 4)             # carry the palms in behind the foil, so hand and tray touch
keep = (solid > 0) & ~neck & ~(hole & low) | hole & ~low & near(tray, 6) | palm | tray & ~near(~tray, 4) | neck & bust
lab, n = nd.label(keep); keep = lab == 1 + np.argmax(nd.sum(keep, lab, range(1, n + 1)))
alpha = Image.fromarray((keep * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
rgb = Image.fromarray(col.clip(0, 255).astype('uint8'))
torso = rgb.copy(); torso.putalpha(alpha)
front = np.dstack([np.asarray(rgb), thumbs]); front = Image.fromarray(front.astype('uint8'), 'RGBA')
shade = np.zeros((size[1], size[0], 4), 'uint8'); shade[..., :3] = (38, 22, 18)
shade[..., 3] = nd.gaussian_filter(np.roll(thumbs, (7, 0), (0, 1)).astype(float), 5) * .42 * (nd.gaussian_filter(tray.astype(float), 2))
front = Image.alpha_composite(Image.fromarray(shade, 'RGBA'), front)
if __name__ == '__main__':
    info = json.loads((OUT / 'man.json').read_text())
    info['torso'] = save(torso, 'torso', K, q=80); info['thumbs'] = save(front, 'thumbs', K, q=84); dump('man', info)
