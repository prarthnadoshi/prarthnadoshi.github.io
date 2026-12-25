// The content model. Pages render from these types and the audit scripts read the same objects. Evidence ids point to
// a ledger kept outside this repository.

/** The four areas of work. */
export type Area = "ai" | "ml" | "data" | "power";

export const areaNames: Record<Area, string> = {
  ai: "AI Products",
  ml: "ML & Vision",
  data: "Vehicles & Data",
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

/** How the lists present a project: the kind of work and its year, what it does in one sentence, and one thing to remember. */
export interface Card {
  kind: string;
  year: number;
  text: string;
  mark: { value: string; label: string };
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
  card: Card;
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
  /** Its name in the row of tabs. */
  tab: string;
  title: string;
  /** Why it matters, then what to try. */
  text: string[];
  caption: string;
  /** How the numbers are computed. */
  method: string;
  usedIn: TextLink[];
}

/** A position held, as its own page and as one row on the About page. */
export interface RoleStory {
  slug: string;
  title: string;
  titleShort?: string;
  org: string;
  orgShort: string;
  orgLine: string;
  /** What it came to in a few words, for the line of time on the home page. */
  fact: string;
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
  /** What it is, and my part in it, for the row on the research page. */
  summary: string;
  contribution: string;
  question: string;
  method: string;
  finding: string;
  mine: string;
  /** Shorter version of "mine" for the home page. */
  mineShort: string;
}

export interface ResearchQuestion {
  /** Anchor on the research page. */
  id: string;
  area: Area;
  field: string;
  question: string;
  /** The question in one sentence. The rest opens under it. */
  short: string;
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

/** A post on the Blogs page, as the lists show it. */
export interface PostHead {
  slug: string;
  area: Area;
  field: string;
  title: string;
  summary: string;
  /** For search results and share cards. */
  description: string;
  /** At 265 words a minute. The content audit counts them. */
  minutes: number;
}

/** The live drawings beside the posts (client/src/components/notes). */
export type FigureId = "record" | "runs" | "clean" | "trips" | "interleave" | "trace" | "calibration" | "threshold" | "busbar" | "stages" | "ripple";

/** One part of a post, with the drawing beside it and what that drawing is set to while the part is read. */
export interface PostPart {
  title: string;
  /** Paragraphs. "[2]" leads to the second source. */
  text: string[];
  figure: FigureId;
  scene: Record<string, number | string>;
  /** Where the drawing starts from when it comes into view, before it moves to the scene. */
  from?: Record<string, number>;
}

export interface PostBody {
  parts: PostPart[];
  check: { title: string; rows: Row[] };
  /** Where the subject comes up in my own work. */
  mine: { text: string; links: TextLink[] };
  sources: (TextLink & { note: string })[];
}

export type Post = PostHead & PostBody;
