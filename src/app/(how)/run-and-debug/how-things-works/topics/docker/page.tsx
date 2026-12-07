import DockerArticle from "@/templates/how/topics/DockerArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("docker");
export const generateViewport = () => topicViewport("docker");

export default function Page() {
  return <TopicPage slug="docker" Article={DockerArticle} />;
}
