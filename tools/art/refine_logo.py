"""Clean up the enlarged logo: mouth and moustache from the sharper close-up photo (recoloured to match), hoodie print redrawn."""
import cv2, numpy as np
from common import HD
L, C = cv2.imread(str(HD / 'logo.png')), cv2.imread(str(HD / 'logo-closeup.png'))
# line the close-up up with the logo
sift, eq = cv2.SIFT_create(6000), cv2.createCLAHE(3, (8, 8))
g = lambda i: eq.apply(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY))
ml, mc = np.zeros(L.shape[:2], 'u1'), np.zeros(C.shape[:2], 'u1'); ml[130:1010, 400:960] = 255; mc[90:910, 80:800] = 255
kl, dl = sift.detectAndCompute(g(L), ml); kc, dc = sift.detectAndCompute(g(C), mc)
good = [a for a, b in cv2.BFMatcher().knnMatch(dc, dl, k=2) if a.distance < .78 * b.distance]
H, ok = cv2.findHomography(np.float32([kc[m.queryIdx].pt for m in good]), np.float32([kl[m.trainIdx].pt for m in good]), cv2.RANSAC, 8)
assert ok.sum() > 40, 'close-up did not line up with the logo'
W = cv2.warpPerspective(C, H, (L.shape[1], L.shape[0]), flags=cv2.INTER_CUBIC)
y0, y1, x0, x1 = 660, 890, 470, 810; l, w = L[y0:y1, x0:x1], W[y0:y1, x0:x1]
_, A = cv2.findTransformECC(g(l).astype('f4'), g(w).astype('f4'), np.eye(2, 3, dtype='f4'), cv2.MOTION_AFFINE, (3, 200, 1e-6), None, 5)
w = cv2.warpAffine(w, A, (x1 - x0, y1 - y0), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
# map the photo's print colours onto the logo's
f = lambda a: np.stack([o for b, gg, r in [np.moveaxis(a.reshape(-1, 3).astype('f8') / 255, 1, 0)] for o in (np.ones_like(b), b, gg, r, b*b, gg*gg, r*r, b*gg, b*r, gg*r, b*gg*r, r**3, gg**3, b**3)], 1)
X, Y = f(cv2.GaussianBlur(w, (0, 0), 2)), cv2.GaussianBlur(l, (0, 0), 2).reshape(-1, 3) / 255.
wt = np.ones(len(X))
for _ in range(8):
    M = np.linalg.solve((X * wt[:, None]).T @ X + 1e-3 * np.eye(X.shape[1]), (X * wt[:, None]).T @ Y); wt = 1 / (1 + (np.abs(X @ M - Y).sum(1) / .08) ** 2)
rec = np.clip(f(w) @ M, 0, 1).reshape(w.shape) * 255
mouth = np.array([(500, 800), (520, 745), (560, 712), (598, 704), (622, 712), (660, 690), (700, 690), (735, 720), (762, 768), (750, 790), (722, 802), (700, 832), (660, 852), (610, 850), (570, 838), (545, 812), (510, 818)]) - (x0, y0)
m = np.zeros(l.shape[:2], 'f4'); cv2.fillPoly(m, [mouth], 1.); m = cv2.GaussianBlur(m, (0, 0), 4)[..., None]
L[y0:y1, x0:x1] = (rec * m + l * (1 - m)).round().astype('u1')
# hoodie print: lift the smudged one off, lay the clean one down behind the drawstring
y0, y1, x0, x1 = 1085, 1425, 545, 750; b = L[y0:y1, x0:x1].copy()
white = (b.min(2) > 118).astype('u1') * 255; white = cv2.dilate(white, np.ones((15, 15), 'u1'))
string = np.zeros(b.shape[:2], 'u1'); cv2.fillPoly(string, [np.array([(651, 1093), (631, 1213), (628, 1297), (632, 1425), (649, 1425), (645, 1297), (645, 1213), (655, 1147), (667, 1093)]) - (x0, y0)], 255)
pocket = np.zeros(b.shape[:2], 'u1'); cv2.fillPoly(pocket, [np.array([(540, 1403), (640, 1416), (752, 1424), (752, 1430), (540, 1430)]) - (x0, y0)], 255)
clean = cv2.inpaint(b, white, 9, cv2.INPAINT_TELEA); clean[white > 0] = cv2.GaussianBlur(cv2.medianBlur(clean, 21), (0, 0), 3)[white > 0]
P = cv2.imread(str(HD / 'print.png'), cv2.IMREAD_UNCHANGED); pw, ph = 176, 290; P = cv2.resize(P, (pw, ph), interpolation=cv2.INTER_AREA).astype('f4')
a = np.zeros(b.shape[:2], 'f4'); col = np.full(b.shape, 255, 'f4'); py, px = 12, 12
a[py:py + ph, px:px + pw] = P[..., 3] / 255; col[py:py + ph, px:px + pw] = P[..., :3] * [1, .985, .97]
keep = cv2.GaussianBlur(np.maximum(string, pocket).astype('f4') / 255, (0, 0), .8); a = (a * (1 - keep))[..., None]
out = clean * (1 - a) + col * a; L[y0:y1, x0:x1] = out.round().astype('u1')
# drawstring and pocket edge, redrawn as clean shapes
pts = lambda *p: [np.round(np.array(p, 'f4') * 8).astype(int)]
left, right = [(652, 1093), (640, 1150), (632, 1213), (629, 1297), (632, 1424)], [(668, 1093), (656, 1150), (647, 1213), (645, 1297), (649, 1424)]
cv2.fillPoly(L, pts(*left, *right[::-1]), (118, 48, 36), cv2.LINE_AA, 3)
for side in (left, right): cv2.polylines(L, pts(*side), False, (84, 30, 24), 2, cv2.LINE_AA, 3)
cv2.polylines(L, pts((535, 1408), (548, 1416), (600, 1420), (680, 1424), (765, 1427)), False, (84, 30, 24), 3, cv2.LINE_AA, 3)
cv2.imwrite(str(HD / 'logo-clean.png'), L); print('aligned on', int(ok.sum()), 'points')
