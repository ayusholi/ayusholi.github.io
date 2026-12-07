import CicdArticle from "@/templates/how/topics/CicdArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("ci-cd");
export const generateViewport = () => topicViewport("ci-cd");

export default function Page() {
  return <TopicPage slug="ci-cd" Article={CicdArticle} />;
}
