// Digital Printouts content: validated once at import, so a bad digital-printouts.json fails the build.
import { DigitalPrintoutsSchema, type DigitalPrintouts } from "./content-types";
import data from "./data/digital-printouts.json";

export const validateDigitalPrintouts = (raw: unknown): DigitalPrintouts => {
  const parsed = DigitalPrintoutsSchema.parse(raw);
  const ids = parsed.rolls.map((r) => r.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) throw new Error(`Invalid digital-printouts.json: duplicate roll id "${dupes[0]}"`);
  const lost = parsed.rolls.find((r) => r.cover.frame > r.frames.length);
  if (lost) throw new Error(`Invalid digital-printouts.json: roll "${lost.id}" has cover frame ${lost.cover.frame} of ${lost.frames.length}`);
  return parsed;
};

const digitalPrintouts = validateDigitalPrintouts(data);

export const getDigitalPrintouts = async (): Promise<DigitalPrintouts> => digitalPrintouts;

/** The small copy of a photo, for the plate and the rows (scripts/photos.mjs makes them). */
export const small = (src: string) => src.replace(/([^/]+)$/, "small/$1");
