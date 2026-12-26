/**
 * Sizes shared by scripts/layout-diagrams.ts, which measures the words and puts every part of a drawing in its place, and
 * by the component that draws the result. Change a value here, then run `npm run diagrams` so the committed layouts match.
 *
 * Drawings are shown at these sizes and never scaled down, so every text size here stays at or above 14 px. A container
 * without room for the drawing gets its list of parts alone.
 */

/** The face the text of a drawing is set in; the layout script measures with this file. `adjust` is its size-adjust. */
export const DIAGRAM_FONT = { family: "Site Sans", file: "client/public/fonts/site-sans.woff2", adjust: "107%" };

/** A drawing is never wider than this, so that its list has room on the right of it. */
export const DIAGRAM_WIDTH = 640;

export const DIAGRAM_METRICS = {
  /** Name of a part: size, line height, weight and the most lines. */
  label: 16, labelLine: 20, labelWeight: 600, labelLines: 2,
  /** The lines under the name, and the space above them. */
  sub: 14, subLine: 18, subWeight: 400, subLines: 3, subGap: 3,
  /** The verb beside a line, and its distance from the line. */
  edge: 14, edgeLine: 18, edgeWeight: 500, edgeGap: 7,
  /** Name of a frame. */
  group: 14, groupWeight: 600,
  /** Inside of a card: space at the sides (a person's card is round, and needs more), above and below; icon and the gap after it. */
  padX: 12, personPadX: 17, padY: 11, icon: 18, iconGap: 8,
  /** The number on a frame: diameter and the gap after it. */
  badge: 22, badgeGap: 8,
  /** Frames: space between their border and the cards, and the strip at the top that holds the name. */
  framePad: 12, frameHead: 34,
  /** Distance between two lines that run side by side, and the least width between two columns. */
  lane: 10, gutter: 36,
} as const;

/**
 * The column of explanations beside a drawing where the page is at its widest (diagram.css has its styles): enough to know
 * about how tall it comes out, so that the drawing can be made as tall. `char` is the average width of a letter.
 */
export const DIAGRAM_LIST = {
  width: 478, stage: 60, textChar: 7.5, textLine: 23, partWidth: 446, partChar: 6.95, partLine: 21, partPad: 6,
  /** The key under the drawing, and the most room that one gap between two rows gets on top of its own. */
  key: 66, most: 44,
} as const;
