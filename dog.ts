// The culprit: a beagle holding the whole roast turkey in its mouth and looking the other way.
import { Path, Canvas, smooth, poly, ellipse, solid, linear, radial, type Pt } from './raster.ts';

const INK = '#35180f';
const TAN = '#d68b40';
const TAN_DARK = '#a8622a';
const EAR = '#8a4520';
const CREAM = '#fff6e6';
const CREAM_SHADE = '#e4cdb0';

const mirror = (points: Pt[]): Pt[] => points.map(([x, y]) => [1000 - x, y]);

const HEAD: Pt[] = [
  [500, 188], [598, 204], [660, 262], [684, 345], [695, 420], [728, 478], [712, 535], [640, 578],
  [500, 598], [360, 578], [288, 535], [272, 478], [305, 420], [316, 345], [340, 262], [402, 204],
];

export function drawBody(c: Canvas): void {
  // chair back, so the dog is plainly seated at the dinner
  for (const y of [580, 650]) {
    c.shape(smooth([[244, y], [500, y - 26], [756, y], [756, y], [756, y + 36], [756, y + 36], [500, y + 12], [244, y + 36], [244, y + 36], [244, y]]),
      linear(0, y - 26, 0, y + 36, [[0, '#b06a36'], [1, '#6d3a1c']]), 6);
  }
  for (const x of [252, 748]) {
    c.shape(smooth([[x - 19, 560], [x + 19, 560], [x + 19, 560], [x + 22, 800], [x + 22, 800], [x - 22, 800], [x - 22, 800], [x - 19, 560]]),
      linear(x - 22, 0, x + 22, 0, [[0, '#a96232'], [1, '#63321a']]), 6);
    c.shape(ellipse(x, 546, 28, 26), radial(x - 9, 537, 38, 38, [[0, '#d08a50'], [1, '#6d3a1c']]), 6);
  }

  const torso = smooth([[410, 520], [590, 520], [668, 600], [706, 700], [715, 800], [715, 800], [285, 800], [285, 800], [294, 700], [332, 600]]);
  const body = c.shape(torso, linear(300, 540, 700, 760, [[0, '#dd9548'], [1, TAN_DARK]]), 7);
  c.fill(smooth([[430, 570], [570, 570], [604, 690], [590, 810], [410, 810], [396, 690]]), CREAM, { clip: body });
  c.fill(ellipse(500, 640, 220, 48), solid('#4a2008', 0.45), { clip: body, blur: 24 });

  // collar and bone-shaped tag
  c.stroke(smooth([[372, 632], [432, 676], [500, 690], [568, 676], [628, 632]], false), 30, INK);
  c.stroke(smooth([[374, 633], [432, 675], [500, 689], [568, 675], [626, 633]], false), 20, '#c51f30');
  const tag = new Path()
    .add(ellipse(478, 700, 11, 11)).add(ellipse(478, 716, 11, 11))
    .add(ellipse(522, 700, 11, 11)).add(ellipse(522, 716, 11, 11))
    .add(poly([[478, 700], [522, 700], [522, 716], [478, 716]]));
  c.stroke(tag, 8, INK, { closed: true });
  c.fill(tag, linear(0, 690, 0, 726, [[0, '#ffe58a'], [1, '#d99a1e']]));
}

export function drawHead(c: Canvas): void {
  c.fill(ellipse(506, 420, 240, 210), solid('#08201c', 0.4), { blur: 34 });
  const head = c.shape(smooth(HEAD), radial(455, 300, 300, 320, [[0, '#eca757'], [0.6, TAN], [1, TAN_DARK]]), 8);

  // white blaze running down into the stuffed muzzle
  const blaze = smooth([[500, 196], [520, 262], [530, 345], [575, 405], [662, 432], [716, 486], [690, 545], [592, 580],
    [500, 592], [408, 580], [310, 545], [284, 486], [338, 432], [425, 405], [470, 345], [480, 262]]);
  c.fill(blaze, radial(470, 430, 260, 230, [[0, '#ffffff'], [0.65, CREAM], [1, CREAM_SHADE]]), { clip: head });

  // puffed cheeks
  for (const x of [318, 682]) {
    c.fill(ellipse(x, 482, 52, 44), radial(x, 476, 52, 44, [[0, '#ff8f7a', 0.75], [1, '#ff8f7a', 0]]), { clip: head });
  }
  c.stroke(smooth([[300, 455], [288, 495], [312, 535]], false), (t) => 2 + 5 * Math.sin(t * Math.PI), solid(INK, 0.6));
  c.stroke(smooth([[700, 455], [712, 495], [688, 535]], false), (t) => 2 + 5 * Math.sin(t * Math.PI), solid(INK, 0.6));
}

