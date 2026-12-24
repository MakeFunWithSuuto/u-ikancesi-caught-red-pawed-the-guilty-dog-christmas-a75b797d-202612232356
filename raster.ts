// A small anti-aliased vector rasterizer: paths, gradient paints, blurred masks and clipping.
// Node ships no drawing library, so the whole picture is painted with what is in this file.

export type Pt = [number, number];
export type Stop = [number, string, number?];
export type Paint = (x: number, y: number, out: Float64Array) => void;
export type Mask = { x: number; y: number; w: number; h: number; a: Float32Array };
export type FillOptions = { alpha?: number; clip?: Mask; blur?: number; multiply?: boolean };

const SUBROWS = 5;

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function solid(hex: string, alpha = 1): Paint {
  const [r, g, b] = rgb(hex);
  return (_x, _y, out) => {
    out[0] = r; out[1] = g; out[2] = b; out[3] = alpha;
  };
}

function ramp(stops: Stop[]): (t: number, out: Float64Array) => void {
  const table = stops.map(([t, hex, a]) => ({ t, c: rgb(hex), a: a ?? 1 }));
  return (t, out) => {
    let lo = table[0], hi = table[table.length - 1];
    for (let i = 1; i < table.length; i++) {
      if (t <= table[i].t) { lo = table[i - 1]; hi = table[i]; break; }
      lo = table[i];
    }
    const u = hi.t === lo.t ? 0 : Math.min(1, Math.max(0, (t - lo.t) / (hi.t - lo.t)));
    out[0] = lo.c[0] + (hi.c[0] - lo.c[0]) * u;
    out[1] = lo.c[1] + (hi.c[1] - lo.c[1]) * u;
    out[2] = lo.c[2] + (hi.c[2] - lo.c[2]) * u;
    out[3] = lo.a + (hi.a - lo.a) * u;
  };
}

export function linear(x0: number, y0: number, x1: number, y1: number, stops: Stop[]): Paint {
  const at = ramp(stops);
  const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
  return (x, y, out) => at(((x - x0) * dx + (y - y0) * dy) / len, out);
}

export function radial(cx: number, cy: number, rx: number, ry: number, stops: Stop[]): Paint {
  const at = ramp(stops);
  return (x, y, out) => at(Math.hypot((x - cx) / rx, (y - cy) / ry), out);
}

export class Path {
  parts: Pt[][] = [];
  private cur: Pt[] = [];

  moveTo(x: number, y: number): this {
    this.cur = [[x, y]];
    this.parts.push(this.cur);
    return this;
  }

  lineTo(x: number, y: number): this {
    this.cur.push([x, y]);
    return this;
  }

  cubicTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number): this {
    const [x0, y0] = this.cur[this.cur.length - 1];
    const rough = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x - x2, y - y2);
    const n = Math.max(4, Math.ceil(rough / 4));
    for (let i = 1; i <= n; i++) {
      const t = i / n, s = 1 - t;
      this.cur.push([
        s * s * s * x0 + 3 * s * s * t * x1 + 3 * s * t * t * x2 + t * t * t * x,
        s * s * s * y0 + 3 * s * s * t * y1 + 3 * s * t * t * y2 + t * t * t * y,
      ]);
    }
    return this;
  }

  quadTo(x1: number, y1: number, x: number, y: number): this {
    const [x0, y0] = this.cur[this.cur.length - 1];
    return this.cubicTo(x0 + (x1 - x0) * 2 / 3, y0 + (y1 - y0) * 2 / 3,
      x + (x1 - x) * 2 / 3, y + (y1 - y) * 2 / 3, x, y);
  }

  add(other: Path): this {
    this.parts.push(...other.parts);
    return this;
  }
}

export function poly(points: Pt[]): Path {
  const p = new Path().moveTo(...points[0]);
  for (const q of points.slice(1)) p.lineTo(...q);
  return p;
}

