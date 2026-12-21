import { Easing } from "remotion";
// Everything that happens, in seconds. The app is a 1280 x 800 window; the camera moves over it.

export const END = 31.5;
export const APP = { w: 1280, h: 800 };
const smooth = Easing.bezier(0.65, 0, 0.2, 1);
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** 0 before `from`, 1 after `to`, eased in between */
export const ease = (t: number, from: number, to: number, f = smooth) => f(clamp((t - from) / (to - from)));
export const between = (t: number, from: number, to: number, fade = 0.22) => Math.min(ease(t, from, from + fade), 1 - ease(t, to - fade, to));

export interface Point { x: number; y: number }

/* ---------- The canvas ---------- */
export interface Card { id: string; parent: string; born: number; done: number; w: number; h: number; first: Point; tidy: Point }
export const REPO = { w: 300, h: 318 };
export const CARDS: Card[] = [
  { id: "readme", parent: "repo", born: 9.3, done: 12.7, w: 460, h: 540, first: { x: 440, y: -110 }, tidy: { x: 430, y: -460 } },
  { id: "linkedin", parent: "readme", born: 14.7, done: 17.7, w: 400, h: 370, first: { x: 1040, y: -190 }, tidy: { x: 1020, y: -400 } },
  { id: "x", parent: "readme", born: 16.7, done: 18.6, w: 400, h: 240, first: { x: 1090, y: 240 }, tidy: { x: 1020, y: 18 } },
  { id: "changelog", parent: "repo", born: 18.5, done: 20.3, w: 460, h: 310, first: { x: 380, y: 500 }, tidy: { x: 430, y: 128 } },
  { id: "devto", parent: "readme", born: 18.8, done: 20.7, w: 400, h: 330, first: { x: 960, y: 560 }, tidy: { x: 1020, y: 306 } },
  { id: "launch", parent: "repo", born: 19.1, done: 20.8, w: 460, h: 320, first: { x: 470, y: 870 }, tidy: { x: 430, y: 486 } },
];
export const TIDY = 21.45;
export const placeOf = (c: Card, t: number): Point => {
  const p = ease(t, TIDY, TIDY + 0.8);
  return { x: lerp(c.first.x, c.tidy.x, p), y: lerp(c.first.y, c.tidy.y, p) };
};

/** Middle of the canvas on screen, and what the canvas shows there: a world position and a zoom. */
const MID = { x: 768, y: 430 };
const VIEWS: [number, number, { x: number; y: number; z: number }][] = [
  [0, 0, { x: 150, y: 165, z: 1 }], [8.9, 10.1, { x: 470, y: 160, z: 0.98 }], [12.9, 13.7, { x: 830, y: 175, z: 0.72 }], [18.4, 19.5, { x: 740, y: 440, z: 0.47 }], [TIDY, TIDY + 0.9, { x: 710, y: 125, z: 0.51 }],
];
export function view(t: number) {
  let v = VIEWS[0][2];
  for (const [a, b, to] of VIEWS.slice(1)) {
    const p = ease(t, a, b);
    v = { x: lerp(v.x, to.x, p), y: lerp(v.y, to.y, p), z: lerp(v.z, to.z, p) };
  }
  return v;
}
export const toScreen = (p: Point, t: number): Point => {
  const v = view(t);
  return { x: MID.x + (p.x - v.x) * v.z, y: MID.y + (p.y - v.y) * v.z };
};

/** Pulling a new piece out of a handle */
export const DRAGS = [
  { from: { x: 300, y: 159 }, to: { x: 440, y: 160 }, start: 7.3, drop: 8.1, dialog: [8.15, 9.25] as const, pick: "README", options: "pocket-notes" },
  { from: { x: 900, y: 160 }, to: { x: 1040, y: -5 }, start: 13.4, drop: 13.95, dialog: [14.0, 14.7] as const, pick: "LinkedIn", options: "README" },
  { from: { x: 900, y: 160 }, to: { x: 1090, y: 360 }, start: 15.35, drop: 15.85, dialog: [15.9, 16.7] as const, pick: "X", options: "README" },
];

/* ---------- Other moments ---------- */
export const T = {
  type: [1.45, 2.65] as const, importClick: 3.05, canvas: 3.95,
  secrets: [5.35, 6.75] as const,
  ask: [22.9, 26.9] as const, question: [23.5, 24.5] as const, answer: [24.9, 26.4] as const,
  image: [27.5, 30.0] as const, numbers: 28.75,
};

