import RemindersArticle from "@/templates/how/topics/RemindersArticle";
import { TopicPage } from "@/templates/how/topics/TopicPage";
import { topicMetadata, topicViewport } from "@/templates/how/topics/topic-metadata";

// One route per topic, so each page ships only its own simulation.
export const generateMetadata = () => topicMetadata("whatsapp-reminders");
export const generateViewport = () => topicViewport("whatsapp-reminders");

export default function Page() {
  return <TopicPage slug="whatsapp-reminders" Article={RemindersArticle} />;
}
