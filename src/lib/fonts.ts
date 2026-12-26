import { Archivo, Martian_Mono, Playfair_Display, Reggae_One, Source_Serif_4 } from "next/font/google";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const martian = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--font-martian" });
// No preload: Turbopack merges font CSS, so preloading this would also fetch it on pages that never use it.
const serif = Source_Serif_4({ subsets: ["latin"], axes: ["opsz"], variable: "--font-source-serif", preload: false });

const pinyon = Playfair_Display({ subsets: ["latin"], style: "italic", variable: "--font-script" });

// Not preloaded for the same reason: only Digital Printouts uses it.
const reggae = Reggae_One({ subsets: ["latin"], weight: "400", variable: "--font-reggae", preload: false });

export const sansMonoClasses = `${archivo.variable} ${martian.variable}`;
export const serifClass = serif.variable;
export const scriptClass = pinyon.variable;
export const brushClass = reggae.variable;
