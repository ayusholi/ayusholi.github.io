import ActionsArticle from "@/templates/how/topics/ActionsArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("github-actions");
export const generateViewport = () => topicViewport("github-actions");

export default function Page() {
  return <TopicPage slug="github-actions" Article={ActionsArticle} />;
}
