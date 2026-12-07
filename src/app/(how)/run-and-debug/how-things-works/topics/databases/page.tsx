import DatabasesArticle from "@/templates/how/topics/DatabasesArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("databases");
export const generateViewport = () => topicViewport("databases");

export default function Page() {
  return <TopicPage slug="databases" Article={DatabasesArticle} />;
}
