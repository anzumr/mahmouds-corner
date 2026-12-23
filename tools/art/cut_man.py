"""Head from the logo, and a small bust for the badge on the truck. Units: logo x3 (1341 wide).
The hoodie with arms comes from cut_arms.py, which needs these outlines."""
from common import *
L = Image.open(HD / 'logo-clean.png').convert('RGB'); K = L.width / 1341
hat = [(361,259),(364,240),(373,210),(383,184),(401,152),(408,122),(411,111),(426,109),(480,110),(540,115),(590,125),(628,146),(652,172),(670,197),(680,226),(683,256),(682,290),(679,330),(677,362),(678,390)]
face = [(690,396),(703,400),(708,421),(706,450),(703,490),(696,514),(682,523),(672,524),(669,560),(663,585),(646,603),(629,627),(611,642),(594,665),(573,687),(549,702),(520,722),(501,741),(480,723),(460,712),(440,699),(424,684),(402,646),(382,615),(366,581),(353,550),(346,525),(344,500),(343,480),(340,460),(336,435),(332,410),(329,400),(329,360),(336,331),(349,306)]
body = [(425,687),(380,740),(320,766),(285,815),(265,869),(232,887),(260,950),(300,1019),(360,1099),(430,1163),(520,1212),(600,1231),(680,1234),(760,1227),(850,1202),(930,1157),(1000,1098),(1060,1028),(1094,963),(1109,920),(1099,870),(1079,790),(1039,725),(999,676),(958,653),(918,641),(876,623),(869,612),(882,580),(880,545),(860,520),(820,490),(780,467),(740,471),(706,471),(660,470),(560,560),(480,600),(430,650)]
px = np.asarray(L).astype(int); r, g_, b = px[..., 0], px[..., 1], px[..., 2]
yellow = (r > 190) & (g_ > 160) & (g_ - b > 76)          # badge background, never skin, hair or cloth
def edge(m, white=False):
    """Shave the outline and key out badge colour left in the outermost 14 px."""
    a = m.filter(ImageFilter.MinFilter(3)); inner = np.asarray(m.filter(ImageFilter.MinFilter(29))) > 200
    bad = yellow | ((np.minimum(np.minimum(r, g_), b) > 120) if white else False)
    bad = Image.fromarray(((bad & ~inner) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))
    out = np.asarray(a).astype(int) * (np.asarray(bad) == 0)
    return Image.fromarray(out.astype('uint8')).filter(ImageFilter.GaussianBlur(.9))
hm, bm = edge(mask(L.size, hat + face, K)), edge(mask(L.size, body, K), white=True)
head = L.convert('RGBA'); head.putalpha(hm)
# the left lens sits over the background in the logo, so it is redrawn as clear glass
g = Image.new('RGBA', L.size); d = ImageDraw.Draw(g); f = lambda p: [(x * K, y * K) for x, y in p]
d.polygon(f([(341,447),(318,449),(303,452),(311,457),(316,475),(331,492),(346,503)]), fill=(255,255,255,66))
d.line(f([(341,447),(318,449),(303,452)]), fill=(255,252,240,240), width=4, joint='curve')
d.line(f([(312,453),(317,475),(331,492),(346,503)]), fill=(255,252,240,215), width=3, joint='curve')
head = Image.alpha_composite(g, head)
# paint the collar behind the chin so tilting the head never opens a gap
B = L.copy(); B.paste((44,55,140), mask=mask(L.size, hat + face, K, feather=0).filter(ImageFilter.MaxFilter(7)))
torso = B.convert('RGBA'); torso.putalpha(bm)
if __name__ == '__main__':
    f = OUT / 'man.json'; dump('man', {**(json.loads(f.read_text()) if f.exists() else {}), 'head': save(head, 'head', K, q=90), 'bust': save(torso, 'bust', K, scale=.3, q=82)})
