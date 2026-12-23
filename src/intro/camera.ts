/**
 * The scene is laid out in "truck units": x runs along the truck from its front bumper, y = 728 is the road.
 * A shot pins a world point (x, y) to a screen point (sx, sy) at a zoom. Shots are derived from the live
 * viewport on every frame, so resizing or rotating the phone mid-animation needs no special handling.
 */
export type View = { w: number; h: number; /** height of the text + buttons block */ textH: number };
export type Cam = { zoom: number; x: number; y: number; sx: number; sy: number };

const ROAD = 728;
/** Road surface down to just below the double yellow line. */
const KERB_TO_LINE = 81;

export const isTall = (v: View) => v.w / v.h < 0.85;

/** On tall screens the street sign moves above the roof, behind the truck, so it is never cropped. */
export const signOffset = (v: View) => (isTall(v) ? { x: -378, y: -206 } : { x: 0, y: 0 });

function shots(v: View): [Cam, Cam, Cam] {
  const { w, h, textH } = v, tall = isTall(v), mid = !tall && w < 1100;
  const room = h - textH - 16;
  const rest = tall ? Math.min(w / 715, room / 1120) : Math.min(w / (mid ? 1310 : 1780), room / 925);
  return [
    tall
      ? { x: 1010, y: ROAD, sx: w / 2, sy: h * 0.74, zoom: Math.max(w / 1150, h / 2200) }
      : { x: 870, y: ROAD, sx: w / 2, sy: h * 0.79, zoom: Math.min(w / 2250, h / 1250) },
    tall
      ? { x: 1125, y: 330, sx: w / 2, sy: h * 0.5, zoom: w / 600 }
      : { x: w < 900 ? 1265 : 1170, y: 300, sx: w / 2, sy: h * 0.525, zoom: Math.min(w / 1000, h / 790) },
    { x: tall ? 1135 : mid ? 1118 : 885, y: ROAD, sx: w / 2, sy: room - KERB_TO_LINE * rest, zoom: rest },
  ];
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** s: 0 = wide street, 1 = close on the window, 2 = resting home page. Fractions blend between them. */
export function cameraAt(s: number, v: View): Cam {
  const S = shots(v), i = Math.min(1, Math.max(0, Math.floor(s))), t = s - i, a = S[i], b = S[i + 1];
  return {
    zoom: Math.exp(mix(Math.log(a.zoom), Math.log(b.zoom), t)),
    x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), sx: mix(a.sx, b.sx, t), sy: mix(a.sy, b.sy, t),
  };
}

export const project = (c: Cam, x: number, y: number): [number, number] => [c.sx + (x - c.x) * c.zoom, c.sy + (y - c.y) * c.zoom];

export const toTransform = (c: Cam) => `translate(${c.sx}px,${c.sy}px) scale(${c.zoom}) translate(${-c.x}px,${-c.y}px)`;
