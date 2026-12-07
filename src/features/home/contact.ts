import data from "@/lib/content/data/home.json";
import { CV_FILENAME, CV_URL, SITE } from "@/lib/site";

// Contact, as the Contact panel carries it. (The caseback itself is engraved with the day's film quote.)
export const CONTACT = {
  ...data.contact,
  email: SITE.email,
  links: [
    { label: "GitHub", href: SITE.github },
    { label: "LinkedIn", href: SITE.linkedin },
    { label: "CV", href: CV_URL, download: CV_FILENAME },
  ],
};

// Run & Debug: the two cards from the previous homepage, word for word.
export const RUN_DEBUG = data.runDebug;
