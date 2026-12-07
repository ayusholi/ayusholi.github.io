import NginxArticle from "@/templates/how/topics/NginxArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("nginx");
export const generateViewport = () => topicViewport("nginx");

export default function Page() {
  return <TopicPage slug="nginx" Article={NginxArticle} />;
}
