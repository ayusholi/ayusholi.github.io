import { Archivo, Martian_Mono, Source_Serif_4 } from "next/font/google";

// global-not-found's preloads are added to every route, so the 404 must not preload.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", preload: false });
const martian = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--font-martian", preload: false });
const serif = Source_Serif_4({ subsets: ["latin"], axes: ["opsz"], variable: "--font-source-serif", preload: false });

export const notFoundFontClasses = `${archivo.variable} ${martian.variable} ${serif.variable}`;
