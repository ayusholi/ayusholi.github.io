import LlmArticle from "@/templates/how/topics/LlmArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("llms");
export const generateViewport = () => topicViewport("llms");

export default function Page() {
  return <TopicPage slug="llms" Article={LlmArticle} />;
}
