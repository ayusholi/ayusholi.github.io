import RedisArticle from "@/templates/how/topics/RedisArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("redis");
export const generateViewport = () => topicViewport("redis");

export default function Page() {
  return <TopicPage slug="redis" Article={RedisArticle} />;
}
