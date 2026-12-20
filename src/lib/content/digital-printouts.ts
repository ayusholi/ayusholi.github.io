// Digital Printouts content: validated once at import, so a bad digital-printouts.json fails the build.
import { DigitalPrintoutsSchema, type DigitalPrintouts } from "./content-types";
import data from "./data/digital-printouts.json";

export const validateDigitalPrintouts = (raw: unknown): DigitalPrintouts => {
  const parsed = DigitalPrintoutsSchema.parse(raw);
  const ids = parsed.rolls.map((r) => r.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) throw new Error(`Invalid digital-printouts.json: duplicate roll id "${dupes[0]}"`);
  return parsed;
};

const digitalPrintouts = validateDigitalPrintouts(data);

export const getDigitalPrintouts = async (): Promise<DigitalPrintouts> => digitalPrintouts;
