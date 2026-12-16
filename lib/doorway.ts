/** Corners of the doorway in a photograph, as fractions of it: top left, top right, bottom right, bottom left. */
export type Door = number[][];

const PHOTO = 3 / 2, FOCUS_Y = 0.6; // must match object-position in .view img
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Places two stacked photographs so that the inner one is seen through the doorway of the outer one.
 * p = 0: standing in the outer room. p = 1: arrived in the inner one.
 */
export function passDoor(box: HTMLElement, outer: HTMLElement, inner: HTMLElement, door: Door, p: number) {
  const W = box.clientWidth, H = box.clientHeight;
  const h = Math.max(W / PHOTO, H), w = h * PHOTO;
  const pts = door.map(([x, y]) => [x * w + (W - w) / 2, y * h + (H - h) * FOCUS_Y]);
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const dx = (x0 + x1) / 2, dy = (y0 + y1) / 2;

  // Walk straight at the doorway: the fixed point is chosen so that the door ends up around the whole frame.
  const S = Math.min(Math.max(W / (x1 - x0), H / (y1 - y0)), 6.5), s = Math.pow(S, p);
  const cx = (dx * S - W / 2) / (S - 1), cy = (dy * S - H / 2) / (S - 1);
  const far = outer.firstElementChild as HTMLElement, room = inner.firstElementChild as HTMLElement;
  outer.style.cssText = "visibility:visible;z-index:1";
  far.style.cssText = `transform-origin:0 0;transform:translate(${cx * (1 - s)}px,${cy * (1 - s)}px) scale(${s})`;

  const open = p ** 4, frame = [[0, 0], [W, 0], [W, H], [0, H]];
  const q = pts.map(([x, y], i) => [mix(cx + (x - cx) * s, frame[i][0], open), mix(cy + (y - cy) * s, frame[i][1], open)]);
  inner.style.cssText = `visibility:visible;z-index:2;opacity:${Math.min(p / 0.14, 1)};clip-path:polygon(${q.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;

  // The next room is farther away than the door, so it grows more slowly, but it always fills the opening.
  const l = Math.max(0, Math.min(q[0][0], q[3][0])), r = Math.min(W, Math.max(q[1][0], q[2][0]));
  const t = Math.max(0, Math.min(q[0][1], q[1][1])), b = Math.min(H, Math.max(q[2][1], q[3][1]));
  const k = Math.min(1, Math.max(mix(0.5, 1, p), (r - l) / W, (b - t) / H));
  const hold = (c: number, lo: number, hi: number, size: number) => Math.min(lo, Math.max(hi - size, c - size / 2));
  const ox = hold(mix(dx, W / 2, p), l, r, W * k), oy = hold(mix(dy, H / 2, p), t, b, H * k);
  room.style.cssText = `transform-origin:0 0;transform:translate(${ox}px,${oy}px) scale(${k})`;
}
