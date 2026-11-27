const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Create assets directory if not exists
const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

function createPng(size, filename) {
  // Simple uncompressed or deflate PNG generator
  // Canvas-style rendering into RGBA buffer
  const width = size;
  const height = size;
  const rawBuffer = Buffer.alloc((width * 4 + 1) * height);

  const cx = width / 2;
  const cy = height / 2;
  const radius = width * 0.45;

  let offset = 0;
  for (let y = 0; y < height; y++) {
    rawBuffer[offset++] = 0; // Filter type: None
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      let r = 18, g = 14, b = 28, a = 255; // Background dark

      if (dist <= radius) {
        // Outer gold circle ring
        if (dist > radius - 12) {
          r = 255; g = 210; b = 63; // Gold
        } else if (dist > radius - 16) {
          r = 180; g = 130; b = 20; // Dark gold border
        } else {
          // Dojo dark crimson gradient
          r = 35 + Math.floor((y / height) * 20);
          g = 18;
          b = 30;
        }

        // Katana / Crossed Blade or Torii shape
        // Torii Top Bar
        if (y > cy - size * 0.22 && y < cy - size * 0.16 && Math.abs(x - cx) < size * 0.32) {
          r = 214; g = 47; b = 47; // Crimson
        }
        // Torii Second Bar
        if (y > cy - size * 0.12 && y < cy - size * 0.08 && Math.abs(x - cx) < size * 0.26) {
          r = 214; g = 47; b = 47;
        }
        // Torii Pillars
        if (y >= cy - size * 0.22 && y <= cy + size * 0.25 && (Math.abs(x - (cx - size * 0.15)) < size * 0.03 || Math.abs(x - (cx + size * 0.15)) < size * 0.03)) {
          r = 214; g = 47; b = 47;
        }
        // Sun behind Torii
        const sunDist = Math.sqrt((x - cx) ** 2 + (y - (cy + size * 0.02)) ** 2);
        if (sunDist < size * 0.14) {
          r = 255; g = 210; b = 63;
        }
      }

      rawBuffer[offset++] = r;
      rawBuffer[offset++] = g;
      rawBuffer[offset++] = b;
      rawBuffer[offset++] = a;
    }
  }

  // Compress IDAT
  const compressed = zlib.deflateSync(rawBuffer);

  // PNG Signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR Chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 6; // color type: RGBA
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  // IDAT Chunk
  const idatChunk = makeChunk('IDAT', compressed);

  // IEND Chunk
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  const png = Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
  fs.writeFileSync(path.join(assetsDir, filename), png);
  console.log(`Generated ${filename} (${width}x${height})`);
}

function makeChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4);
  data.copy(chunk, 8);
  const crc = crc32(chunk.slice(4, 8 + len));
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

// CRC32 table
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) c = 0xedb88320 ^ (c >>> 1);
    else c = c >>> 1;
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

createPng(192, 'icon-192.png');
createPng(512, 'icon-512.png');
