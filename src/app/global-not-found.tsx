import type { Metadata } from "next";
import { notFoundFontClasses } from "@/lib/fonts-404";
import { NotFoundPage } from "@/templates/how/NotFoundPage";
import "@/styles/shared.css";
import "./(how)/globals.css";

export const metadata: Metadata = { title: "Not found — Ayush Oli" };

// The whole site has one 404. It sits outside the root layouts, so it brings its own.
export default function GlobalNotFound() {
  return (
    <html lang="en" className={notFoundFontClasses}>
      <body><NotFoundPage /></body>
    </html>
  );
}
