import { PROJECTS } from "@/features/os/os-content";
import { techFor, toHash } from "@/features/os/os-engine";
import { OS_URL } from "@/lib/site";

// Selected work: only what the site already says. Own products use the previous
// homepage's lines; client work reads AYUSH.OS (the source of truth) and links
// to its case study there.
export type WorkItem = {
  id: string; name: string; kind: "Own" | "Client";
  what: string; role?: string; did?: string[]; tech?: string[];
  links: { label: string; href: string }[];
};

const client = (id: string): WorkItem => {
  const p = PROJECTS.find((x) => x.id === id)!;
  return {
    id, name: p.name, kind: "Client",
    what: p.summary, role: `${p.role} · ${p.client}`,
    did: p.contributions.slice(0, 3),
    tech: techFor(id).map((t) => t.name),
    links: [...(p.links ?? []), { label: "Case study", href: `${OS_URL}${toHash("projects", id)}` }],
  };
};

export const WORK: WorkItem[] = [
  {
    id: "ayush-os", name: "AYUSH.OS", kind: "Own",
    what: "My career, client case studies, the stack behind them and the engineering decisions along the way, explored like an operating system.",
    links: [{ label: "Explore it", href: OS_URL }],
  },
  client("timecom"),
  client("keplercloud"),
  client("excitation"),
  { id: "the-chair", name: "The Chair", kind: "Own", what: "A booking app for barbers. I use it to take bookings for my own cuts.", links: [{ label: "thechair.flowtiva.co.uk", href: "https://thechair.flowtiva.co.uk/" }] },
  { id: "alls-legal", name: "Alls Legal", kind: "Own", what: "Website for Alls Legal, a UK legal services business: a solicitor firm's website and appointment-booking experience.", links: [{ label: "alls-legal.co.uk", href: "https://alls-legal.co.uk" }] },
  client("timepieces"),
  { id: "toccara", name: "Toccara", kind: "Own", what: "Toccara's website.", links: [{ label: "toccaara.vercel.app", href: "https://toccaara.vercel.app" }] },
  { id: "hairswagg", name: "Hairswagg", kind: "Own", what: "Marketing site for Hairswagg.", links: [{ label: "hairswagg.com", href: "https://hairswagg.com" }] },
  { id: "hairswagg-app", name: "Hairswagg App", kind: "Own", what: "The web app behind Hairswagg.", links: [{ label: "app.hairswagg.com", href: "https://app.hairswagg.com" }] },
  { id: "flowtiva", name: "Flowtiva", kind: "Own", what: "Flowtiva's company site, the home of my products.", links: [{ label: "flowtiva.co.uk", href: "https://flowtiva.co.uk" }] },
  { id: "clippr", name: "The Clippr apps", kind: "Own", what: "Founded and run The Clippr apps, owning the product from idea to launch. I set the roadmap, design the architecture and build the AI-powered features.", role: "Product owner, founder", links: [] },
];

/** The six projects set as jewels in the movement, in jewel order (centre, third, fourth, escape, balance, pallet). */
export const JEWELS = ["ayush-os", "timecom", "timepieces", "keplercloud", "excitation", "the-chair"];

// What the Mechanism section lists, as the owner put it.
/** The stack as parts of the watch: each assembly is a real part of the movement, doing for the watch
 * what that layer does for a product. */
export const TECH_ASSEMBLIES: { part: string; name: string; role: string; parts: { name: string; explainer?: string }[] }[] = [
  { part: "Mainspring barrel", name: "Languages", role: "Stores the energy everything else runs on.", parts: [{ name: "TypeScript" }, { name: "JavaScript" }, { name: "Python" }, { name: "Go" }] },
  { part: "Going train", name: "Backend", role: "Carries that power through the whole movement.", parts: [{ name: "Node.js" }, { name: "NestJS" }, { name: "Express" }] },
  { part: "Motion works", name: "Frontend", role: "Turns it into the hands you actually read.", parts: [{ name: "React" }, { name: "Next.js" }] },
  { part: "Battery cell", name: "Data", role: "Holds the charge while nothing is moving.", parts: [{ name: "PostgreSQL", explainer: "databases" }, { name: "Redis", explainer: "redis" }, { name: "MongoDB", explainer: "databases" }] },
  { part: "Balance cock and regulator", name: "Infrastructure", role: "Keeps the beat steady and sets the rate.", parts: [{ name: "Docker", explainer: "docker" }, { name: "Kubernetes", explainer: "kubernetes" }, { name: "AWS" }, { name: "GCP" }] },
  { part: "Escapement", name: "Applied AI", role: "Decides, tick by tick, what gets let through.", parts: [{ name: "AI agents", explainer: "ai-agents" }, { name: "RAG", explainer: "rag" }, { name: "LLM integrations", explainer: "llms" }] },
];
