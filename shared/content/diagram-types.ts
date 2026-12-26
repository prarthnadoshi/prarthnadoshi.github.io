// Types for the drawings on project pages. scripts/layout-diagrams.ts puts the parts of a spec on its grid and routes the lines.

/** What a part is. Drives its shape and its entry in the key. */
export type NodeKind = "person" | "service" | "external" | "store" | "model" | "device" | "channel";

/** A fixed list of icon names, each mapped to one lucide import (client/src/components/diagram/icons.ts), so only these icons ship. */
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
  | "repeat"
  | "lock"
  | "key"
  | "clock"
  | "layers"
  | "table"
  | "filter"
  | "gauge"
  | "bell"
  | "code"
  | "route"
  | "calendar"
  | "credit-card"
  | "building"
  | "plane"
  | "mail"
  | "scan"
  | "battery"
  | "radio"
  | "sliders"
  | "scale"
  | "list-checks"
  | "bar-chart"
  | "contact"
  | "hand"
  | "wrench"
  | "link"
  | "archive"
  | "eye"
  | "map-pin"
  | "languages"
  | "waves"
  | "git-merge"
  | "pointer"
  | "power";

/** A part: a small card with an icon, its name and up to three short lines. */
export interface DiagramNode {
  id: string;
  /** Sentence case. Breaks onto two lines at most: about 15 characters a line in a card of one column, 45 in one of two. */
  label: string;
  /** What it is made with, how large it is or the rule it follows. Up to three lines: about 22 characters each in one column, 50 in two. */
  sub?: string;
  kind: NodeKind;
  icon: DiagramIcon;
  /** What the part does and how, in one or two sentences. Stands in the list on the right of the drawing. */
  detail: string;
}

/** Parts that belong together: a frame in the drawing, and an entry in the list with its parts under it. */
export interface DiagramGroup {
  id: string;
  label: string;
  /** The name on the frame in the drawing, where the whole name is too long for it. The list shows the whole one. */
  short?: string;
  /** Its place in the order things happen, a number on the frame and in the list. */
  step?: number;
  icon?: DiagramIcon;
  /** What this stage does. Stands under its name in the list. */
  text?: string;
  /** False where the parts stand on their own in the drawing, as things outside of the system do. */
  frame?: false;
  parts: DiagramNode[];
}

export interface DiagramEdge {
  from: string;
  to: string;
  /** A short verb phrase, one to four words: "asks", "writes the result to". Drawn beside lines that run up or down. */
  label?: string;
  style?: "data" | "control" | "async";
  /** An arrow at both ends: a request and its answer. */
  both?: true;
}

export interface DiagramSpec {
  id: string;
  /** "Type: scope", the question the drawing answers. */
  title: string;
  /**
   * The drawing, row by row, in three columns, like grid-template-areas in CSS: the id of a part, the same id again for a
   * part that is two or three columns wide (or two rows high), and "." for an empty place.
   */
  grid: string[];
  /**
   * For a drawing too long to scroll through: a small grid for each group, by its id, in the order they are read. A grid
   * names all parts of its group and may name parts of others that it leads to. The page then shows one group at a time.
   */
  views?: Record<string, string[]>;
  /** In the order of the list. */
  groups: DiagramGroup[];
  edges: DiagramEdge[];
  /** Names for the key where the usual ones ("Service we run", "Data store") do not suit the subject. */
  names?: Partial<Record<NodeKind | NonNullable<DiagramEdge["style"]>, string>>;
  /** One sentence under the drawing, where something has to be said about all of it. */
  caption?: string;
  /** One sentence for screen readers. */
  alt: string;
}

/** Written by scripts/layout-diagrams.ts, read by the drawing component. Coordinates are CSS px at scale 1. */
export interface DiagramLayout {
  id: string;
  width: number;
  height: number;
  nodes: Record<string, { x: number; y: number; w: number; h: number; label: string[]; sub: string[] }>;
  /** Frames, with the left end and the middle of the line their name stands on. */
  groups: Record<string, { x: number; y: number; w: number; h: number; labelX: number; labelY: number }>;
  edges: {
    from: string;
    to: string;
    points: { x: number; y: number }[];
    /** The label's box and its lines. Missing where the line has no room for it. */
    labelAt?: { x: number; y: number; w: number; h: number };
    labelLines?: string[];
  }[];
}
