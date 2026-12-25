/**
 * Sizes shared by scripts/layout-diagrams.ts, which measures labels and lays diagrams out with ELK, and by the
 * diagram component, which draws the result. Change a value here, then run `npm run diagrams` so the committed
 * layouts match.
 *
 * Both laid-out orientations are drawn at these sizes and never scaled down, so every text size here must stay at
 * or above 14 px (R59). Narrower containers get the phone stack, which is HTML.
 */

/** The face diagram text is set in; the layout script measures labels with this file. `adjust` is its size-adjust. */
export const DIAGRAM_FONT = { family: "Site Sans", file: "client/public/fonts/site-sans.woff2", adjust: "107%" };

export const DIAGRAM_METRICS = {
  /** Node name: size, line height and weight. */
  label: 16, labelLine: 20, labelWeight: 600,
  /** Node sublabel: the element's type or technology. */
  sub: 14, subLine: 18, subWeight: 400,
  /** Edge label; wider than edgeMaxLine (left to right) or edgeMaxLineDown (top to bottom), it wraps onto two lines. */
  edge: 14, edgeLine: 18, edgeWeight: 500, edgeMaxLine: 112, edgeMaxLineDown: 200,
  /** Boundary (group) label. */
  group: 14, groupLine: 18, groupWeight: 600,
  /** Node box: padding, icon size and the gap after it, gap between name and sublabel, width limits. */
  padX: 14, padY: 12, icon: 20, iconGap: 10, subGap: 2, minNodeW: 128, maxNodeW: 300,
  /** Step badge inside the node, left of the icon: diameter, numeral size and the gap after it (R62). */
  badge: 22, badgeFont: 13, badgeGap: 8,
  /** Padding around an edge label's text. */
  edgePadX: 4, edgePadY: 2,
  /** Boundary padding; the top leaves room for the boundary's label. */
  groupPadTop: 40, groupPad: 16,
  /** Spacing between nodes in a layer and between layers (R57: at least 32 and 56). */
  nodeGap: 32, layerGap: 56,
  /** Space kept around the whole drawing. */
  margin: 4,
} as const;

/** The width of a page's content on a laptop. A wider drawing would leave the page, so it is not kept. */
export const DIAGRAM_MAX_WIDTH = 1136;

/** Container widths are matched in steps of this many pixels (the CSS rules are generated per step). */
export const DIAGRAM_BUCKET_STEP = 16;

export const diagramBucket = (width: number) => Math.ceil(width / DIAGRAM_BUCKET_STEP) * DIAGRAM_BUCKET_STEP;
