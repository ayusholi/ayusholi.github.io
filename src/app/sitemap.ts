import type { MetadataRoute } from "next";
import { getTopics } from "@/lib/content";
import { DIGITAL_PRINTOUTS_URL, HOW_URL, JOURNEY_URL, OS_URL, topicUrl } from "@/lib/site";

export const dynamic = "force-static";

const ORIGIN = "https://www.ayusholi.com.np";

// /archive/ is noindex, so it stays out. Only published topics have an article.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const topics = (await getTopics()).filter((t) => t.status === "published");
  const paths = ["/", OS_URL, JOURNEY_URL, DIGITAL_PRINTOUTS_URL, HOW_URL, ...topics.map((t) => topicUrl(t.slug))];
  return paths.map((p) => ({ url: ORIGIN + p, priority: p === "/" ? 1 : 0.6 }));
}
