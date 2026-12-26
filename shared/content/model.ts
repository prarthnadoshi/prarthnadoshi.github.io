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

/** A paragraph, or a list of points. A request stands between backticks, bold words between double asterisks. */
export type Passage = string | string[];

/** A named part of a section. */
export interface Part {
  title: string;
  text: Passage[];
}

/** What a section of a project page is made of, one under the other. */
export type Block =
  | { kind: "text"; title?: string; text: Passage[] }
  /** Parts in one box, two to a row, numbered from `first`. `wide`: across the box. `inner`: short parts of its own, side by side. */
  | { kind: "parts"; title?: string; numbered?: boolean; first?: number; parts: (Part & { wide?: boolean; inner?: Part[] })[] }
  /** Named facts in one box. */
  | { kind: "facts"; rows: Row[] }
  /** Things done one after the other. */
  | { kind: "order"; items: string[] }
  /** Stages in a line, each one leading to the next. */
  | { kind: "flow"; steps: string[] }
  /** A list in two columns. */
  | { kind: "points"; points: string[] }
  /** `numbers`: the columns after the first hold measurements, and an empty one was not measured. */
  | { kind: "table"; heads: string[]; rows: string[][]; numbers?: boolean }
  | { kind: "results"; results: Result[] }
  /** What a rule changed, case by case. */
  | { kind: "changes"; changes: { name: string; before: string; after: string }[] }
  /** The stages of a process beside a card that acts out the one being read (client/src/components/viz). */
  | { kind: "steps"; steps: (Part & { scene: string })[] }
  /** `bare`: the text above it already says what to try. */
  | { kind: "model"; model: ModelId; id?: string; bare?: boolean }
  /** Id of a drawing in shared/content/diagrams. */
  | { kind: "diagram"; diagram: string; title?: string }
  | { kind: "figures"; figures: WorkFigures }
  /** Where the facts of a section that are not my own can be read. */
  | { kind: "sources"; links: TextLink[] }
  /** Two groups next to each other. */
  | { kind: "beside"; title?: string; sides: { title?: string; blocks: Block[] }[] };

/** The sections of a project page: the same nine on every one, in this order and under these names. */
export const caseSections = {
  overview: "Project overview",
  problem: "The problem",
  results: "Results",
  work: "Technical work",
  architecture: "System architecture",
  evaluation: "Evaluation and release",
  decisions: "Decisions",
  security: "Security and controls",
  next: "Status and next steps",
} as const;

export type CaseSection = keyof typeof caseSections;

/** A project page: the facts under its head, then the numbered sections. The overview is the rest of the brief. */
export interface CasePage {
  /** Where, what I did, with whom, when and how it stands. The last one, what it is built with, runs across. */
  facts: Row[];
  sections: Record<Exclude<CaseSection, "overview">, Block[]>;
}

export interface Result {
  /** A word before the number, such as "Approximately". */
  before?: string;
  value: string;
  label: string;
  /** Where the number comes from and what it measures. */
  context?: string;
  evidence?: string[];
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
  /** What it is or what came out of it, in one or two sentences. */
  result: string;
  /** What it is and my part in it. The first paragraph stands at the top of the page. */
  brief: string[];
  page: CasePage;
  tools: string[];
  /** The product, the papers, the data: they stand beside the technologies at the top of the page. */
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

/** A position held, as its own page and as one stop on the lines of time. */
export interface RoleStory {
  slug: string;
  title: string;
  titleShort?: string;
  org: string;
  orgShort: string;
  /** What it came to in a few words, for the line of time on the home page. */
  fact: string;
  start: string;
  end: string;
  startIso: string;
  endIso?: string;
  location: string;
  /** What the position was. The first paragraph also stands in the dossier and in search results. */
  brief: string[];
  resultsTitle?: string;
  results: Result[];
  /** Two sides of one position, next to each other. */
  strengths?: { name: string; items: string[] }[];
  /** What I did, by subject. A subject that is one of the projects leads to its page. */
  contributions: { title: string; /** Its name in the dossier. */ short?: string; project?: string; /** The papers stand below it. */ papers?: boolean; /** The dossier has the lines marked as key too. */ items: (string | { key: string })[] }[];
  /** The project whose visual opens the page. */
  visual: string;
  /** Project slugs. */
  worksTitle?: string;
  work: string[];
  /** Sentences for the projects, where the position has its own. */
  lines?: Record<string, string>;
  /** Names for the projects, where the position has its own. */
  names?: Record<string, string>;
  /** Two of the projects as one product. The sentence is its two parts with "and" between them, and each part leads to a project. */
  pair?: { name: string; slugs: [string, string]; text: [string, string] };
  skillsTitle?: string;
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
  /** For the row on the research page: the area it belongs to and what that research was about, what the paper is, and my part in it. */
  area: string;
  areaText: string;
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
  /** What it is about, in short paragraphs. The rest opens under it. */
  short: string[];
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
