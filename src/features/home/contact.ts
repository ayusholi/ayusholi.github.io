import { CV_FILENAME, CV_URL } from "@/lib/site";

// Contact, as the Contact panel carries it. (The caseback itself is engraved with the day's film quote.)
export const CONTACT = {
  lead: ["Want to build something together?", "Say hi."],
  email: "hello@ayusholi.com.np",
  links: [
    { label: "GitHub", href: "https://github.com/ayusholi" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ayush-o-368a13142" },
    { label: "CV", href: CV_URL, download: CV_FILENAME },
  ],
  maker: "Ayush Oli · London",
};

// Run & Debug: the two cards from the previous homepage, word for word.
export const RUN_DEBUG = {
  run: { title: "How Things Work", text: "Interactive simulations of how Redis, Kafka and the systems behind modern software actually work.", link: "Read it →" },
  debug: { label: "My Journey", text: "A growing collection of things I'm building, learning, seeing and figuring out along the way.", link: "My journey →" },
};
