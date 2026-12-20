// Photography content: validated once at import, so a bad photography.json fails the build.
import { PhotographySchema, type Photography } from "./content-types";
import data from "./data/photography.json";

export const validatePhotography = (raw: unknown): Photography => {
  const parsed = PhotographySchema.parse(raw);
  const ids = parsed.rolls.map((r) => r.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) throw new Error(`Invalid photography.json: duplicate roll id "${dupes[0]}"`);
  return parsed;
};

const photography = validatePhotography(data);

export const getPhotography = async (): Promise<Photography> => photography;
