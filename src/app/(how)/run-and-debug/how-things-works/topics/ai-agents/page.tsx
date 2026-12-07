import AgentsArticle from "@/templates/how/topics/AgentsArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("ai-agents");
export const generateViewport = () => topicViewport("ai-agents");

export default function Page() {
  return <TopicPage slug="ai-agents" Article={AgentsArticle} />;
}
