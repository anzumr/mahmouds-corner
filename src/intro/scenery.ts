/** Drawn scenery. Runs at build time only: the page ships plain SVG, not this code. Seeded, so every build is identical; each drawing starts its own sequence, so pages can share them in any order. */
let seed = 1983;
const rnd = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (seed / 2147483647) * (a - b); };
const pick = <T,>(a: T[]) => a[Math.floor(rnd(a.length))];
const n = (v: number) => +v.toFixed(1);
const T = Math.PI * 2;

/** The bottle cap from the logo, centred on 0,0 with radius ~622. Used as the sun and on the truck badge. */
export function cap(shadow = true): string {
  seed = 1983;
  const pt = (r: number, a: number) => `${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}`;
  let edge = '';
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * T, b = ((i + 0.5) / 44) * T, c = ((i + 1) / 44) * T;
    edge += `${i ? '' : `M${pt(610, a)}`}Q${pt(646, (a + b) / 2)} ${pt(622, b)}Q${pt(596, (b + c) / 2)} ${pt(610, c)}`;
  }
  let dark = '', light = '';
  [[430, 468], [468, 506], [506, 544]].forEach(([r0, r1], j) => {
    for (let i = 0; i < 52; i++) {
      const a = ((i + j * 0.3) / 52) * T, b = ((i + 1 + j * 0.3) / 52) * T, d = `M${pt(r0, a)}L${pt(r1, a)}L${pt(r1, b)}L${pt(r0, b)}Z`;
      if ((i + j) % 2) { if (rnd() > 0.12) dark += d; } else if (rnd() > 0.72) light += d;
    }
  });
  return `${shadow ? `<path d="${edge}Z" fill="#12304A" transform="translate(9 9)"/>` : ''}<path d="${edge}Z" fill="#FDEE84"/><circle r="586" fill="none" stroke="#FFF7B8" stroke-width="7"/><circle r="487" fill="none" stroke="#E9AE3A" stroke-width="114"/><path d="${dark}" fill="#DD8C2C"/><path d="${light}" fill="#F3C559"/><circle r="430" fill="none" stroke="#C97A22" stroke-width="3"/><circle r="544" fill="none" stroke="#C97A22" stroke-width="3"/>`;
}

/** Midtown across the river: 4200 x 620, ground at 620. */
export function manhattan(): string {
  seed = 1984;
  let d = '';
  for (let x = 0; x < 4200;) { const w = rnd(120, 50), h = rnd(430, 200); d += `M${n(x)} 620V${n(620 - h)}h${n(w)}V620Z`; if (rnd() > 0.7) d += `M${n(x + w / 2 - 2)} ${n(620 - h - 40)}h4v44h-4Z`; x += w + rnd(16, -10); }
  const empire = (x: number) => `M${x} 620V330h22V250h18V190h14V150h10l6-26h4V60h6v64h4l6 26h10v40h14v60h18v80h22V620Z`;
  const chrysler = (x: number) => `M${x} 620V300h12V220h10q4-60 22-84L${x + 48} 60l4 76q18 24 22 84h10v80h12V620Z`;
  const slant = (x: number) => `M${x} 620V210l86-70V620Z`;
  const glass = (x: number) => `M${x} 620L${x + 14} 170 ${x + 52} 150 ${x + 78} 620Z`;
  return `<path fill="#FAB548" d="${d}${empire(1330)}${chrysler(1720)}${slant(2010)}${glass(980)}${glass(2380)}${chrysler(560)}${slant(3100)}"/>`;
}

