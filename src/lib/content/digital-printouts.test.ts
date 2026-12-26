import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import data from "./data/digital-printouts.json";
import { small, validateDigitalPrintouts } from "./digital-printouts";

const PUBLIC = resolve(__dirname, "../../../public");
const MAX_BYTES = 900 * 1024;

/** Reads a JPEG's frame size, and whether it carries metadata (APP1: EXIF or XMP; APP13: IPTC), from its markers. */
function jpeg(buf: Buffer) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2, meta = false;
  while (i + 4 <= buf.length && buf[i] === 0xff) {
    while (buf[i + 1] === 0xff) i++; // fill bytes before a marker
    const m = buf[i + 1]!, len = buf.readUInt16BE(i + 2);
    if (m === 0xe1 || m === 0xed) meta = true;
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7), meta };
    if (m === 0xda) break;
    i += 2 + len;
  }
  return null;
}

const frames = data.rolls.flatMap((r) => r.frames.map((f, i) => ({ ...f, at: `${r.id} frame ${i + 1} (${f.src})` })));

test("the parser sees metadata, skips fill bytes, and reads the size", () => {
  const seg = (m: number, body: number[]) => [0xff, m, 0, body.length + 2, ...body];
  const sof = seg(0xc2, [8, 0, 20, 0, 30, 3]);
  expect(jpeg(Buffer.from([0xff, 0xd8, ...seg(0xe0, [1, 2]), 0xff, ...sof]))).toEqual({ width: 30, height: 20, meta: false });
  expect(jpeg(Buffer.from([0xff, 0xd8, ...seg(0xe1, [0x68, 0x74, 0x74, 0x70]), ...sof]))!.meta).toBe(true); // XMP, not "Exif"
  expect(jpeg(Buffer.from([0xff, 0xd8, ...seg(0xed, [1]), ...sof]))!.meta).toBe(true);
});

describe("digital-printouts.json", () => {
  test("validates", () => expect(() => validateDigitalPrintouts(data)).not.toThrow());

  test("rejects a frame without alt text", () => {
    const bad = structuredClone(data);
    if (!bad.rolls[0]) bad.rolls.push({ id: "x", title: "x", caption: "x", mark: "koi", cover: { frame: 1 }, frames: [{ src: "/images/x.jpg", alt: "a", width: 1, height: 1 }] });
    bad.rolls[0]!.frames[0]!.alt = "  ";
    expect(() => validateDigitalPrintouts(bad)).toThrow();
  });

  test("rejects duplicate roll ids and non-local sources", () => {
    const roll = { id: "a", title: "A", mark: "koi", cover: { frame: 1 }, frames: [{ src: "/images/a.jpg", alt: "a", width: 1, height: 1 }] };
    expect(() => validateDigitalPrintouts({ ...data, rolls: [roll, roll] })).toThrow(/duplicate roll id/);
    expect(() => validateDigitalPrintouts({ ...data, rolls: [{ ...roll, frames: [{ ...roll.frames[0], src: "https://x.com/a.jpg" }] }] })).toThrow();
  });

  test("rejects a cover that isn't on the roll", () => {
    const roll = { id: "a", title: "A", mark: "koi", cover: { frame: 2 }, frames: [{ src: "/images/a.jpg", alt: "a", width: 1, height: 1 }] };
    expect(() => validateDigitalPrintouts({ ...data, rolls: [roll] })).toThrow(/has cover frame 2 of 1/);
  });

  test.each(frames)("$at exists, matches its size, and is small enough", (f) => {
    const path = resolve(PUBLIC, `.${f.src}`);
    expect(existsSync(path), `missing file for ${f.at}`).toBe(true);
    expect(statSync(path).size, `${f.at} is over 900 KB: export it smaller`).toBeLessThanOrEqual(MAX_BYTES);
    const info = jpeg(readFileSync(path));
    expect(info, `${f.at} is not a readable JPEG`).not.toBeNull();
    expect({ width: info!.width, height: info!.height }, `${f.at}: put the real size in digital-printouts.json`).toEqual({ width: f.width, height: f.height });
    // Camera and editor files carry GPS and device data: strip it before publishing.
    if (f.src.startsWith("/images/digital-printouts/")) expect(info!.meta, `${f.at} still has EXIF, XMP or IPTC metadata`).toBe(false);
    const thumb = resolve(PUBLIC, `.${small(f.src)}`);
    expect(existsSync(thumb), `${f.at} has no small copy: run node scripts/photos.mjs`).toBe(true);
    const s = jpeg(readFileSync(thumb))!;
    expect(s.meta).toBe(false);
    expect(Math.abs(s.width / s.height - f.width / f.height), `${f.at}: its small copy is a different shape; delete it and run node scripts/photos.mjs`).toBeLessThan(0.01);
  });
});
