import { crc32, deflateSync } from 'node:zlib';

export const size = 1024;
const stride = size * 3 + 1;
const pixels = Buffer.alloc(stride * size);
const colors = new Map();
let clip = { left: 0, top: 0, right: size, bottom: size };

export function withClip(x, y, width, height, draw) {
  const previous = clip;
  clip = {
    left: Math.max(previous.left, x),
    top: Math.max(previous.top, y),
    right: Math.min(previous.right, x + width),
    bottom: Math.min(previous.bottom, y + height),
  };
  try {
    draw();
  } finally {
    clip = previous;
  }
}

function rgb(hex) {
  if (!colors.has(hex)) {
    colors.set(hex, [0, 2, 4].map(offset => parseInt(hex.slice(offset, offset + 2), 16)));
  }
  return colors.get(hex);
}

function pixel(x, y, color, alpha = 255) {
  if (x < clip.left || y < clip.top || x >= clip.right || y >= clip.bottom || !alpha) return;
  const offset = y * stride + 1 + x * 3;
  for (let channel = 0; channel < 3; channel++) {
    const previous = pixels[offset + channel];
    pixels[offset + channel] = Math.round(previous + (color[channel] - previous) * alpha / 255);
  }
}

export function rect(x, y, w, h, color) {
  const ink = rgb(color);
  for (let j = Math.ceil(y); j < y + h; j++) {
    for (let i = Math.ceil(x); i < x + w; i++) pixel(i, j, ink);
  }
}

export function oval(x, y, rx, ry, color) {
  for (let j = Math.ceil(y - ry); j < y + ry; j++) {
    const width = rx * Math.sqrt(1 - ((j - y) / ry) ** 2);
    rect(x - width, j, 2 * width, 1, color);
  }
}

export function polygon(points, color) {
  const heights = points.map(point => point[1]);
  for (let y = Math.ceil(Math.min(...heights)); y < Math.max(...heights); y++) {
    const crossings = [];
    points.forEach(([x1, y1], index) => {
      const [x2, y2] = points[(index + 1) % points.length];
      if ((y1 > y) !== (y2 > y)) crossings.push(x1 + (x2 - x1) * (y - y1) / (y2 - y1));
    });
    crossings.sort((a, b) => a - b);
    for (let i = 0; i < crossings.length; i += 2) rect(crossings[i], y, crossings[i + 1] - crossings[i], 1, color);
  }
}

export function line(x1, y1, x2, y2, width, color) {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const dx = (y2 - y1) * width / (2 * length);
  const dy = (x1 - x2) * width / (2 * length);
  polygon([[x1 + dx,y1 + dy],[x2 + dx,y2 + dy],[x2 - dx,y2 - dy],[x1 - dx,y1 - dy]], color);
}

export function typesetter(atlas) {
  for (const face of Object.values(atlas)) {
    for (const glyph of Object.values(face)) glyph[5] = Buffer.from(glyph[5], 'hex');
  }
  // Track each printed run across the entire page, including map pin numbers.
  const occupied = [];
  return function print(value, x, baseline, desired, limit, face = 'bold', color = '172d31') {
    const letters = [...value].map(ch => {
      if (!atlas[face][ch]) throw Error('Missing glyph: ' + ch);
      return atlas[face][ch];
    });
    const advance = letters.reduce((sum, glyph) => sum + glyph[0], 0);
    const scale = Math.min(desired / 64, (limit - 2) / advance);
    const bounds = letters.filter(glyph => glyph[3] && glyph[4]);
    const top = Math.min(...bounds.map(glyph => glyph[2]));
    const bottom = Math.max(...bounds.map(glyph => glyph[2] + glyph[4]));
    const box = [x - 2, Math.floor(baseline + top * scale),
      x + advance * scale + 2, Math.ceil(baseline + bottom * scale)];
    if (occupied.some(([l,t,r,b]) => l < box[2] && r > box[0] && t < box[3] && b > box[1])) {
      throw Error('Overlapping text zones: ' + value);
    }
    occupied.push(box);
    const ink = rgb(color);
    for (const [step, left, top, width, height, mask] of letters) {
      const originX = x + left * scale;
      const originY = baseline + top * scale;
      for (let j = Math.floor(originY); j < originY + height * scale; j++) {
        for (let i = Math.floor(originX); i < originX + width * scale; i++) {
          let opacity = 0;
          for (const sy of [.25, .75]) {
            for (const sx of [.25, .75]) {
              const gx = Math.floor((i + sx - originX) / scale);
              const gy = Math.floor((j + sy - originY) / scale);
              if (gx >= 0 && gx < width && gy >= 0 && gy < height) opacity += mask[gy * width + gx];
            }
          }
          pixel(i, j, ink, opacity / 4);
        }
      }
      x += step * scale;
    }
  };
}

function chunk(kind, data = Buffer.alloc(0)) {
  const body = Buffer.concat([Buffer.from(kind), data]);
  const header = Buffer.alloc(4);
  const checksum = Buffer.alloc(4);
  header.writeUInt32BE(data.length);
  checksum.writeUInt32BE(crc32(body));
  return Buffer.concat([header, body, checksum]);
}

export function png(width = size) {
  let raster = pixels;
  if (width !== size) {
    const previewStride = width * 3 + 1;
    raster = Buffer.alloc(previewStride * width);
    for (let y = 0; y < width; y++) {
      const top = Math.floor(y * size / width);
      const bottom = Math.floor((y + 1) * size / width);
      for (let x = 0; x < width; x++) {
        const left = Math.floor(x * size / width);
        const right = Math.floor((x + 1) * size / width);
        const area = (right - left) * (bottom - top);
        for (let channel = 0; channel < 3; channel++) {
          let sum = 0;
          for (let row = top; row < bottom; row++) {
            for (let column = left; column < right; column++) {
              sum += pixels[row * stride + 1 + column * 3 + channel];
            }
          }
          raster[y * previewStride + 1 + x * 3 + channel] = Math.round(sum / area);
        }
      }
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(width, 4);
  header[8] = 8;
  header[9] = 2;
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raster, { level: 9 })),
    chunk('IEND'),
  ]);
}
