import type { Topic } from "./content-types";
import data from "./data/topics.json";

// Order sets the plates' composition on the homepage: each row of sizes adds up to
// twelve columns (see .plate--* in publication.css). index.ts validates every entry.
export const TOPICS = data as Topic[];
