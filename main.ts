import * as fs from "node:fs";
import * as zlib from "node:zlib";
const W = 1024, H = 1024;
const PAPER = [247, 243, 232], INK = [20, 33, 61], RED = [192, 57, 43];
const BLUE = [42, 111, 151], GOLD = [217, 164, 65], GREEN = [46, 125, 71];
const img = Buffer.alloc(W * H * 3);
function px(x: number, y: number, c: number[]) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  img[i] = c[0]; img[i + 1] = c[1]; img[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: number[]) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c);
}
function circ(cx: number, cy: number, r: number, c: number[]) {
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++)
    if (i * i + j * j <= r * r) px(cx + i, cy + j, c);
}
for (let i = 0; i < W * H; i++) { img[i*3]=PAPER[0]; img[i*3+1]=PAPER[1]; img[i*3+2]=PAPER[2]; }
const CT = new Int32Array(256);
for (let n = 0; n < 256; n++) { let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CT[n] = c; }
function crc32(b: Buffer): number { let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CT[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0; }
function chunk(t: string, d: Buffer): Buffer {
  const h = Buffer.alloc(8); h.write(t, 4, "ascii"); h.writeUInt32BE(d.length, 0);
  const cr = Buffer.alloc(4); cr.writeUInt32BE(crc32(Buffer.concat([h.subarray(4), d])), 0);
  return Buffer.concat([h, d, cr]);
}
function png(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) { raw[y * (1 + W * 3)] = 0;
    img.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4);
  ih[8] = 8; ih[9] = 2; ih[10] = 0; ih[11] = 0; ih[12] = 0;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk("IHDR", ih),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}
