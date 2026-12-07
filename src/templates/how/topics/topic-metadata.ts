import type { Metadata, Viewport } from "next";
import { getTopic } from "@/lib/content";
import { topicUrl } from "@/lib/site";

export const topicViewport = async (slug: string): Promise<Viewport> => {
  const topic = await getTopic(slug);
  return { themeColor: topic?.plate.stock === "ink" ? "#101a1c" : "#e7eae1" };
};

export const topicMetadata = async (slug: string): Promise<Metadata> => {
  const topic = await getTopic(slug);
  if (!topic) return {};
  return {
    title: topic.title,
    description: topic.description,
    alternates: { canonical: topicUrl(topic.slug) },
    robots: topic.status === "published" ? undefined : { index: false },
  };
};
