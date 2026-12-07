import RagArticle from "@/templates/how/topics/RagArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("rag");
export const generateViewport = () => topicViewport("rag");

export default function Page() {
  return <TopicPage slug="rag" Article={RagArticle} />;
}
