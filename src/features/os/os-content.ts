// Everything AYUSH.OS says about Ayush. lib/content/data/os.json is the source of truth:
// edit facts there, and every window, the stack map and the terminal follow.
//
// Rule for editors: only state what's verified. Where a detail is unknown, leave the
// field out rather than filling it in. A technology with no techLinks shows as
// toolkit, not tied to a featured project yet.
import data from "@/lib/content/data/os.json";
import { SITE } from "@/lib/site";
import type { Discovery, LogEntry, Phase, Product, Project, Role, Tech, TechGroup, TechLink } from "./os-types";

export const IDENTITY = { ...data.identity, name: SITE.name, email: SITE.email, github: SITE.github, linkedin: SITE.linkedin };

export const PHASES: Phase[] = data.phases;
export const ROLES = data.roles as Role[];
export const PROJECTS = data.projects as Project[];
export const TECH = data.tech as Tech[];
export const TECH_GROUPS = data.techGroups as TechGroup[];
export const TECH_LINKS: TechLink[] = data.techLinks;
export const LOG = data.log as LogEntry[];
export const PRODUCTS: Product[] = data.products;

// Unlocked by exploring. Each one is a real accomplishment, or an Easter egg (marked).
export const DISCOVERIES: Discovery[] = data.discoveries;
