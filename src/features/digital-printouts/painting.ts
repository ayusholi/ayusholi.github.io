// The painted scroll in the hero: one landscape with every collection's drawing in it. The paper is the
// same in both rooms, so its inks are fixed here. Built from the brushes and sprites in marks.ts.
import type { Mark } from "@/lib/content/content-types";
import { branch, cherry, dragon, INK, koi, place, type Pt } from "./marks";

export const PAINTING = { w: 1720, h: 600 } as const;

const PAPER = "#ECEDE1", INDIGO = "#14213A", RED = "#BE2A2C", GOLD = "#C79A3B", PALE = "#E9CC82", PINK = "#E8B4B6", MOSS = "#1D463F", STONE = "#93A7AE", MIST = "#DDBE74", WOOD = "#4A2B28";

const ink = (mark: string, cut: string, accent: string, inner: string) => `<g style="--mark:${mark};--cut:${cut};--accent:${accent};--wood:${WOOD}">${inner}</g>`;
/** A drawing from the page's sprite, in this scene's inks. */
const stamp = (m: Mark, x: number, y: number, scale: number, mark: string, cut: string, accent: string, turn = 0) =>
  ink(mark, cut, accent, place(x, y, `<use href="#mark-${m}" x="-105" y="-105" width="210" height="210"/>`, scale, turn));
const cord = (x: number, from: number, to: number) => `<path d="M${x} ${from}V${to}" stroke="${INDIGO}" stroke-width="2"/>`;
const mist = (x: number, y: number, bands: Pt[]) => bands.map(([dx, w], i) => `<rect x="${x + dx}" y="${y + i * 24}" width="${w}" height="26" rx="13"/>`).join("");

// seigaiha: the sea as rows of overlapping scales, each row covering the one before
const R = 24;
const SEA = `<pattern id="sea" width="${2 * R}" height="${R}" patternUnits="userSpaceOnUse"><g fill="${INDIGO}" stroke="#4C6187" stroke-width="1.3">${
  ([[0, 0], [2 * R, 0], [R, R / 2], [0, R], [2 * R, R], [R, R * 1.5], [0, 2 * R], [2 * R, 2 * R]] as const).map(([x, y]) => [1, 0.72, 0.44].map((k) => `<circle cx="${x}" cy="${y}" r="${R * k}"/>`).join("")).join("")}</g></pattern>`;

/** Paper, gold mist and the mountain: behind everything. */
export const GROUND = `<defs>${SEA}</defs><path d="M0 0H${PAINTING.w}V${PAINTING.h}H0Z" fill="${PAPER}"/>`
  + `<g fill="${MIST}">${mist(-30, 58, [[0, 300], [60, 380]])}${mist(1010, 78, [[60, 260], [0, 250]])}${mist(1420, 262, [[40, 420], [0, 460]])}${mist(560, 430, [[40, 320], [0, 300]])}</g>`
  + `<path d="M1090 540L1186 430L1206 446L1290 318L1366 424L1396 398L1510 540Z" fill="${STONE}"/><path d="M1290 318L1332 376L1312 369L1298 390L1280 367L1255 371Z" fill="#fff"/>`;
/** The hill and the sea: in front of the mountain, behind what stands on them. */
export const SHORE = `<path d="M0 520C160 492 330 502 520 502H1118C1146 502 1158 522 1180 600H0Z" fill="${MOSS}"/><path d="M1130 512C1240 492 1330 516 1440 502S1630 494 1720 506V600H1180C1168 556 1156 524 1130 512Z" fill="url(#sea)"/>`;

const blossoms = ([[28, 70, 32, 0], [92, 104, 44, 20], [158, 60, 36, 50], [196, 152, 34, 10], [238, 100, 42, -20], [104, 192, 30, 30], [322, 84, 26, 8]] as const)
  .map(([x, y, r, q]) => place(x, y, cherry(r, INK), 1, q)).join("");

/** Each collection's part of the scene, back to front, and where its name goes. `pale`: written in white, on something dark. */
export const SCENE: { mark: Mark; art: string; x: number; y: number; pale?: boolean }[] = [
  { mark: "sun", x: 792, y: 346, pale: true, art: `<circle cx="792" cy="226" r="160" fill="${RED}"/>` },
  { mark: "dragon", x: 1262, y: 474, art: ink(INDIGO, PAPER, GOLD, dragon((t) => [590 + t * 905, 196 + (84 - 26 * t) * Math.sin(t * 9.2 + 0.5) - t * 40], 27, 380, -1)) },
  { mark: "blossom", x: 126, y: 258, art: ink(PINK, PAPER, RED, branch([[-20, 70], [70, 88], [150, 70], [235, 96], [330, 84]], 11) + branch([[110, 84], [150, 130], [196, 150]], 6) + branch([[40, 84], [60, 140], [104, 190]], 6) + blossoms) },
  { mark: "lantern", x: 284, y: 450, art: cord(312, 88, 222) + stamp("lantern", 312, 314, 0.98, RED, PAPER, INDIGO) + cord(232, 110, 322) + stamp("lantern", 232, 374, 0.56, GOLD, PAPER, INDIGO) },
  { mark: "temple", x: 492, y: 548, pale: true, art: stamp("temple", 492, 356, 1.5, INDIGO, RED, PALE) },
  { mark: "chrysanthemum", x: 736, y: 548, pale: true, art: stamp("chrysanthemum", 728, 470, 0.58, PALE, INDIGO, RED) + stamp("chrysanthemum", 798, 492, 0.36, PINK, INDIGO, RED, 14) + stamp("chrysanthemum", 666, 498, 0.29, PAPER, INDIGO, RED, 12) },
  { mark: "weave", x: 1002, y: 560, pale: true, art: `<g transform="translate(864 504)"><path d="M16 0H256L274 27H0Z" fill="url(#band)"/></g>` },
  { mark: "teapot", x: 938, y: 382, art: stamp("teapot", 938, 455, 0.64, MOSS, PAPER, GOLD) },
  { mark: "bowl", x: 1062, y: 424, art: stamp("bowl", 1062, 469, 0.56, INDIGO, PAPER, GOLD) },
  { mark: "koi", x: 1470, y: 560, pale: true, art: ink(PAPER, INDIGO, RED, place(1262, 545, koi("scroll-koi-a"), 0.56, -84)) + ink(PINK, INDIGO, RED, place(1356, 552, koi("scroll-koi-b"), 0.4, -100)) },
  { mark: "fan", x: 1424, y: 412, art: stamp("fan", 1424, 456, 0.52, PINK, RED, INDIGO, -8) },
  { mark: "kimono", x: 1580, y: 462, art: stamp("kimono", 1580, 344, 0.98, INDIGO, PAPER, RED) },
];
