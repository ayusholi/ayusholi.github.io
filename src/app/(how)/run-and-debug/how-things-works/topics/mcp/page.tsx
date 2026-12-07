import McpArticle from "@/templates/how/topics/McpArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("mcp");
export const generateViewport = () => topicViewport("mcp");

export default function Page() {
  return <TopicPage slug="mcp" Article={McpArticle} />;
}