const F: Record<string, number[]> = {
A: [14,17,17,31,17,17,17], B: [30,17,17,30,17,17,30],
C: [14,17,16,16,16,17,14], D: [30,17,17,17,17,17,30],
E: [31,16,16,30,16,16,31], F: [31,16,16,30,16,16,16],
G: [14,17,16,23,17,17,15], H: [17,17,17,31,17,17,17],
I: [14,4,4,4,4,4,14], J: [7,2,2,2,2,18,12],
K: [17,18,20,24,20,18,17], L: [16,16,16,16,16,16,31],
M: [17,27,21,21,17,17,17], N: [17,25,21,19,17,17,17],
O: [14,17,17,17,17,17,14], P: [30,17,17,30,16,16,16],
};
Object.assign(F, {
Q: [14,17,17,17,21,18,13], R: [30,17,17,30,20,18,17],
S: [15,16,16,14,1,1,30], T: [31,4,4,4,4,4,4],
U: [17,17,17,17,17,17,14], V: [17,17,17,17,17,10,4],
W: [17,17,17,21,21,27,17], X: [17,17,10,4,10,17,17],
Y: [17,17,10,4,4,4,4], Z: [31,1,2,4,8,16,31],
"0": [14,17,19,21,25,17,14], "1": [4,12,4,4,4,4,14],
"2": [14,17,1,2,4,8,31], "3": [31,2,4,2,1,17,14],
"4": [2,6,10,18,31,2,2], "5": [31,16,30,1,1,17,14],
});
Object.assign(F, {
"6": [14,16,16,30,17,17,14], "7": [31,1,2,4,8,8,8],
"8": [14,17,17,14,17,17,14], "9": [14,17,17,15,1,1,14],
" ": [0,0,0,0,0,0,0], ".": [0,0,0,0,0,12,12],
",": [0,0,0,0,12,4,8], ":": [0,12,12,0,12,12,0],
"-": [0,0,0,14,0,0,0], "/": [1,1,2,4,8,16,16],
"$": [4,15,20,14,5,30,4], "%": [25,25,2,4,8,19,19],
"(": [2,4,8,8,8,4,2], ")": [8,4,2,2,2,4,8],
"!": [4,4,4,4,4,0,4], "?": [14,17,1,2,4,0,4],
"'": [4,4,8,0,0,0,0], "+": [0,4,4,31,4,4,0],
});
function text(s: string, x: number, y: number, sc: number, c: number[]) {
  let cx = x;
  for (const ch of s) { const g = F[ch.toUpperCase()] || F[" "];
    for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++)
      if (g[r] & (1 << (4 - b))) rect(cx + b * sc, y + r * sc, sc, sc, c);
    cx += 6 * sc; }
  return cx;
}
function tw(s: string, sc: number) { return s.length * 6 * sc; }
function wrap(s: string, sc: number, maxW: number): string[] {
  const words = s.split(" "), lines: string[] = []; let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (tw(t, sc) > maxW && cur) { lines.push(cur); cur = w; }
    else cur = t;
  }
  if (cur) lines.push(cur); return lines;
}
function center(s: string, y: number, sc: number, c: number[]) {
  text(s, Math.round((W - tw(s, sc)) / 2), y, sc, c);
}
rect(0, 0, W, 118, INK);
center("SATURDAY 5 DECEMBER 2026", 26, 4, [255, 255, 255]);
rect(0, 118, W, 6, RED);
center("THE WORLD IN ONE IMAGE", 140, 2, RED);
rect(24, 172, W - 48, 2, INK);
function iconCourt(bx: number, by: number) {
  rect(bx + 8, by + 8, 104, 6, INK);
  rect(bx + 14, by + 96, 92, 6, INK);
  for (let i = 0; i < 4; i++) rect(bx + 18 + i * 24, by + 22, 8, 70, INK);
  rect(bx + 8, by + 14, 104, 6, INK);
  rect(bx + 52, by + 2, 6, 8, RED);
}
function iconCoin(bx: number, by: number) {
  circ(bx + 60, by + 58, 48, GOLD);
  circ(bx + 60, by + 58, 40, [240, 200, 90]);
  text("B", bx + 42, by + 34, 7, [120, 70, 0]);
}
function iconCedar(bx: number, by: number) {
  rect(bx + 56, by + 84, 8, 24, [120, 80, 40]);
  circ(bx + 60, by + 46, 34, GREEN);
  circ(bx + 38, by + 62, 22, GREEN);
  circ(bx + 82, by + 62, 22, GREEN);
}
function iconAtom(bx: number, by: number) {
  circ(bx + 60, by + 58, 12, RED);
  for (let k = 0; k < 3; k++) {
    for (let a = 0; a < 360; a += 4) {
      const r = a * Math.PI / 180;
      const x = Math.round(60 + 44 * Math.cos(r));
      const y = Math.round(58 + 18 * Math.sin(r + k * 2.1));
      px(bx + x, by + y, BLUE); px(bx + x, by + y + 1, BLUE);
    }
  }
}
function iconFlags(bx: number, by: number) {
  rect(bx + 10, by + 30, 46, 60, RED);
  rect(bx + 64, by + 30, 46, 60, [220, 220, 220]);
  rect(bx + 28, by + 48, 10, 10, GOLD);
  rect(bx + 31, by + 44, 4, 18, GOLD);
  rect(bx + 24, by + 51, 18, 4, GOLD);
}
function iconChess(bx: number, by: number) {
  rect(bx + 14, by + 12, 92, 92, [255, 255, 255]);
  rect(bx + 14, by + 12, 92, 4, INK);
  rect(bx + 14, by + 100, 92, 4, INK);
  rect(bx + 14, by + 12, 4, 92, INK);
  rect(bx + 102, by + 12, 4, 92, INK);
  for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 4; c2++)
    if ((r + c2) % 2 === 0)
      rect(bx + 18 + c2 * 21, by + 16 + r * 21, 21, 21, INK);
  circ(bx + 39, by + 37, 10, RED);
  circ(bx + 81, by + 79, 10, BLUE);
}
type S = { h: string; s: string; ic: (x: number, y: number) => void };
const STORIES: S[] = [
  { h: "FORT HOOD FIRING SQUAD SET FOR TODAY",
    s: "US Supreme Court clears the way. First US military execution since 1961, at 1 p.m. CT in Texas.",
    ic: iconCourt },
  { h: "BITCOIN FALLS BELOW $50,000",
    s: "First time since August 2024. Quantum-security fears shake crypto after an NSA warning.",
    ic: iconCoin },
  { h: "GRENADE WOUNDS SOLDIERS IN LEBANON",
    s: "Three troops hurt amid Hezbollah protests as tensions rise in Beirut.",
    ic: iconCedar },
];
STORIES.push(
  { h: "BLAST KILLS FIVE AT RUSSIAN NUCLEAR SITE",
    s: "Fire at the Sarov research centre. Officials report no radiation leak.",
    ic: iconAtom },
  { h: "KIM JONG UN ENDS CHINA STATE VISIT",
    s: "North Korean leader wraps up talks with Xi Jinping in Beijing.",
    ic: iconFlags },
  { h: "CHESS: GUKESH HOLDS SINDAROV TO DRAW",
    s: "Game 9 of the world title match ends level. Sindarov keeps the lead.",
    ic: iconChess },
);
const ROW_Y = 186, ROW_H = 132;
STORIES.forEach((st, i) => {
  const y = ROW_Y + i * ROW_H;
  rect(24, y + 8, 124, 116, [255, 255, 255]);
  rect(24, y + 8, 124, 3, RED);
  rect(24, y + 121, 124, 3, RED);
  st.ic(24, y + 8);
  text(st.h, 168, y + 22, 3, INK);
  const lines = wrap(st.s, 2, 830);
  lines.slice(0, 2).forEach((ln, k) =>
    text(ln, 168, y + 62 + k * 22, 2, [60, 60, 60]));
  if (i < 5) rect(24, y + ROW_H - 2, W - 48, 2, [200, 192, 175]);
});
center("SOURCES: AP - REUTERS - BBC - AL JAZEERA", 990, 1, [90, 90, 90]);
const out = process.env.MAKEFUN_OUTPUT_DIR;
if (!out) throw new Error("MAKEFUN_OUTPUT_DIR not set");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + "/entry.png", png());
