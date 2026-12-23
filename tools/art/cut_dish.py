"""Empty tray, rice bed and each piece of food from the platter photo. Units: photo x2 (798 wide)."""
import math, random
from common import *
P = Image.open(HD / 'dish.png').convert('RGB'); K = P.width / 798; size = P.size; SC = 1000 / (768 * K)
plate = [(432,93),(465,98),(498,108),(548,137),(598,172),(648,206),(698,246),(733,297),(757,350),(772,400),(781,455),(781,515),(767,590),(738,668),(698,729),(648,783),(598,823),(528,854),(458,872),(400,879),(350,874),(300,865),(261,850),(226,830),(192,805),(157,775),(127,745),(102,715),(77,678),(57,643),(42,598),(35,558),(25,513),(18,460),(17,420),(24,375),(42,322),(67,289),(102,249),(137,214),(167,179),(202,157),(252,132),(302,112),(352,99),(395,94)]
pieces = {
'eggplant':[(178,262),(215,258),(278,282),(285,300),(275,330),(235,337),(215,352),(180,347),(172,325),(180,295)],
'kofta1':[(120,395),(160,385),(205,385),(250,396),(285,415),(298,450),(302,490),(295,530),(282,560),(262,580),(230,600),(190,607),(150,603),(110,590),(88,560),(78,520),(80,480),(85,440),(98,415)],
'kofta2':[(195,610),(235,602),(300,600),(335,620),(345,660),(385,690),(402,715),(400,742),(350,754),(325,770),(320,805),(285,803),(240,790),(205,765),(190,720),(185,660)],
'fries':[(330,770),(370,750),(402,742),(430,785),(480,775),(540,740),(565,705),(590,665),(640,620),(665,550),(700,520),(715,480),(735,475),(748,500),(742,560),(725,620),(690,680),(650,740),(605,795),(570,803),(545,800),(480,825),(420,845),(370,845),(325,832),(320,800)],
'chicken':[(218,250),(240,225),(290,200),(320,188),(350,205),(385,225),(430,205),(470,197),(520,205),(550,205),(575,235),(610,245),(640,280),(690,300),(712,350),(710,375),(728,400),(725,450),(720,490),(700,530),(665,550),(650,600),(630,632),(590,640),(585,670),(565,705),(540,740),(480,775),(430,785),(402,745),(405,720),(430,700),(400,700),(345,660),(335,610),(310,590),(290,610),(245,632),(235,600),(265,570),(290,545),(320,500),(310,450),(305,410),(275,400),(235,395),(205,375),(200,350),(235,337),(275,330),(290,290),(270,280),(225,262)]}
random.seed(7)
arr = lambda m: np.asarray(m, np.float32) / 255
img = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'))
M = {n: arr(mask(size, p, K)) for n, p in pieces.items()}
# pieces never overlap, so once they have all landed they rebuild the real dish exactly
taken = np.zeros(size[::-1], np.float32)
for n in reversed(list(M)):
    M[n] = np.clip(M[n] - taken, 0, 1); taken = np.clip(taken + M[n], 0, 1)
# hairline gaps between pieces go to whichever piece is nearest, so no rice shows through as an outline
from scipy.ndimage import binary_closing, distance_transform_edt
names = list(M); solid = taken > .5; region = binary_closing(np.pad(solid, 40), iterations=22)[40:-40, 40:-40]
near = np.full(solid.shape, 1e9, np.float32); owner = np.zeros(solid.shape, np.int16)
for i, n in enumerate(names):
    d0 = distance_transform_edt(M[n] < .5).astype(np.float32); hit = d0 < near; near[hit], owner[hit] = d0[hit], i
gap = (region | (near < 5)) & (near < 26)
for i, n in enumerate(names): M[n] = np.maximum(M[n], arr(img((gap & (owner == i)).astype(np.float32)).filter(ImageFilter.GaussianBlur(1.2))))
# the chicken lands in three handfuls
yy, xx = np.mgrid[0:size[1], 0:size[0]] / K
wx, wy = 18 * np.sin(yy / 23) + 14 * np.sin(yy / 9 + 1), 18 * np.sin(xx / 25) + 12 * np.sin(xx / 10)
a = (xx + wx < 405) & (yy + wy < 430); b = ~a & (yy + wy < 455); c = M.pop('chicken')
M.update(chickenA=c * a, chickenB=c * b, chickenC=c * ~(a | b))
# rice
rice = Image.new('RGB', size, (205,128,30)); d = ImageDraw.Draw(rice)
for _ in range(15000):
    x, y, t, l = random.uniform(60,1540), random.uniform(300,1720), random.uniform(0, math.pi), random.uniform(11,17)
    dx, dy = math.cos(t) * l, math.sin(t) * l
    d.line([(x-dx,y-dy+3),(x+dx,y+dy+3)], fill=(168,98,20), width=8)
    d.line([(x-dx,y-dy),(x+dx,y+dy)], fill=random.choice([(244,181,66),(232,158,44),(255,209,110),(250,196,84),(222,142,34),(255,222,140)]), width=8)
food = img(taken).resize((size[0]//4, size[1]//4)).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.MinFilter(7)).resize(size, Image.BICUBIC)
cx, cy = 399, 486
rim, inner = mask(size, plate, K), mask(size, [(cx + (x-cx) * .905, cy + (y-cy) * .905) for x, y in plate], K, feather=3)
bed = P.copy(); bed.paste(rice, mask=food); bed = bed.convert('RGBA'); bed.putalpha(inner)
# foil floor
fl = Image.new('RGB', size, (178,184,190)); d = ImageDraw.Draw(fl)
for _ in range(520):
    t, r0 = random.uniform(0, 2*math.pi), random.uniform(500,590); r1 = r0 + random.uniform(60,150)
    d.line([(cx*K + math.cos(t)*r0, cy*K + math.sin(t)*r0), (cx*K + math.cos(t+.02)*r1, cy*K + math.sin(t+.02)*r1)], fill=random.choice([(214,220,225),(150,157,165),(232,236,240),(128,134,143)]), width=random.choice([4,7,11]))
for box, col in (((-520,-520,520,520),(196,202,208)), ((-492,-480,508,520),(212,218,223)), ((-440,-430,300,250),(226,231,235))):
    d.ellipse([cx*K+box[0], cy*K+box[1], cx*K+box[2], cy*K+box[3]], fill=col)
tray = P.copy(); tray.paste(fl, mask=inner); tray = tray.convert('RGBA'); tray.putalpha(rim)
old = OUT / 'dish.json'; sauces = json.loads(old.read_text()).get('sauces') if old.exists() else None
info = {'tray': save(tray, 'tray', K, SC, 80), 'bed': save(bed, 'bed', K, SC, 66)}
# same photo, same place: a small overlap hides the seams completely
for n in M: M[n] = arr(img(M[n]).filter(ImageFilter.MaxFilter(7)))
for n, m in M.items():
    i = P.convert('RGBA'); i.putalpha(img(m)); info[n] = save(i, n, K, SC, 82)
if sauces: info['sauces'] = sauces
dump('dish', info)
