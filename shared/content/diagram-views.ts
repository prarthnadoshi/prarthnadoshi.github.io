import type { DiagramGroup, DiagramSpec } from "./diagram-types";

/** The group that holds the parts from outside in a drawing of one stage. */
export const AROUND = "around";

/** One stage of a long drawing, as a drawing of its own. */
export type DiagramView = DiagramSpec & { stage: DiagramGroup };

/** The drawings of the single stages, with the lines that begin or end in the stage. The layout script and the page make them from the same spec. */
export const viewsOf = (spec: DiagramSpec): DiagramView[] =>
  Object.entries(spec.views ?? {}).map(([id, grid]) => {
    const stage = spec.groups.find((g) => g.id === id);
    if (!stage) throw new Error(`${spec.id}: there is no group "${id}" to draw`);
    const drawn = new Set(grid.flatMap((row) => row.trim().split(/\s+/)));
    const own = new Set(stage.parts.map((n) => n.id));
    const guests = spec.groups.filter((g) => g !== stage).flatMap((g) => g.parts.filter((n) => drawn.has(n.id)));
    return {
      id: `${spec.id}-${id}`,
      title: stage.label,
      grid,
      groups: [{ ...stage, frame: false }, ...(guests.length ? [{ id: AROUND, label: "Around it", frame: false as const, parts: guests.map((n) => ({ ...n, detail: "" })) }] : [])],
      edges: spec.edges.filter((e) => drawn.has(e.from) && drawn.has(e.to) && (own.has(e.from) || own.has(e.to))),
      names: spec.names,
      alt: `${stage.label}: ${stage.parts.map((n) => n.label).join(", ")}, and what they connect to.`,
      stage,
    };
  });
