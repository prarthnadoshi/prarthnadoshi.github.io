// Types for the diagrams on project pages. scripts/layout-diagrams.ts turns a spec into a layout.

/** What an element is. Drives its shape and its entry in the key. */
export type NodeKind = "person" | "service" | "external" | "store" | "model" | "device" | "channel";

/** A fixed list of icon names, each mapped to one lucide import, so only these icons ship. */
export type DiagramIcon =
  | "user"
  | "users"
  | "phone"
  | "message-square"
  | "server"
  | "database"
  | "cpu"
  | "cloud"
  | "file-text"
  | "camera"
  | "car"
  | "shield"
  | "git-branch"
  | "search"
  | "brain"
  | "map"
  | "hard-drive"
  | "globe"
  | "check-circle"
  | "activity"
  | "zap"
  | "box"
  | "mic"
  | "volume-2"
  | "monitor"
  | "repeat";

export interface DiagramNode {
  id: string;
  /** Three words or fewer, sentence case. */
  label: string;
  /** One short line, optional: the element's type or technology. */
  sublabel?: string;
  kind: NodeKind;
  icon: DiagramIcon;
  /** Id of a boundary. */
  group?: string;
  /** Place in the order things happen, shown as a number in the drawing and in the list of parts. */
  step?: number;
  /** What the part does, in one or two sentences. */
  detail: string;
  evidence: string[];
}

export interface DiagramGroup {
  id: string;
  label: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  /** A short verb phrase, two to five words: "streams audio to". */
  label?: string;
  style?: "data" | "control" | "async";
  /** Closes a control loop on purpose; every other loop is reported as a mistake. */
  feedback?: boolean;
}

export interface DiagramSpec {
  id: string;
  /** "Type: scope", the question the diagram answers. */
  title: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups: DiagramGroup[];
  /** Names for the key where the usual ones ("Service we run", "Data store") do not suit the subject. */
  names?: Partial<Record<NodeKind | NonNullable<DiagramEdge["style"]>, string>>;
  caption: string;
  /** One sentence for screen readers. */
  alt: string;
}

/** Written by scripts/layout-diagrams.ts, read by the diagram component. Coordinates are CSS px at scale 1. */
export interface DiagramLayout {
  /** "wide" runs left to right, "narrow" top to bottom (R57, R63). */
  orientation: "wide" | "narrow";
  width: number;
  height: number;
  nodes: Record<string, { x: number; y: number; w: number; h: number }>;
  /** Boundary boxes, with the left end and vertical centre of each boundary's name. */
  groups: Record<string, { x: number; y: number; w: number; h: number; labelX: number; labelY: number }>;
  edges: {
    from: string;
    to: string;
    points: { x: number; y: number }[];
    /** The label's box and its lines, wrapped at measurement time. */
    labelAt?: { x: number; y: number; w: number; h: number };
    labelLines?: string[];
  }[];
}

/** One diagram's layouts. A missing orientation did not fit DIAGRAM_MAX_WIDTH, or was no narrower than the other. */
export interface DiagramLayouts {
  id: string;
  wide?: DiagramLayout;
  narrow?: DiagramLayout;
}
