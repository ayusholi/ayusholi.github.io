// Makes the small copy of each photo on /digital-printouts/ that the plate and the rows show
// (the viewer opens the full one). Run it after adding photos to digital-printouts.json:
//   node scripts/photos.mjs
// sharp comes with Next.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import sharp from "sharp";

const DIR = "public/images/digital-printouts";
const { rolls } = JSON.parse(readFileSync("src/lib/content/data/digital-printouts.json", "utf8"));
mkdirSync(`${DIR}/small`, { recursive: true });
for (const f of rolls.flatMap((r) => r.frames)) {
  const out = `${DIR}/small/${basename(f.src)}`;
  if (existsSync(out)) continue;
  await sharp(`public${f.src}`).resize(1000, 1000, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toFile(out);
  console.log(out);
}
