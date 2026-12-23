"""Unwrap the truck's real shawarma cones into sideways-looping textures (mirrored so the seam never shows)."""
from common import *
S = np.asarray(Image.open(HD / 'spits.png').convert('RGB'))
def unwrap(name, ys, left, right, w=300, h=560):
    y = np.linspace(ys[0], ys[-1], h); l, r = np.interp(y, ys, left), np.interp(y, ys, right)
    t = np.linspace(.04, .96, w); X = (l[:, None] + (r - l)[:, None] * t).astype(int); a = S[y.astype(int)[:, None], X]
    Image.fromarray(np.concatenate([a, a[:, ::-1]], 1)).save(OUT / f'{name}.webp', quality=78, method=6)
unwrap('cone-chicken', [262,500,900,1050,1135], [868,868,862,858,850], [1050,1070,1014,985,930])
unwrap('cone-beef', [405,700,930], [1222,1222,1222], [1500,1500,1490])