// Smooth curve through the given points (Catmull-Rom). Repeat a point to get a sharp corner there.
export function smooth(points: Pt[], closed = true): Path {
  const n = points.length;
  const at = (i: number): Pt => closed ? points[(i + n) % n] : points[Math.min(n - 1, Math.max(0, i))];
  const p = new Path().moveTo(...points[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    if (b[0] === c[0] && b[1] === c[1]) continue;
    p.cubicTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6,
      c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  return p;
}

export function ellipse(cx: number, cy: number, rx: number, ry: number, angle = 0): Path {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
  const points: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = Math.cos(t) * rx, y = Math.sin(t) * ry;
    points.push([cx + x * cos - y * sin, cy + x * sin + y * cos]);
  }
  return poly(points);
}

function signedArea(points: Pt[]): number {
  let s = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 1) % points.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s;
}

// The outline of a thick polyline, as a union of quads and round joints that all wind the same way.
export function thick(path: Path, width: number | ((t: number) => number), closed = false): Path {
  const out = new Path();
  const widthAt = typeof width === 'number' ? () => width : width;
  const push = (points: Pt[]) => {
    if (signedArea(points) < 0) points.reverse();
    out.parts.push(points);
  };
  for (const part of path.parts) {
    const pts = closed ? [...part, part[0]] : part;
    const total = pts.reduce((s, q, i) => i ? s + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0, 0) || 1;
    let run = 0, lastJoint = -10;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const ra = widthAt(run / total) / 2;
      const end = i === 0 || i === pts.length - 1;
      if (end || run - lastJoint > ra * 0.25) {
        const m = Math.max(8, Math.ceil(ra * 2.5));
        push(Array.from({ length: m }, (_, k): Pt =>
          [a[0] + Math.cos((k / m) * Math.PI * 2) * ra, a[1] + Math.sin((k / m) * Math.PI * 2) * ra]));
        lastJoint = run;
      }
      if (i === pts.length - 1) break;
      const b = pts[i + 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d > 0) {
        const rb = widthAt((run + d) / total) / 2;
        const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
        push([[a[0] + nx * ra, a[1] + ny * ra], [b[0] + nx * rb, b[1] + ny * rb],
          [b[0] - nx * rb, b[1] - ny * rb], [a[0] - nx * ra, a[1] - ny * ra]]);
      }
      run += d;
    }
  }
  return out;
}

function boxBlur(src: Float32Array, w: number, h: number, r: number): void {
  const line = new Float32Array(Math.max(w, h));
  const pass = (start: number, stride: number, n: number) => {
    for (let i = 0; i < n; i++) line[i] = src[start + i * stride];
    let sum = 0;
    for (let i = 0; i <= r && i < n; i++) sum += line[i];
    for (let i = 0; i < n; i++) {
      src[start + i * stride] = sum / (2 * r + 1);
      if (i + r + 1 < n) sum += line[i + r + 1];
      if (i - r >= 0) sum -= line[i - r];
    }
  };
  for (let y = 0; y < h; y++) pass(y * w, 1, w);
  for (let x = 0; x < w; x++) pass(x, w, h);
}