/* ---------- Mouse ---------- */
export const DIALOG = { x: 384, y: 158, w: 512, h: 480 };
export const WRITE = { x: 836, y: 596 };
const world = (p: Point, t: number) => toScreen(p, t);
/** [arrives at, position, clicks?] */
const MOUSE: [number, Point, boolean?][] = [
  [0, { x: 940, y: 620 }], [1.35, { x: 470, y: 251 }, true], [3.0, { x: 866, y: 251 }, true], [4.4, { x: 840, y: 620 }],
  [5.3, { x: 712, y: 442 }, true], [6.7, { x: 712, y: 442 }, true], [7.25, world(DRAGS[0].from, 7.25)], [8.1, world(DRAGS[0].to, 8.1)], [9.15, WRITE, true],
  [10.2, { x: 1130, y: 640 }], [12.5, { x: 1130, y: 640 }], [13.35, world(DRAGS[1].from, 13.75)], [13.95, world(DRAGS[1].to, 13.95)], [14.6, WRITE, true],
  [15.3, world(DRAGS[2].from, 15.3)], [15.85, world(DRAGS[2].to, 15.85)], [16.25, { x: 796, y: 269 }, true], [16.62, WRITE, true],
  [18.2, { x: 1000, y: 690 }], [TIDY - 0.05, { x: 1022, y: 97 }, true], [T.ask[0] - 0.05, { x: 1124, y: 97 }, true], [T.question[0], { x: 1010, y: 690 }, true], [24.75, { x: 1222, y: 764 }, true],
  [T.ask[1] - 0.1, { x: 1251, y: 31 }, true], [T.image[0] - 0.05, { x: 518, y: 512 }, true], [T.numbers - 0.03, { x: 826, y: 561 }, true], [T.image[1] - 0.05, { x: 1127, y: 176 }, true], [30.9, { x: 1010, y: 560 }],
];
export function mouse(t: number) {
  let i = MOUSE.findIndex(([at]) => at > t);
  if (i < 0) i = MOUSE.length;
  const [at, from] = MOUSE[i - 1];
  const next = MOUSE[i];
  const click = MOUSE.reduce((m, [a, , c]) => (c && t >= a && t < a + 0.35 ? (t - a) / 0.35 : m), -1);
  if (!next) return { ...from, click };
  const far = Math.hypot(next[1].x - from.x, next[1].y - from.y);
  const p = ease(t, Math.max(at, next[0] - clamp(0.35 + far / 900, 0.4, 1.1)), next[0], Easing.bezier(0.45, 0, 0.15, 1));
  const bend = Math.sin(p * Math.PI) * Math.min(far * 0.06, 26); // hands move in a slight curve
  return { x: lerp(from.x, next[1].x, p), y: lerp(from.y, next[1].y, p) - bend, click };
}

/* ---------- Camera: [starts, arrives, middle x, middle y, width, tall?: the same for phones] ---------- */
type Shot = [number, number, number, number, number, [number, number, number]?];
const CAMERA: Shot[] = [
  [0, 0, 640, 400, 1280, [606, 400, 640]], [0.45, 1.6, 606, 270, 700, [606, 340, 600]], [3.5, 4.5, 768, 400, 1080, [768, 430, 560]], [4.6, 5.6, 768, 420, 560, [768, 430, 360]],
  [7.0, 8.0, 740, 420, 860, [780, 410, 520]], [8.15, 8.8, 680, 400, 760, [640, 400, 560]], [9.3, 10.6, 880, 420, 640, [964, 400, 500]], [12.7, 13.7, 870, 420, 900, [838, 410, 640]], [16.7, 17.6, 960, 360, 660, [1064, 370, 430]],
  [18.4, 19.7, 768, 420, 1190, [768, 430, 640]], [22.75, 23.7, 1000, 570, 720, [1024, 480, 512]], [24.75, 25.5, 1000, 250, 660, [1024, 330, 512]], [26.7, 27.7, 640, 400, 1130, [620, 420, 600]], [27.9, 28.7, 886, 395, 700, [888, 400, 500]],
  [29.8, 30.9, 640, 400, 1280, [768, 430, 640]],
];
export function camera(t: number, aspect: number) {
  const tall = aspect < 1;
  let c = { x: 640, y: 400, w: 1280 };
  CAMERA.forEach(([a, b, x, y, w, m], i) => {
    const to = tall ? { x: m?.[0] ?? x, y: m?.[1] ?? y, w: m?.[2] ?? 640 } : { x, y, w };
    if (!i) return void (c = to);
    const p = ease(t, a, b, Easing.bezier(0.6, 0, 0.15, 1));
    c = { x: lerp(c.x, to.x, p), y: lerp(c.y, to.y, p), w: Math.exp(lerp(Math.log(c.w), Math.log(to.w), p)) };
  });
  const w = Math.min(c.w, APP.w, APP.h * aspect);
  const h = w / aspect;
  return { w, x: clamp(c.x, w / 2, APP.w - w / 2), y: clamp(c.y, h / 2, APP.h - h / 2) };
}
