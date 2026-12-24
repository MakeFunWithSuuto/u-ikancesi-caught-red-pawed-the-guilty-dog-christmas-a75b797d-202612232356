// The moment of being caught: a pointing finger on one side, a muffled denial on the other.
import { Canvas, smooth, poly, ellipse, solid, linear, type Pt } from './raster.ts';

const INK = '#35180f';
const SKIN = '#f2bd93';

export function drawPointingArm(c: Canvas): void {
  // drawn along its own axis: u runs from the wrist to the fingertip, v > 0 is the thumb side
  const angle = 2.55, ox = 964, oy = 292;
  const at = (u: number, v: number): Pt => [ox + u * Math.cos(angle) - v * Math.sin(angle), oy + u * Math.sin(angle) + v * Math.cos(angle)];
  const curve = (points: [number, number][]) => smooth(points.map(([u, v]) => at(u, v)));
  const skin = linear(...at(40, 60), ...at(40, -60), [[0, '#ffd3ab'], [1, '#e39c74']]);

  c.fill(curve([[-190, 74], [0, 50], [150, 26], [140, -10], [60, -62], [-190, -62]]), solid('#08201c', 0.35), { blur: 16 });

  // curled fingers, palm, pointing index, thumb
  for (const u of [84, 62, 40]) c.shape(curve([[u - 26, -26], [u, -54], [u + 18, -48], [u + 14, -18]]), skin, 6);
  c.shape(curve([[-6, 40], [52, 42], [82, 24], [82, -20], [44, -34], [-6, -38]]), skin, 6);
  const index = curve([[50, 28], [92, 30], [138, 25], [157, 13], [150, -1], [128, -4], [96, -7], [56, -8]]);
  c.shape(index, skin, 6);
  c.fill(curve([[134, 18], [150, 16], [153, 8], [138, 7]]), solid('#ffe9dc', 0.95));
  c.stroke(poly([at(104, 26), at(102, 4)]), 3, solid('#a8643f', 0.8));
  c.shape(curve([[6, 36], [30, 58], [66, 56], [84, 44], [76, 32], [42, 30]]), skin, 6);

  const sleeve = curve([[-300, 80], [-300, 80], [-10, 52], [-10, 52], [-10, -50], [-10, -50], [-300, -78], [-300, -78]]);
  const wool = c.shape(sleeve, linear(...at(-100, 70), ...at(-100, -70), [[0, '#e2333f'], [1, '#8f0f1f']]), 7);
  for (const u of [-70, -150]) {
    const zig: Pt[] = [];
    for (let i = 0; i <= 10; i++) zig.push(at(u + (i % 2 ? 16 : -4), -90 + i * 18));
    c.stroke(poly(zig), 11, '#fff6e6', { clip: wool });
  }
  const cuff = curve([[-34, 56], [-34, 56], [10, 50], [10, 50], [10, -48], [10, -48], [-34, -54], [-34, -54]]);
  const rib = c.shape(cuff, linear(...at(0, 60), ...at(0, -60), [[0, '#2f8a4c'], [1, '#125230']]), 6);
  for (let v = -40; v <= 40; v += 16) c.stroke(poly([at(-30, v), at(6, v)]), 4, solid('#0b3a20', 0.8), { clip: rib });

  // little impact ticks at the fingertip
  for (const [u, v, du, dv] of [[174, 34, 196, 52], [180, 8, 208, 8], [172, -18, 194, -38]]) {
    c.stroke(poly([at(u, v), at(du, dv)]), 14, INK);
    c.stroke(poly([at(u, v), at(du, dv)]), 7, '#ffe27a');
  }
}

// Stroke letters: polylines on a box one unit tall; the number is the glyph's width.
const LETTERS: Record<string, [number, [number, number][][]]> = {
  W: [1.05, [[[0, 0], [0.23, 1], [0.525, 0.3], [0.82, 1], [1.05, 0]]]],
  H: [0.62, [[[0, 0], [0, 1]], [[0.62, 0], [0.62, 1]], [[0, 0.5], [0.62, 0.5]]]],
  A: [0.72, [[[0, 1], [0.36, 0], [0.72, 1]], [[0.14, 0.66], [0.58, 0.66]]]],
  F: [0.54, [[[0, 1], [0, 0], [0.54, 0]], [[0, 0.48], [0.44, 0.48]]]],
  T: [0.66, [[[0, 0], [0.66, 0]], [[0.33, 0], [0.33, 1]]]],
  U: [0.62, [[[0, 0], [0, 0.66], [0.07, 0.9], [0.31, 1], [0.55, 0.9], [0.62, 0.66], [0.62, 0]]]],
  R: [0.62, [[[0, 1], [0, 0], [0.4, 0], [0.57, 0.07], [0.62, 0.25], [0.57, 0.43], [0.4, 0.5], [0, 0.5]], [[0.32, 0.5], [0.62, 1]]]],
  K: [0.62, [[[0, 0], [0, 1]], [[0.6, 0], [0, 0.6]], [[0.2, 0.42], [0.62, 1]]]],
  E: [0.54, [[[0.54, 0], [0, 0], [0, 1], [0.54, 1]], [[0, 0.5], [0.44, 0.5]]]],
  Y: [0.7, [[[0, 0], [0.35, 0.5], [0.7, 0]], [[0.35, 0.5], [0.35, 1]]]],
  '?': [0.56, [[[0, 0.22], [0.08, 0.05], [0.29, 0], [0.5, 0.06], [0.56, 0.23], [0.47, 0.39], [0.3, 0.52], [0.28, 0.7]], [[0.28, 0.98], [0.28, 0.99]]]],
};

function lettering(c: Canvas, text: string, cx: number, top: number, size: number, weight: number): void {
  const gap = 0.24 * size;
  const glyphs = [...text].map((ch) => LETTERS[ch]);
  let x = cx - (glyphs.reduce((s, [w]) => s + w * size + gap, 0) - gap) / 2;
  for (const [w, strokes] of glyphs) {
    for (const line of strokes) c.stroke(poly(line.map(([u, v]): Pt => [x + u * size, top + v * size])), weight, INK);
    x += w * size + gap;
  }
}

export function drawBubble(c: Canvas): void {
  // a wobbly edge is the comic-strip sign for a voice that is muffled by something
  const balloon = poly(Array.from({ length: 280 }, (_, i): Pt => {
    const a = (i / 280) * Math.PI * 2, wobble = 1 + 0.03 * Math.sin(a * 14);
    return [180 + Math.cos(a) * 156 * wobble, 128 + Math.sin(a) * 100 * wobble];
  }));
  const tail = poly([[222, 204], [306, 270], [284, 188]]);
  c.fill(ellipse(186, 138, 160, 104), solid('#08201c', 0.4), { blur: 14 });
  c.stroke(balloon, 15, INK, { closed: true });
  c.stroke(tail, 15, INK, { closed: true });
  c.fill(balloon, '#ffffff');
  c.fill(tail, '#ffffff');
  lettering(c, 'WHAF', 180, 70, 46, 11);
  lettering(c, 'TURKEY?', 180, 142, 41, 10);
}