export class Canvas {
  readonly width: number;
  readonly height: number;
  readonly data: Float32Array;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.data = new Float32Array(width * height * 3);
  }

  mask(path: Path, blur = 0): Mask {
    const pad = blur > 0 ? Math.ceil(blur) * 3 : 0;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const part of path.parts) for (const [x, y] of part) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    const x0 = Math.max(0, Math.floor(minX) - pad), y0 = Math.max(0, Math.floor(minY) - pad);
    const x1 = Math.min(this.width, Math.ceil(maxX) + pad), y1 = Math.min(this.height, Math.ceil(maxY) + pad);
    const w = Math.max(0, x1 - x0), h = Math.max(0, y1 - y0);
    const a = new Float32Array(w * h);
    if (!w || !h) return { x: x0, y: y0, w, h, a };

    type Edge = { top: number; bottom: number; x: number; slope: number; dir: number };
    const rows: Edge[][] = Array.from({ length: h }, () => []);
    for (const part of path.parts) {
      for (let i = 0; i < part.length; i++) {
        const p = part[i], q = part[(i + 1) % part.length];
        if (p[1] === q[1]) continue;
        const [s, e, dir] = p[1] < q[1] ? [p, q, 1] : [q, p, -1];
        const edge = { top: s[1], bottom: e[1], x: s[0], slope: (e[0] - s[0]) / (e[1] - s[1]), dir };
        const from = Math.max(0, Math.floor(s[1]) - y0), to = Math.min(h - 1, Math.floor(e[1]) - y0);
        for (let r = from; r <= to; r++) rows[r].push(edge);
      }
    }
    const share = 1 / SUBROWS;
    for (let r = 0; r < h; r++) {
      if (!rows[r].length) continue;
      const base = r * w;
      for (let s = 0; s < SUBROWS; s++) {
        const y = y0 + r + (s + 0.5) * share;
        const hits: [number, number][] = [];
        for (const e of rows[r]) if (y >= e.top && y < e.bottom) hits.push([e.x + (y - e.top) * e.slope, e.dir]);
        hits.sort((m, n) => m[0] - n[0]);
        let wind = 0, start = 0;
        for (const [hx, dir] of hits) {
          if (wind === 0) start = hx;
          wind += dir;
          if (wind !== 0) continue;
          const l = Math.max(0, start - x0), rr = Math.min(w, hx - x0);
          if (rr <= l) continue;
          const il = Math.floor(l), ir = Math.floor(rr);
          if (il === ir) { a[base + il] += (rr - l) * share; continue; }
          a[base + il] += (il + 1 - l) * share;
          for (let i = il + 1; i < ir; i++) a[base + i] += share;
          if (ir < w) a[base + ir] += (rr - ir) * share;
        }
      }
    }
    if (blur > 0) {
      const r = Math.max(1, Math.round(blur / 1.7));
      for (let i = 0; i < 3; i++) boxBlur(a, w, h, r);
    }
    return { x: x0, y: y0, w, h, a };
  }

  paint(mask: Mask, paint: Paint, { alpha = 1, clip, multiply = false }: FillOptions = {}): void {
    const c = new Float64Array(4);
    const d = this.data;
    for (let j = 0; j < mask.h; j++) {
      const y = mask.y + j;
      for (let i = 0; i < mask.w; i++) {
        let cover = mask.a[j * mask.w + i];
        if (cover <= 0.002) continue;
        const x = mask.x + i;
        if (clip) {
          const cx = x - clip.x, cy = y - clip.y;
          if (cx < 0 || cy < 0 || cx >= clip.w || cy >= clip.h) continue;
          cover *= Math.min(1, clip.a[cy * clip.w + cx]);
        }
        paint(x + 0.5, y + 0.5, c);
        const k = Math.min(1, cover) * c[3] * alpha;
        const o = (y * this.width + x) * 3;
        for (let n = 0; n < 3; n++) {
          const target = multiply ? (d[o + n] * c[n]) / 255 : c[n];
          d[o + n] += (target - d[o + n]) * k;
        }
      }
    }
  }

  fill(path: Path, paint: Paint | string, options: FillOptions = {}): void {
    this.paint(this.mask(path, options.blur ?? 0), typeof paint === 'string' ? solid(paint) : paint, options);
  }

  stroke(path: Path, width: number | ((t: number) => number), paint: Paint | string,
    options: FillOptions & { closed?: boolean } = {}): void {
    this.fill(thick(path, width, options.closed), paint, options);
  }

  // Filled shape with its ink line, the look every object in the picture shares.
  shape(path: Path, paint: Paint | string, line = 6, ink = '#35180f'): Mask {
    const mask = this.mask(path);
    this.paint(mask, typeof paint === 'string' ? solid(paint) : paint);
    if (line > 0) this.stroke(path, line, ink, { closed: true });
    return mask;
  }
}
