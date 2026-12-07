import data from "@/lib/content/data/work.json";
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

export const WORK: WorkItem[] = (data.items as (WorkItem | { client: string })[])
  .map((item) => ("client" in item ? client(item.client) : item));

/** The six projects set as jewels in the movement, in jewel order (centre, third, fourth, escape, balance, pallet). */
export const JEWELS: string[] = data.jewels;

/** The stack as parts of the watch: each assembly is a real part of the movement, doing for the watch
 * what that layer does for a product. */
export const TECH_ASSEMBLIES: { part: string; name: string; role: string; parts: { name: string; explainer?: string }[] }[] = data.assemblies;
