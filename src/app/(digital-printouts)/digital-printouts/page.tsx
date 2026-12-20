import { getDigitalPrintouts } from "@/lib/content/digital-printouts";
import { DigitalPrintoutsPage } from "@/templates/digital-printouts/DigitalPrintoutsPage";

export default async function DigitalPrintouts() {
  return <DigitalPrintoutsPage {...await getDigitalPrintouts()} />;
}
