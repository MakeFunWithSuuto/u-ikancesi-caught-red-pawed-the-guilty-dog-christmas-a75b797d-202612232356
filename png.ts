// Writes a Canvas as an 8-bit RGB PNG, choosing the cheapest filter for each row.
import { deflateSync, crc32 } from 'node:zlib';
import type { Canvas } from './raster.ts';

function chunk(type: string, body: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(type, 4, 'ascii');
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])) >>> 0, 0);
  return Buffer.concat([head, body, tail]);
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

export function encodePng(canvas: Canvas): Buffer {
  const { width, height, data } = canvas;
  const stride = width * 3;
  const raw = Buffer.alloc((stride + 1) * height);
  let prev = new Uint8Array(stride);
  for (let y = 0; y < height; y++) {
    const row = new Uint8Array(stride);
    for (let i = 0; i < stride; i++) row[i] = Math.max(0, Math.min(255, Math.round(data[y * stride + i])));
    let best: Uint8Array | null = null, bestType = 0, bestCost = Infinity;
    for (let type = 0; type < 5; type++) {
      const out = new Uint8Array(stride);
      let cost = 0;
      for (let i = 0; i < stride; i++) {
        const a = i >= 3 ? row[i - 3] : 0, b = prev[i], c = i >= 3 ? prev[i - 3] : 0;
        const guess = [0, a, b, (a + b) >> 1, paeth(a, b, c)][type];
        out[i] = (row[i] - guess) & 255;
        cost += out[i] < 128 ? out[i] : 256 - out[i];
      }
      if (cost < bestCost) { best = out; bestType = type; bestCost = cost; }
    }
    raw[y * (stride + 1)] = bestType;
    raw.set(best!, y * (stride + 1) + 1);
    prev = row;
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