/** Queens rooftops: 540 high, ground at 540. */
export function rooftops(width = 4400): string {
  seed = 1985;
  let walls = '', trim = '', win = '', lit = '', dark = '';
  for (let x = 0; x < width;) {
    const w = rnd(250, 150), h = rnd(500, 250), y = 540 - h, k = pick([0, 1, 2]);
    walls += `M${n(x)} 540V${n(y)}h${n(w)}V540Z`;
    trim += `M${n(x - 7)} ${n(y)}h${n(w + 14)}v9h${n(-w - 14)}ZM${n(x - 3)} ${n(y + 9)}h${n(w + 6)}v6h${n(-w - 6)}Z`;
    for (let b = x + 6; b < x + w - 6; b += 17) trim += `M${n(b)} ${n(y + 15)}h6v9h-6Z`;
    const cols = Math.floor((w - 24) / 44), gap = (w - cols * 22) / (cols + 1);
    for (let r = 0, wy = y + 44; wy < 430; wy += 62, r++) for (let c = 0; c < cols; c++) {
      const wx = x + gap + c * (22 + gap), p = `M${n(wx)} ${n(wy)}h22v34h-22Z`;
      rnd() > 0.72 ? (lit += p) : (win += p);
      dark += `M${n(wx - 3)} ${n(wy + 34)}h28v4h-28ZM${n(wx + 10)} ${n(wy)}h2v34h-2ZM${n(wx)} ${n(wy + 16)}h22v2h-22Z`;
    }
    if (k === 1 && w > 180) for (let wy = y + 82; wy < 430; wy += 62) dark += `M${n(x + w * 0.3)} ${n(wy)}h${n(w * 0.42)}v4h${n(-w * 0.42)}ZM${n(x + w * 0.3)} ${n(wy - 18)}h${n(w * 0.42)}v2h${n(-w * 0.42)}ZM${n(x + w * 0.36)} ${n(wy)}l${n(w * 0.2)} 58h5l${n(-w * 0.2)}-58Z`;
    if (k === 2) { const t = x + w * 0.4; trim += `M${n(t)} ${n(y - 62)}h54v44h-54ZM${n(t - 5)} ${n(y - 62)}l32-26 32 26ZM${n(t + 6)} ${n(y - 18)}h5v20h-5ZM${n(t + 43)} ${n(y - 18)}h5v20h-5Z`; dark += `M${n(t)} ${n(y - 50)}h54v3h-54ZM${n(t)} ${n(y - 32)}h54v3h-54Z`; }
    if (k === 0) dark += `M${n(x + w * 0.7)} ${n(y - 46)}h3v46h-3ZM${n(x + w * 0.7 - 14)} ${n(y - 40)}h31v2h-31ZM${n(x + w * 0.7 - 9)} ${n(y - 30)}h21v2h-21Z`;
    // shop fronts
    trim += `M${n(x + 12)} 450h${n(w - 24)}l8 26h${n(-w + 8)}Z`; win += `M${n(x + 20)} 480h${n(w * 0.5)}v44h${n(-w * 0.5)}Z`; dark += `M${n(x + w * 0.68)} 480h30v60h-30Z`;
    x += w + (rnd() > 0.75 ? rnd(40, 12) : 0);
  }
  return `<path d="${walls}" fill="#EC9426"/><path d="${trim}" fill="#E08720"/><path d="${win}" fill="#F7B54C"/><path d="${lit}" fill="#FFE48E"/><path d="${dark}" fill="#CF7717"/>`;
}

/** A painted wall in the spirit of the one behind the real truck: 1020 x 456. Original stripes, not a copy of that artwork. */
export function mural(): string {
  const W = 1020, H = 456, wave = (y: number, amp: number, len: number, ph: number) => { let p = `M0 ${n(y + Math.sin(ph) * amp)}`; for (let x = 0; x <= W; x += 30) p += `L${x} ${n(y + Math.sin((x / len) * T + ph) * amp + Math.sin((x / len) * T * 0.5) * amp * 0.6)}`; return p; };
  let s = `<rect width="${W}" height="${H}" fill="#FFC531"/>`;
  for (let x = -40; x < W; x += 76) { let p = `M${x} 0`, back = ''; for (let y = 0; y <= 300; y += 20) { const o = Math.sin(y / 34 + x / 190) * 15; p += `L${n(x + o)} ${y}`; back = `L${n(x + 38 + o)} ${y}` + back; } s += `<path d="${p}${back}Z" fill="#E9482B"/>`; }
  // sunburst
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 0.62 - 0.12, b = ((i + 0.5) / 16) * Math.PI * 0.62 - 0.12, R = 330; s += `<path d="M150 -30Q${n(150 + Math.cos(a - 0.25) * R * 0.6)} ${n(-30 + Math.sin(a - 0.25) * R * 0.6)} ${n(150 + Math.cos(a) * R)} ${n(-30 + Math.sin(a) * R)}L${n(150 + Math.cos(b) * R)} ${n(-30 + Math.sin(b) * R)}Q${n(150 + Math.cos(b - 0.25) * R * 0.6)} ${n(-30 + Math.sin(b - 0.25) * R * 0.6)} 150 -30Z" fill="${i % 2 ? '#D92F2A' : '#FFF3DA'}"/>`; }
  ['#F58A2C', '#FFC531', '#B79C98', '#4FC3AE', '#F58A2C', '#FFD968', '#D92F2A', '#B79C98', '#FFC531', '#4FC3AE'].forEach((c, i) => { s += `<path d="${wave(196 + i * 30, 24 - i, 390 + i * 12, i * 0.55)}V${H}H0Z" fill="${c}"/>`; });
  // faint brick courses so it reads as a wall
  let br = ''; for (let y = 12; y < H; y += 12) br += `M0 ${y}H${W}`;
  return `${s}<path d="${br}" stroke="#7A2F16" stroke-opacity=".13" stroke-width="1.5"/>`;
}

