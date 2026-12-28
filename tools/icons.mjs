// Custom geometric 50/50 ledger-split badge artwork for MX PTU Profit Sharing.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const cx = n / 2;
  const cy = n / 2;
  const outerR = n * 0.34;
  const innerR = n * 0.25;
  const gap = n * 0.022;
  const barH = n * 0.055;
  const barW = n * 0.14;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const dx = px - cx;
      const dy = py - cy;
      const dist = Math.hypot(dx, dy);

      // Base warm pine-slate background (#1f5949)
      let color = 0x1f5949;

      // Clean ivory ring + 50/50 vertical split ledger motif (#f5f3ec & #e6b85c accent dot)
      const inRing = dist <= outerR && dist >= innerR && Math.abs(dx) > gap;
      const inLeftBar = dx < -gap * 2.2 && dx > -gap * 2.2 - barW && Math.abs(dy) < barH;
      const inRightBar = dx > gap * 2.2 && dx < gap * 2.2 + barW && Math.abs(dy) < barH;
      const inCenterLine = Math.abs(dx) < gap * 0.7 && Math.abs(dy) < outerR * 0.85;

      if (inRing || inLeftBar || inRightBar) {
        color = 0xf5f3ec;
      } else if (inCenterLine) {
        color = 0xd9a74a;
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
