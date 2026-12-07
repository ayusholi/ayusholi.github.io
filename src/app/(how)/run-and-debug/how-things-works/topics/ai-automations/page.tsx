import AutomationsArticle from "@/templates/how/topics/AutomationsArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("ai-automations");
export const generateViewport = () => topicViewport("ai-automations");

export default function Page() {
  return <TopicPage slug="ai-automations" Article={AutomationsArticle} />;
}