export function drawEars(c: Canvas): void {
  const left: Pt[] = [[392, 214], [314, 214], [244, 268], [204, 362], [202, 442], [232, 478], [276, 462], [300, 400], [318, 330], [356, 264]];
  for (const points of [left, mirror(left)]) {
    const path = smooth(points);
    c.fill(smooth(points.map(([x, y]): Pt => [x + 6, y + 12])), solid('#2a0f04', 0.35), { blur: 10 });
    const ear = c.shape(path, linear(200, 220, 320, 470, [[0, '#a45a2a'], [1, EAR]]), 8);
    const inner = points.map(([x, y]): Pt => [x + (x < 500 ? 34 : -34), y + 26]);
    c.fill(smooth(inner), solid('#4d200a', 0.45), { clip: ear, blur: 14 });
  }
}

// Wide whites, irises shoved up and away from the accusing finger.
function eye(c: Canvas, cx: number, cy: number): void {
  const white = c.shape(ellipse(cx, cy, 55, 61), radial(cx - 8, cy - 8, 70, 76, [[0, '#ffffff'], [0.7, '#fdfbf6'], [1, '#d8d4cc']]), 8);
  const ix = cx - 23, iy = cy - 19;
  c.fill(ellipse(ix, iy, 32, 34), radial(ix, iy + 14, 40, 40, [[0, '#b06a24'], [0.6, '#6b3410'], [1, '#2c1204']]), { clip: white });
  c.fill(ellipse(ix, iy, 20, 22), '#140703', { clip: white });
  c.fill(ellipse(ix - 9, iy - 9, 9.5, 9.5), '#ffffff', { clip: white });
  c.fill(ellipse(ix + 10, iy + 11, 4.5, 4.5), '#ffffff', { clip: white });
}

export function drawFace(c: Canvas): void {
  eye(c, 416, 334);
  eye(c, 584, 334);

  // one brow hitched sky-high, the other flat: the face of someone who knows nothing
  c.stroke(smooth([[352, 262], [392, 230], [462, 232]], false), (t) => 10 + 13 * Math.sin(t * Math.PI * 0.85 + 0.2), '#5a260c');
  c.stroke(smooth([[536, 260], [596, 264], [648, 284]], false), (t) => 10 + 13 * Math.sin((1 - t) * Math.PI * 0.85 + 0.2), '#5a260c');

  // sweat drop
  const drop = smooth([[674, 262], [674, 262], [695, 296], [690, 318], [673, 326], [657, 316], [653, 295]]);
  c.shape(drop, linear(655, 270, 692, 325, [[0, '#e8fbff'], [1, '#6fc6ee']]), 5, '#1d4a63');
  c.fill(ellipse(665, 302, 5, 9, 0.4), '#ffffff');
}

// A leg of the roast: meat thick at the hip, bone and paper frill pointing along `angle`.
function drumstick(c: Canvas, hip: Pt, angle: number): void {
  const at = (u: number, v: number): Pt => [hip[0] + u * Math.cos(angle) - v * Math.sin(angle), hip[1] + u * Math.sin(angle) + v * Math.cos(angle)];
  const bone = poly([at(104, 0), at(162, 0)]);
  c.stroke(bone, 32, INK);
  for (const v of [-13, 13]) c.shape(ellipse(...at(168, v), 18, 18), '#fff3da', 6);
  c.stroke(bone, 20, '#fff3da');

  const meat = smooth([at(-42, 0), at(-24, 42), at(24, 50), at(78, 28), at(124, 17), at(124, -17), at(78, -28), at(24, -50), at(-24, -42)]);
  const m = c.shape(meat, radial(...at(22, -12), 108, 96, [[0, '#ea8a28'], [0.5, '#b4490f'], [1, '#641e04']]), 8);
  c.fill(ellipse(...at(34, -24), 40, 11, angle), solid('#ffd9a0', 0.85), { clip: m, blur: 4 });

  // the paper frill every cartoon roast wears
  const frill = poly([at(110, -30), at(124, -20), at(131, -34), at(140, -21), at(152, -33), at(154, -12),
    at(154, 12), at(152, 33), at(140, 21), at(131, 34), at(124, 20), at(110, 30)]);
  c.shape(frill, '#ffffff', 6);
  for (const v of [-11, 0, 11]) c.stroke(poly([at(116, v), at(148, v * 1.6)]), 3.5, '#a9b4c2');
}

