import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { sansMonoClasses } from "@/lib/fonts";
import "@/styles/shared.css";
import "@/styles/home.css";

// The homepage has its own root layout, so its dark system never reaches the
// archive or the other sections, and their styles never reach it.
const TITLE = "Ayush Oli | Senior Software Engineer & AI Engineer in London";
const DESCRIPTION = "Ayush Oli is a Senior Software Engineer and AI Engineer in London, from Nepal. Full-stack, distributed systems and applied AI: LLMs, RAG and agents, shipped as real products.";
const SHARE = "https://www.ayusholi.com.np/images/assets/og-home.png";

export const viewport: Viewport = { themeColor: "#0F1211", colorScheme: "dark" };

export const metadata: Metadata = {
  metadataBase: new URL("https://www.ayusholi.com.np"),
  title: TITLE,
  description: DESCRIPTION,
  authors: [{ name: "Ayush Oli" }],
  keywords: ["Ayush Oli", "Senior Software Engineer", "AI Engineer", "Software Engineer London", "Full-stack engineer", "LLM", "RAG", "AI agents", "distributed systems"],
  alternates: { canonical: "/" },
  icons: { icon: [{ url: "/images/assets/favicon.ico", sizes: "any" }, { url: "/images/assets/ayush-oli-favicon-512.png", type: "image/png", sizes: "512x512" }], apple: "/images/assets/ayush-oli-favicon-512.png" },
  openGraph: {
    type: "website", siteName: "Ayush Oli", url: "/", title: TITLE, description: DESCRIPTION,
    images: [{ url: SHARE, width: 1200, height: 630, alt: "Ayush Oli, Senior Software Engineer and AI Engineer" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [SHARE] },
};

// Runs before first paint: `js` reveals the live clock hands, `js-anim` arms
// the scroll reveals (only when the visitor hasn't asked for less motion),
// `boot` hides the SVG poster until HomeEffects knows whether the 3D movement
// will replace it, so the 2D clock doesn't flash first (4 s safety net).
const BEFORE_PAINT = `(function () {
  var r = document.documentElement;
  r.classList.add("js");
  var lite = false; try { lite = sessionStorage.getItem("home-lite") === "1"; } catch (e) {}
  if (!lite) { r.classList.add("boot"); setTimeout(function () { r.classList.remove("boot"); }, 4000); }
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) r.classList.add("js-anim");
  // settles once the page has opened through the iris, or at once without one (lib/opened.ts waits on it)
  if ("onpagereveal" in window) window.opened = new Promise(function (done) {
    addEventListener("pagereveal", function (e) { if (e.viewTransition) e.viewTransition.finished.then(done, done); else done(); }, { once: true });
  });
})();`;

export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sansMonoClasses} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
      </head>
      <body className="home">{children}</body>
    </html>
  );
}
