import { describe, expect, it } from 'vitest';
import { cameraAt, project, signOffset, type View } from '../../src/intro/camera';

// textH = height of the tagline + buttons block measured in the real page at that size
const views: Record<string, View> = {
  '1920x1080': { w: 1920, h: 1080, textH: 87 }, '1440x900': { w: 1440, h: 900, textH: 81 },
  '1024x768': { w: 1024, h: 768, textH: 77 }, '820x1180': { w: 820, h: 1180, textH: 90 },
  '720x800': { w: 720, h: 800, textH: 116 }, '390x844': { w: 390, h: 844, textH: 142 },
  '360x640': { w: 360, h: 640, textH: 136 }, '844x390': { w: 844, h: 390, textH: 77 },
};
const inside = (v: View, [x, y]: [number, number]) => {
  expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(v.w);
  expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(v.h);
};
// the two street signs, as rotated rectangles around their centres (truck units)
const signCorners = (v: View) => {
  const o = signOffset(v), out: [number, number][] = [];
  for (const [cx, cy, w, h, deg] of [[1566, 158, 378, 110, 4], [1546, 24, 378, 110, 20]] as const) {
    const a = (deg * Math.PI) / 180;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const x = (sx * w) / 2, y = (sy * h) / 2;
      out.push([cx + o.x + x * Math.cos(a) - y * Math.sin(a), cy + o.y + x * Math.sin(a) + y * Math.cos(a)]);
    }
  }
  return out;
};

describe.each(Object.entries(views))('framing at %s', (_, v) => {
  it('rests with hat, platter and both signs on screen, road line above the text', () => {
    const c = cameraAt(2, v);
    inside(v, project(c, 1056, 8)); inside(v, project(c, 1128, 622));
    for (const [x, y] of signCorners(v)) inside(v, project(c, x, y));
    expect(project(c, 0, 809)[1]).toBeLessThanOrEqual(v.h - v.textH);
  });
  it('keeps the face and tray on screen in the close-up', () => {
    const c = cameraAt(1, v);
    inside(v, project(c, 1056, 150)); inside(v, project(c, 1128, 457));
  });
  it('moves continuously through the close-up', () => {
    const a = project(cameraAt(1 - 1e-6, v), 1056, 150), b = project(cameraAt(1 + 1e-6, v), 1056, 150);
    expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(0.1);
  });
});
