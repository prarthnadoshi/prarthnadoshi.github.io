// The content model. Pages render from these types and the audit scripts read the same objects. Evidence ids point to
// a ledger kept outside this repository.

/** The four areas of work. */
export type Area = "ai" | "ml" | "data" | "power";

export const areaNames: Record<Area, string> = {
  ai: "AI products",
  ml: "Machine learning",
  data: "Vehicles and data",
  power: "Power electronics",
};

export interface TextLink {
  label: string;
  href: string;
}

/** The live models in client/src/components/lab. */
export type ModelId = "discovery" | "buck" | "drift" | "agent" | "release" | "matching" | "bearing";

/** One term and what it means, the way a datasheet lists its parts. */
export interface Row {
  name: string;
  text: string;
}

/** The scenes in client/src/components/rea/scenes.tsx. */
export type SceneId = "roles" | "record" | "pattern" | "proof" | "exam" | "act";

/** One step of a process, with the scene that acts it out. */
export interface Step {
  title: string;
  text: string;
  scene: SceneId;
}

/** What an agent may do alone and what waits for a person. */
export interface Control {
  what: string;
  decides: string;
  recorded: string;
  stopped: string;
}

export interface Result {
  value: string;
  label: string;
  /** Where the number comes from and what it measures. */
  context: string;
  evidence: string[];
}

export interface Notes {
  heading: string;
  points: string[];
}

export interface WorkStory {
  slug: string;
  /** "Name: what it is". */
  title: string;
  area: Area;
  /** Filter words on the projects page. */
  topics: string[];
  org: string;
  role: string;
  /** What came out of it, in one or two sentences. */
  result: string;
  /** The problem and the answer, in two or three short paragraphs. */
  brief: string[];
  facts: { role: string; team: string; period: string; status: string };
  /** How it works, step by step, each with an animated scene. */
  steps?: { title: string; intro: string; items: Step[] };
  /** The technical details worth knowing first. */
  tech: Row[];
  /** Live model shown after the technical details. */
  model?: ModelId;
  /** Live model shown next to how the work was tested. */
  testModel?: ModelId;
  /** Id of a diagram in shared/content/diagrams. */
  diagram?: string;
  /** Photos and drawings of the work itself. */
  figures?: WorkFigures;
  results: Result[];
  /** Heading above the decisions, where a team made them together. */
  decisionsTitle?: string;
  /** Who decides what, in a table. */
  control?: { title: string; intro: string; rows: Control[] };
  /** A real failure and the rule that came out of it. */
  lesson?: { title: string; paragraphs: string[]; cases: { name: string; before: string; after: string }[] };
  decisions: { chose: string; over: string; because: string }[];
  tested: string[];
  notes: Notes[];
  /** What comes next: finished and waiting for release, or planned. */
  next?: (Row & { state: "built" | "planned" })[];
  /** What the work leaves to find out. */
  questions: string[];
  tools: string[];
  links?: TextLink[];
  description: string;
}

export interface LabEntry {
  id: ModelId;
  area: Area;
  title: string;
  /** Why it matters, then what to try. */
  text: string[];
  caption: string;
  /** How the numbers are computed. */
  method: string;
  usedIn: TextLink[];
}

/** A position held, as its own page and as one row on the home page. */
export interface RoleStory {
  slug: string;
  title: string;
  titleShort?: string;
  org: string;
  orgShort: string;
  orgLine: string;
  start: string;
  end: string;
  startIso: string;
  endIso?: string;
  location: string;
  result: string;
  brief: string[];
  owned: Row[];
  results: Result[];
  /** The project whose visual opens the page. */
  visual: string;
  /** Project slugs. */
  work: string[];
  skills: string[];
  description: string;
}

/** Photos and drawings shown together on a project page, with what to see in them. */
export interface WorkFigures {
  title: string;
  text: string;
  figures: SiteFigure[];
}

export interface SiteFigure {
  /** Path without the width and extension: "/images/portrait". */
  base: string;
  widths: number[];
  width: number;
  height: number;
  alt: string;
  caption: string;
}

export interface Paper {
  id: string;
  title: string;
  authors: string[];
  selfIndex: number;
  venue: string;
  venueShort: string;
  location: string;
  year: number;
  month: string;
  pages: string;
  doi: string;
  links: TextLink[];
  bibtex: string;
  /** A figure of the paper, drawn from its numbers (components/site/PaperChart.tsx). */
  figure: { chart: "miles" | "distance"; alt: string; caption: string };
  /** Project page with the full engineering story. */
  work: string;
  question: string;
  method: string;
  finding: string;
  mine: string;
  /** Shorter version of "mine" for the home page. */
  mineShort: string;
}

/** One row of "where the field is going": what is changing, who says so, and the work that answers it. */
export interface Trend {
  area: Area;
  /** Slug of the project whose visual shows the work. */
  visual: string;
  trend: string;
  now: string;
  source: TextLink;
  mine: string;
  links: TextLink[];
}

export interface ResearchQuestion {
  /** Anchor on the research page. */
  id: string;
  area: Area;
  question: string;
  /** Slug of the project whose visual stands beside it. */
  visual: string;
  text: string;
  /** What a first step has already shown, one paragraph each. */
  shown?: string[];
  /** Where to start, what to compare against, and what would count as an answer. */
  test: string;
  bring: string;
  bringLinks: TextLink[];
  papers: { label: string; href: string; note: string }[];
}
