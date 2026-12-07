import KafkaArticle from "@/templates/how/topics/KafkaArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("apache-kafka");
export const generateViewport = () => topicViewport("apache-kafka");

export default function Page() {
  return <TopicPage slug="apache-kafka" Article={KafkaArticle} />;
}
