import site from "./content/data/site.json";

// Names, links and the CV are data: edit content/data/site.json.
export const SITE = site;

// The publication's name lives in the data. Its path deliberately doesn't use it.
export const PUBLICATION = site.publication;

// The portfolio has its own root layout, so this is a plain link, not a <Link>.
export const PORTFOLIO_URL = "/";

// The previous homepage, preserved as it was before the redesign.
export const ARCHIVE_URL = "/archive/";

// Every link to these sections comes from here. Old URLs are stubs in public/.
// AYUSH.OS, the interactive portfolio. It has its own root layout too.
export const OS_URL = "/the-terminal/";

export const JOURNEY_URL = "/run-and-debug/my-journey/";
export const HOW_URL = "/run-and-debug/how-things-works/";
export const topicUrl = (slug: string) => `${HOW_URL}topics/${slug}/`;

// The downloadable CV. Replace the file in public/docs/ to update it.
export const CV_URL = site.cv.url;
export const CV_FILENAME = site.cv.filename;

// Digital Printouts: its own section, root layout and stylesheet.
export const DIGITAL_PRINTOUTS_URL = "/digital-printouts/";
