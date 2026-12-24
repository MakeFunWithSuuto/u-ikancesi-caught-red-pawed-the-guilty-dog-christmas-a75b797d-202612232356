// The dining room behind the dog: wall, snowy window, knocked tree and fairy lights. Kept soft so the dog stands out.
import { Path, Canvas, smooth, poly, ellipse, solid, linear, radial, type Pt } from './raster.ts';

const INK = '#35180f';
const BULBS = ['#ff5a4f', '#ffd24a', '#66d8ff', '#7dee7a', '#ff8ad1'];

function rect(x: number, y: number, w: number, h: number): Path {
  return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
}

function bulb(c: Canvas, x: number, y: number, r: number, color: string): void {
  c.fill(ellipse(x, y, r * 3.2, r * 3.2), radial(x, y, r * 3.2, r * 3.2, [[0, color, 0.6], [1, color, 0]]));
  c.shape(ellipse(x, y, r, r * 1.25), radial(x - r * 0.3, y - r * 0.4, r * 1.6, r * 1.6, [[0, '#ffffff'], [0.4, color], [1, color]]), 3);
}

export function drawRoom(c: Canvas): void {
  c.fill(rect(0, 0, 1024, 1024), linear(0, 0, 0, 720, [[0, '#163f42'], [1, '#2a685a']]));
  for (let x = 20; x < 1024; x += 74) c.fill(rect(x, 0, 26, 600), solid('#ffffff', 0.035));
  // warm lamp light pooled behind the culprit
  c.fill(rect(0, 0, 1024, 720), radial(500, 390, 520, 470, [[0, '#ffd27a', 0.55], [0.55, '#ffb04a', 0.18], [1, '#ff9a3a', 0]]));

  c.fill(rect(0, 586, 1024, 140), linear(0, 586, 0, 726, [[0, '#8a5130'], [1, '#5a2f1a']]));
  for (let x = 14; x < 1024; x += 128) c.shape(rect(x, 614, 100, 92), linear(0, 614, 0, 706, [[0, '#6c3a21'], [1, '#54291a']]), 4, '#3d1d10');
  c.shape(rect(-10, 578, 1044, 18), linear(0, 578, 0, 596, [[0, '#c48452'], [1, '#8a5130']]), 4, '#3d1d10');
}

export function drawWindow(c: Canvas): void {
  c.fill(rect(30, 262, 196, 270), solid('#08201c', 0.5), { blur: 16 });
  const night = rect(34, 250, 176, 262);
  c.shape(night, linear(0, 250, 0, 512, [[0, '#0e1f4a'], [1, '#33589a']]), 0);
  const clip = c.mask(night);
  c.fill(ellipse(82, 300, 23, 23), '#fff3c4', { clip });
  c.fill(ellipse(93, 293, 21, 21), '#152a57', { clip });
  c.fill(smooth([[20, 500], [70, 462], [130, 480], [180, 454], [240, 488], [240, 520], [20, 520]]), '#e8f1ff', { clip });
  c.fill(poly([[152, 486], [172, 428], [192, 486]]), '#12342f', { clip });
  for (let i = 0; i < 60; i++) {
    const x = 40 + ((i * 73) % 164), y = 258 + ((i * 131) % 236), r = 1.5 + (i % 3);
    c.fill(ellipse(x, y, r, r), solid('#ffffff', 0.85), { clip });
  }
  c.stroke(night, 17, INK, { closed: true });
  c.stroke(night, 10, '#f3e9d8', { closed: true });
  c.stroke(poly([[122, 250], [122, 512]]), 9, '#f3e9d8');
  c.stroke(poly([[34, 378], [210, 378]]), 9, '#f3e9d8');
}

export function drawTree(c: Canvas): void {
  // knocked askew: everything is rotated about the trunk
  const tilt = -0.17, cx = 910, cy = 720;
  const turn = (points: Pt[]): Pt[] => points.map(([x, y]) => [
    cx + (x - cx) * Math.cos(tilt) - (y - cy) * Math.sin(tilt),
    cy + (x - cx) * Math.sin(tilt) + (y - cy) * Math.cos(tilt),
  ]);
  // stops below the accusing hand, which needs plain wall behind it
  const tiers: [number, number, number][] = [[596, 752, 176], [500, 660, 140], [416, 556, 100]];
  for (const [top, bottom, half] of tiers) {
    const points: Pt[] = [[cx, top], [cx, top], [cx + half * 0.55, bottom - 46], [cx + half, bottom], [cx + half, bottom]];
    for (let i = 1; i < 6; i++) {
      const x = cx + half - (half * 2 * i) / 6;
      points.push([x + half / 6, bottom - 26], [x, bottom], [x, bottom]);
    }
    points.push([cx - half * 0.55, bottom - 46]);
    c.shape(smooth(turn(points)), linear(cx - half, top, cx + half, bottom, [[0, '#3f9a55'], [1, '#14502f']]), 6);
  }
  const baubles: Pt[] = [[890, 520], [964, 580], [856, 610], [934, 672], [842, 700], [938, 486], [996, 700]];
  baubles.forEach(([x, y], i) => {
    const [[px, py]] = turn([[x, y]]);
    bulb(c, px, py, 11, BULBS[i % BULBS.length]);
  });
  // the star has slipped and hangs off the tip
  const [[sx, sy]] = turn([[944, 430]]);
  const star: Pt[] = [];
  for (let i = 0; i < 10; i++) {
    const a = 0.7 + (i * Math.PI) / 5, r = i % 2 ? 17 : 40;
    star.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r]);
  }
  c.shape(poly(star), radial(sx - 8, sy - 8, 50, 50, [[0, '#fff6b0'], [1, '#f0a81e']]), 6);
}

export function drawLights(c: Canvas): void {
  const wire: Pt[] = [[-10, 20], [130, 62], [290, 24], [440, 54], [600, 30], [760, 70], [900, 26], [1034, 58]];
  c.stroke(smooth(wire, false), 4, '#0c2420');
  for (let i = 0; i < 15; i++) {
    const t = i / 15, k = Math.min(wire.length - 2, Math.floor(t * (wire.length - 1)));
    const u = t * (wire.length - 1) - k;
    const x = wire[k][0] + (wire[k + 1][0] - wire[k][0]) * u + 34;
    const y = wire[k][1] + (wire[k + 1][1] - wire[k][1]) * u + 14;
    bulb(c, x, y, 9, BULBS[i % BULBS.length]);
  }
}
