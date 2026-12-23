import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { sansMonoClasses, scriptClass } from "@/lib/fonts";
import "@/styles/shared.css";
import "@/styles/digital-printouts.css";

// Digital Printouts has its own root layout, so its darkroom styles never reach the other sections.
const TITLE = "Digital Printouts | Ayush Oli";
const DESCRIPTION = "Digital printouts by Ayush Oli, a roll at a time: mountains, temples, towers, skies and the city after dark.";
const SHARE = "https://www.ayusholi.com.np/images/assets/ayush-oli-favicon-512.png";

export const viewport: Viewport = { themeColor: "#0A0A0A", colorScheme: "dark light" };

export const metadata: Metadata = {
  metadataBase: new URL("https://www.ayusholi.com.np"),
  title: TITLE,
  description: DESCRIPTION,
  authors: [{ name: "Ayush Oli" }],
  alternates: { canonical: "/digital-printouts/" },
  icons: { icon: [{ url: "/images/assets/favicon.ico", sizes: "any" }, { url: "/images/assets/ayush-oli-favicon-512.png", type: "image/png", sizes: "512x512" }], apple: "/images/assets/ayush-oli-favicon-512.png" },
  openGraph: {
    type: "website", siteName: "Ayush Oli", url: "/digital-printouts/", title: TITLE, description: DESCRIPTION,
    images: [{ url: SHARE, width: 512, height: 512, alt: "AO monogram in black on yellow" }],
  },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION, images: [SHARE] },
};

// Before first paint: `js` arms the live chrome, `js-anim` the scroll choreography (not under
// reduced motion), `data-theme` is the flash's light/dark choice from last visit, `boot` shows the camera's still picture until the 3D one replaces it (or the drawing, if it can't; 12 s net).
const BEFORE_PAINT = `(function () {
  var r = document.documentElement;
  r.classList.add("js", "boot");
  try { r.dataset.theme = localStorage.getItem("photo-theme") === "light" ? "light" : "dark"; } catch (e) {}
  setTimeout(function () { r.classList.remove("boot"); }, 12000);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) r.classList.add("js-anim");
  // settles once the page has opened through the iris, or at once without one (lib/opened.ts waits on it)
  if ("onpagereveal" in window) window.opened = new Promise(function (done) {
    addEventListener("pagereveal", function (e) { if (e.viewTransition) e.viewTransition.finished.then(done, done); else done(); }, { once: true });
  });
})();`;

export default function DigitalPrintoutsLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sansMonoClasses} ${scriptClass}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
      </head>
      <body className="photo">{children}</body>
    </html>
  );
}
