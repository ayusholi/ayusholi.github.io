import { getPhotography } from "@/lib/content/photography";
import { PhotographyPage } from "@/templates/photography/PhotographyPage";

export default async function Photography() {
  return <PhotographyPage {...await getPhotography()} />;
}