export function drawTurkey(c: Canvas): void {
  c.fill(ellipse(520, 630, 205, 50), solid('#2a0f04', 0.5), { blur: 20 });

  // held crosswise: the round breast end pokes out one side, both legs out the other
  const roast = smooth([[500, 486], [602, 492], [686, 516], [742, 562], [736, 620], [682, 660], [590, 672], [500, 668],
    [416, 662], [356, 636], [334, 584], [356, 526], [420, 494]]);
  const skin = c.shape(roast, radial(520, 552, 250, 150, [[0, '#ee9430'], [0.4, '#c25b14'], [0.75, '#8c3208'], [1, '#541803']]), 8);
  c.fill(ellipse(500, 505, 160, 40), solid('#451402', 0.6), { clip: skin, blur: 18 });
  // tucked wing on the breast end
  const wing = smooth([[622, 560], [684, 548], [722, 584], [700, 628], [700, 628], [690, 604], [650, 618], [618, 596]]);
  c.shape(wing, radial(660, 566, 80, 70, [[0, '#d9761e'], [1, '#70260a']]), 5, '#3f1202');
  c.fill(ellipse(664, 562, 30, 8, 0.15), solid('#ffd9a0', 0.8), { blur: 4 });
  // glaze
  c.fill(ellipse(436, 584, 52, 15, -0.35), solid('#ffe9bc', 0.9), { clip: skin, blur: 6 });
  c.fill(ellipse(716, 570, 12, 28, -0.5), solid('#ffe9bc', 0.75), { clip: skin, blur: 4 });
  c.stroke(smooth([[410, 634], [500, 652], [600, 652], [668, 638]], false), (t) => 10 * Math.sin(t * Math.PI), solid('#ffc06a', 0.85), { clip: skin });
  for (const [x, y, r] of [[470, 606, 4], [524, 626, 5], [560, 578, 3.5], [446, 634, 3], [604, 634, 3.5], [500, 586, 2.5], [578, 606, 3]]) {
    c.fill(ellipse(x, y, r, r), solid('#4a1402', 0.75));
  }
  // cranberry splat on the evidence
  c.fill(smooth([[556, 648], [580, 618], [612, 622], [628, 606], [634, 632], [610, 648], [612, 676], [598, 680], [592, 654]]), '#c50f30', { clip: skin });

  drumstick(c, [384, 548], 3.72);
  drumstick(c, [378, 622], 3.08);
}

export function drawMuzzle(c: Canvas): void {
  // lower jaw clamped under the roast
  const chin = c.shape(smooth([[424, 660], [500, 650], [576, 660], [556, 688], [500, 698], [444, 688]]), CREAM, 7);
  c.fill(ellipse(500, 648, 78, 14), solid('#8a5a34', 0.45), { clip: chin, blur: 8 });
  c.stroke(smooth([[478, 678], [500, 684], [522, 678]], false), 5, solid(INK, 0.7));

  // two fat upper lips clamped over the top of the turkey, one little tooth sunk in on each side
  for (const x of [424, 576]) {
    c.shape(smooth([[x - 9, 534], [x + 9, 534], [x + 9, 534], [x + 3, 558], [x - 3, 558], [x - 9, 534], [x - 9, 534]]), '#ffffff', 3.5);
  }
  const lip: Pt[] = [[500, 432], [444, 420], [382, 438], [338, 484], [346, 530], [390, 548], [444, 535], [488, 512], [502, 492]];
  for (const points of [lip, mirror(lip)]) {
    c.fill(smooth(points.map(([x, y]): Pt => [x, y + 12])), solid('#3a1402', 0.45), { blur: 9 });
    const m = c.shape(smooth(points), radial(points[1][0], 462, 130, 110, [[0, '#ffffff'], [0.55, CREAM], [1, CREAM_SHADE]]), 0);
    c.stroke(smooth(points.slice(2), false), 7, INK);
    c.stroke(smooth(points.slice(1, 4), false), (t) => 6 * t, INK, { clip: m });
  }
  for (const [x, y] of [[392, 478], [410, 500], [424, 476], [384, 502], [440, 496]]) {
    c.fill(ellipse(x, y, 4, 4), '#8a5a34');
    c.fill(ellipse(1000 - x, y, 4, 4), '#8a5a34');
  }
  // cranberry smeared across the lip
  c.fill(smooth([[598, 480], [632, 470], [662, 488], [650, 512], [622, 506], [612, 528], [602, 508], [584, 500]]), solid('#c01230', 0.85));

  c.fill(ellipse(500, 452, 50, 18), solid('#8a5a34', 0.45), { blur: 9 });
  const nose = smooth([[446, 406], [468, 384], [500, 380], [532, 384], [554, 406], [536, 440], [500, 460], [464, 440]]);
  const n = c.shape(nose, linear(0, 380, 0, 460, [[0, '#5c3a35'], [0.5, '#2a1412'], [1, '#140806']]), 6);
  c.fill(ellipse(480, 396, 22, 10, -0.2), solid('#ffffff', 0.7), { clip: n, blur: 3 });
  for (const x of [474, 526]) c.fill(ellipse(x, 434, 11, 7, x < 500 ? 0.5 : -0.5), '#0a0302');
  c.stroke(poly([[500, 458], [500, 490]]), 6, INK);
}

