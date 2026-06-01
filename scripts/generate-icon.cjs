const zlib = require('zlib');
const fs = require('fs');

const W = 256, H = 256;
const raw = Buffer.alloc(H * (1 + W * 4));
for (let y = 0; y < H; y++) {
  const off = y * (1 + W * 4);
  raw[off] = 0;
  for (let x = 0; x < W; x++) {
    const p = off + 1 + x * 4;
    raw[p] = 0x25;
    raw[p+1] = 0x63;
    raw[p+2] = 0xeb;
    raw[p+3] = 0xff;
  }
}
const deflated = zlib.deflateSync(raw);
function crc(buf) {
  let c = 0xffffffff;
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let v = n;
    for (let k = 0; k < 8; k++) v = v & 1 ? 0xedb88320 ^ (v >>> 1) : v >>> 1;
    table[n] = v;
  }
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const t = Buffer.from(type, 'ascii');
  const raw = Buffer.concat([len, t, data]);
  const c = Buffer.alloc(4);
  c.writeUInt32BE(crc(Buffer.concat([t, data])));
  return Buffer.concat([raw, c]);
}
const sig = Buffer.from([137,80,78,71,13,10,26,10]);
const ihdr_data = Buffer.alloc(13);
ihdr_data.writeUInt32BE(W, 0);
ihdr_data.writeUInt32BE(H, 4);
ihdr_data[8] = 8;
ihdr_data[9] = 6;
ihdr_data[10] = 0;
ihdr_data[11] = 0;
ihdr_data[12] = 0;
const ihdr = chunk('IHDR', ihdr_data);
const idat = chunk('IDAT', deflated);
const iend = chunk('IEND', Buffer.alloc(0));
fs.writeFileSync('assets/icon.png', Buffer.concat([sig, ihdr, idat, iend]));
console.log('Icon created: ' + fs.statSync('assets/icon.png').size + ' bytes');
