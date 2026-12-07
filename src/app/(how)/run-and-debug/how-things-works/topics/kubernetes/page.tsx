import KubernetesArticle from "@/templates/how/topics/KubernetesArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("kubernetes");
export const generateViewport = () => topicViewport("kubernetes");

export default function Page() {
  return <TopicPage slug="kubernetes" Article={KubernetesArticle} />;
}