export function drawHat(c: Canvas): void {
  const cone = smooth([[392, 204], [420, 128], [494, 72], [586, 70], [660, 110], [724, 186], [734, 222], [734, 222],
    [704, 228], [704, 228], [670, 176], [628, 162], [612, 210], [612, 210], [500, 192]]);
  const red = c.shape(cone, linear(420, 80, 680, 220, [[0, '#f0394a'], [1, '#a50f24']]), 8);
  c.stroke(smooth([[470, 108], [560, 96], [640, 128], [690, 184]], false), (t) => 14 * Math.sin(t * Math.PI), solid('#ff8a8f', 0.55), { clip: red });
  c.stroke(smooth([[610, 202], [622, 156], [590, 128]], false), (t) => 7 * Math.sin(t * Math.PI), solid('#6d0716', 0.8), { clip: red });
  const fur: Pt[] = [];
  for (let i = 0; i <= 8; i++) fur.push([380 + i * 30, 200 - 30 * Math.sin((i / 8) * Math.PI) + i * 1.5]);
  c.stroke(smooth(fur, false), 50, INK);
  c.stroke(smooth(fur, false), 38, '#fffaf0');
  for (const [x, y] of fur.slice(1, 8)) c.fill(ellipse(x, y + 9, 15, 9), solid('#d9d3c8', 0.6), { blur: 4 });
  c.shape(ellipse(724, 240, 30, 30), radial(714, 230, 44, 44, [[0, '#ffffff'], [1, '#d5cec2']]), 7);
}

// Folded politely on the tablecloth, and dyed to the wrist with cranberry sauce.
export function drawPaws(c: Canvas): void {
  const right: Pt[] = [[668, 640], [708, 676], [730, 752], [740, 786], [714, 812], [672, 816],
    [632, 812], [606, 786], [616, 752], [642, 670]];
  for (const points of [right, mirror(right)]) {
    const x = points === right ? 672 : 328;
    c.fill(ellipse(x, 800, 82, 30), solid('#3a1a08', 0.35), { blur: 12 });
    const arm = smooth(points);
    const paw = c.shape(arm, linear(0, 640, 0, 810, [[0, TAN], [0.45, '#f1c99a'], [1, CREAM]]), 7);
    const stain = smooth([[x - 80, 744], [x - 46, 758], [x - 30, 736], [x - 6, 752], [x + 14, 728], [x + 34, 756], [x + 58, 742], [x + 80, 760],
      [x + 80, 830], [x - 80, 830]]);
    c.fill(stain, linear(0, 730, 0, 815, [[0, '#d5193a'], [1, '#8e0a22']]), { clip: paw });
    c.fill(ellipse(x - 22, 776, 22, 8, -0.3), solid('#ff8a99', 0.75), { clip: paw, blur: 4 });
    for (const dx of [-24, 6, 34]) {
      c.stroke(smooth([[x + dx - 4, 814], [x + dx - 8, 796], [x + dx - 3, 782]], false), (t) => 7 - 4 * t, INK);
    }
    c.stroke(arm, 7, INK, { closed: true });
  }
}