/** Brick corner building with a fire escape and awning: 820 x 640. */
export function cornerBuilding(): string {
  seed = 1986;
  let br = '', win = '', sill = '', esc = '';
  for (let y = 40; y < 430; y += 13) for (let x = (y / 13) % 2 ? 0 : 16; x < 820; x += 32) if (rnd() > 0.55) br += `M${x} ${y}h28v9h-28Z`;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
    const x = 44 + c * 130, y = 78 + r * 122;
    win += `<rect x="${x}" y="${y}" width="58" height="80" fill="${rnd() > 0.65 ? '#FFE48E' : '#3C5768'}"/><path d="M${x} ${y + 39}h58M${x + 29} ${y}v80" stroke="#F3D9B0" stroke-width="4"/>`;
    sill += `M${x - 8} ${y + 80}h74v9h-74ZM${x - 8} ${y - 14}h74v12h-74Z`;
    if (rnd() > 0.7) win += `<rect x="${x + 10}" y="${y + 52}" width="38" height="28" fill="#D7DEE2"/><path d="M${x + 14} ${y + 59}h30M${x + 14} ${y + 66}h30M${x + 14} ${y + 73}h30" stroke="#93A3AF" stroke-width="2"/>`;
  }
  for (let r = 0; r < 3; r++) { const y = 164 + r * 122; esc += `M160 ${y}h214v6h-214ZM160 ${y - 34}h214v4h-214Z`; for (let x = 160; x <= 370; x += 15) esc += `M${x} ${y - 34}h3v36h-3Z`; if (r < 2) esc += `M190 ${y}l120 122h9L199 ${y}Z`; }
  let aw = ''; for (let i = 0; i < 20; i++) aw += `<path d="M${20 + i * 39} 452h39l${n((i - 9.5) * 0.9)} 52q-19.500 16-39 0Z" fill="${i % 2 ? '#FFF6E0' : '#2C7A56'}"/>`;
  return `<rect width="820" height="640" fill="#CC5C2E"/><path d="${br}" fill="#B94E24"/><path d="M-12 0H832V26H-12Z" fill="#8E3B1E"/><path d="M-4 26H824V38H-4Z" fill="#E08A55"/>${win}<path d="${sill}" fill="#F0C79A"/><path d="${esc}" fill="#2B2320"/><path d="M0 440H820V640H0Z" fill="#7C3218"/><path d="M36 500H420V612H36Z" fill="#FFE9A8"/><path d="M36 500H420V612H36ZM164 500V612M292 500V612" fill="none" stroke="#2B2320" stroke-width="7"/><path d="M470 500h104v140H470Z" fill="#23343F"/>${aw}`;
}

export function wheel(x: number, y: number): string {
  const dots = (k: number, r: number, size: number, rx = 1) => Array.from({ length: k }, (_, i) => { const a = (i / k) * T; return `<ellipse cx="${n(x + Math.cos(a) * r)}" cy="${n(y + Math.sin(a) * r)}" rx="${size * rx}" ry="${size}" transform="rotate(${n((a * 180) / Math.PI + 90)} ${n(x + Math.cos(a) * r)} ${n(y + Math.sin(a) * r)})"/>`; }).join('');
  let tread = ''; for (let i = 0; i < 40; i++) { const a = (i / 40) * T; tread += `M${n(x + Math.cos(a) * 83)} ${n(y + Math.sin(a) * 83)}L${n(x + Math.cos(a) * 88)} ${n(y + Math.sin(a) * 88)}`; }
  return `<circle cx="${x}" cy="${y}" r="88" fill="#151D24"/><path d="${tread}" stroke="#2F3C47" stroke-width="4"/><circle cx="${x}" cy="${y}" r="73" fill="none" stroke="#28343E" stroke-width="7"/><circle cx="${x}" cy="${y}" r="58" fill="#8FA0AC"/><circle cx="${x}" cy="${y}" r="54" fill="#F3F6F8"/><circle cx="${x}" cy="${y}" r="45" fill="#DCE4E9"/><g fill="#33424D">${dots(6, 37, 5.500, 1.500)}</g><circle cx="${x}" cy="${y}" r="26" fill="#F3F6F8"/><circle cx="${x}" cy="${y}" r="26" fill="none" stroke="#A9B7C1" stroke-width="2.500"/><g fill="#7F919D">${dots(8, 19.500, 2.800)}</g><circle cx="${x}" cy="${y}" r="11" fill="#AEBCC6"/><circle cx="${x}" cy="${y}" r="5.500" fill="#6B7D89"/><path d="M${x - 44} ${y - 22}A49 49 0 0 1 ${x - 12} ${y - 48}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`;
}

export function rivets(...rows: [x0: number, y0: number, x1: number, y1: number, step: number][]): string {
  let d = '';
  for (const [x0, y0, x1, y1, step] of rows) { const L = Math.hypot(x1 - x0, y1 - y0), k = Math.floor(L / step); for (let i = 0; i <= k; i++) d += `M${n(x0 + ((x1 - x0) * i) / k)} ${n(y0 + ((y1 - y0) * i) / k)}h.1`; }
  return `<path d="${d}" stroke="#3A86C0" stroke-width="4" stroke-linecap="round"/>`;
}
