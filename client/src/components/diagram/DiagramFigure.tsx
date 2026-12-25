import { useId, useMemo, useState } from "react";
import { CornerDownRight } from "lucide-react";
import type { DiagramEdge, DiagramLayout, DiagramLayouts, DiagramNode, DiagramSpec, NodeKind } from "@shared/content/diagram-types";
import { DIAGRAM_METRICS as M, diagramBucket } from "@shared/diagram-metrics";
import { diagramIcons } from "./icons";

const KIND_NAMES: Record<NodeKind, string> = {
  person: "Person",
  service: "Service we run",
  channel: "Service we run",
  store: "Data store",
  model: "AI model",
  external: "Outside system",
  device: "Device",
};

const STYLE_NAMES: Record<NonNullable<DiagramEdge["style"]>, string> = {
  data: "Sends data or requests",
  control: "Sends commands",
  async: "Queues work",
};

/** The widest drawing that leaves room beside it for the list of parts. */
const BESIDE = 740;

const ARROW = 9;
const ARROW_HALF = 4.5;

type Ids = { uid: string };

/**
 * A diagram from shared/content/diagrams: the laid-out SVG (left to right or top to bottom, whichever fits its
 * container at full size, chosen by container queries in diagram-buckets.css), a key, and a list that explains every
 * part, beside a narrow drawing and under a wide one. Pointing at a part, in either place, picks out its connections.
 * Narrow screens get a stacked list in place of the drawing (R63).
 */
export function DiagramFigure({ spec, layouts }: { spec: DiagramSpec; layouts: DiagramLayouts }) {
  const uid = useId().replace(/:/g, "");
  const [active, setActive] = useState<string | null>(null);

  const nodes = useMemo(() => new Map(spec.nodes.map((n) => [n.id, n])), [spec]);
  const outgoing = (id: string) => spec.edges.filter((e) => e.from === id);
  // The drawing a desktop shows. When it is narrow, the list of parts goes beside it instead of under it.
  const shown = layouts.wide ?? layouts.narrow;

  const drawing = (layout: DiagramLayout) => <DiagramSvg spec={spec} layout={layout} uid={uid} active={active} onHover={setActive} />;

  return (
    <figure
      className="diagram"
      data-wide-at={layouts.wide ? diagramBucket(layouts.wide.width) : undefined}
      data-narrow-at={layouts.narrow ? diagramBucket(layouts.narrow.width) : undefined}
      aria-label={spec.title}
    >
      <div className="diagram-body" data-beside={(shown && shown.width <= BESIDE) || undefined}>
        <div className="diagram-view">
          {layouts.wide && <div className="diagram-drawing diagram-wide">{drawing(layouts.wide)}</div>}
          {layouts.narrow && <div className="diagram-drawing diagram-narrow">{drawing(layouts.narrow)}</div>}
          <div className="diagram-panel">
            <Key spec={spec} />
          </div>
        </div>
        <div className="diagram-panel">
          <ul className="diagram-parts" aria-label="Parts of the system">
            {spec.nodes.map((n) => (
              <li key={n.id} className="diagram-part" data-active={active === n.id || undefined} onPointerEnter={() => setActive(n.id)} onPointerLeave={() => setActive(null)}>
                <p className="diagram-part-name">
                  <PartBadge node={n} />
                  {n.label}
                </p>
                <p className="diagram-part-detail">{n.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ul className="diagram-stack" aria-label={`${spec.title}, as a list`}>
        {spec.nodes.map((n) => (
          <li key={n.id} className="diagram-stack-item" data-kind={n.kind} data-group={n.group}>
            <details>
              <summary>
                <PartBadge node={n} />
                <span className="diagram-stack-name">
                  {n.label}
                  {n.sublabel && <span className="diagram-stack-sub">{n.sublabel}</span>}
                </span>
              </summary>
              <p className="diagram-stack-detail">{n.detail}</p>
            </details>
            <Links edges={outgoing(n.id)} nodes={nodes} />
          </li>
        ))}
      </ul>

      <figcaption className="diagram-caption">{spec.caption}</figcaption>
    </figure>
  );
}

/** The step number (when the node has one) and the node's icon, as in the drawing. */
function PartBadge({ node }: { node: DiagramNode }) {
  const Icon = diagramIcons[node.icon];
  return (
    <>
      {node.step !== undefined && (
        <span className="diagram-badge">
          <span className="sr-only">Step </span>
          {node.step}
        </span>
      )}
      <Icon className="diagram-part-icon" aria-hidden="true" />
    </>
  );
}

function Links({ edges, nodes }: { edges: DiagramEdge[]; nodes: Map<string, DiagramNode> }) {
  if (!edges.length) return null;
  return (
    <ul className="diagram-links">
      {edges.map((e) => (
        <li key={`${e.from}-${e.to}`}>
          <CornerDownRight className="diagram-links-icon" aria-hidden="true" />
          {e.label ? `${capitalize(e.label)} ` : "Connects to "}
          {nodes.get(e.to)?.label}
        </li>
      ))}
    </ul>
  );
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Key({ spec }: { spec: DiagramSpec }) {
  // Channels are drawn like the services they are, so the key shows them as one entry.
  const kinds = Array.from(new Set(spec.nodes.map((n) => (n.kind === "channel" ? "service" : n.kind))));
  const styles = Array.from(new Set(spec.edges.map((e) => e.style ?? "data")));
  const hasSteps = spec.nodes.some((n) => n.step !== undefined);
  return (
    <ul className="diagram-key" aria-label="Key">
      {kinds.map((k) => (
        <li key={k}>
          <svg className="diagram-key-swatch" viewBox="0 0 30 20" aria-hidden="true">
            <NodeShape kind={k} x={1} y={1} w={28} h={18} r={5} />
          </svg>
          {spec.names?.[k] ?? KIND_NAMES[k]}
        </li>
      ))}
      {styles.length > 1 &&
        styles.map((s) => (
          <li key={s}>
            <svg className="diagram-key-swatch" viewBox="0 0 30 20" aria-hidden="true">
              <line className="diagram-edge-line" data-style={s} x1="2" y1="10" x2="28" y2="10" />
            </svg>
            {spec.names?.[s] ?? STYLE_NAMES[s]}
          </li>
        ))}
      {hasSteps && (
        <li>
          <span className="diagram-badge" aria-hidden="true">
            1
          </span>
          Order of events
        </li>
      )}
    </ul>
  );
}

/** One shape per element type (brief 7.1.8); the key draws the same shapes. */
function NodeShape({ kind, x, y, w, h, r = 8 }: { kind: NodeKind; x: number; y: number; w: number; h: number; r?: number }) {
  const rx = kind === "person" ? h / 2 : kind === "device" ? 2 : r;
  return (
    <g className="diagram-node-shape" data-kind={kind}>
      <rect x={x} y={y} width={w} height={h} rx={rx} />
      {kind === "store" && <path d={`M${x + rx / 2} ${y + 5}H${x + w - rx / 2}`} />}
    </g>
  );
}

function DiagramSvg({
  spec,
  layout,
  uid,
  active,
  onHover,
}: Ids & { spec: DiagramSpec; layout: DiagramLayout; active: string | null; onHover: (id: string | null) => void }) {
  const t = `${uid}-${layout.orientation}`;
  return (
    <svg
      className="diagram-svg"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      width={layout.width}
      height={layout.height}
      role="img"
      aria-labelledby={`${t}-title`}
      aria-describedby={`${t}-desc`}
      data-active={active ?? undefined}
    >
      <title id={`${t}-title`}>{spec.title}</title>
      <desc id={`${t}-desc`}>{spec.alt}</desc>

      {spec.groups.map((g) => {
        const r = layout.groups[g.id];
        return (
          <g key={g.id} className="diagram-group">
            <rect className="diagram-group-box" x={r.x} y={r.y} width={r.w} height={r.h} rx={12} />
            <text className="diagram-group-label" x={r.labelX} y={r.labelY} dominantBaseline="central">
              {g.label}
            </text>
          </g>
        );
      })}

      {layout.edges.map((e, i) => {
        const style = spec.edges[i].style ?? "data";
        const linked = active !== null && (e.from === active || e.to === active);
        const { d, head } = edgeGeometry(e.points);
        return (
          <g key={i} className="diagram-edge" data-linked={linked || undefined} data-dim={(active !== null && !linked) || undefined}>
            <path className="diagram-edge-line" data-style={style} d={d} />
            <polygon className="diagram-edge-head" points={head} />
          </g>
        );
      })}

      {layout.edges.map((e, i) =>
        e.labelAt && e.labelLines ? (
          <g
            key={i}
            className="diagram-edge-label"
            data-linked={(active !== null && (e.from === active || e.to === active)) || undefined}
            data-dim={(active !== null && e.from !== active && e.to !== active) || undefined}
          >
            <rect x={e.labelAt.x} y={e.labelAt.y} width={e.labelAt.w} height={e.labelAt.h} rx={3} />
            {e.labelLines.map((line, j) => (
              <text key={j} x={e.labelAt!.x + M.edgePadX} y={e.labelAt!.y + M.edgePadY + M.edgeLine * (j + 0.5)} dominantBaseline="central">
                {line}
              </text>
            ))}
          </g>
        ) : null,
      )}

      {spec.nodes.map((n) => {
        const r = layout.nodes[n.id];
        const Icon = diagramIcons[n.icon];
        let x = r.x + M.padX;
        const cy = r.y + r.h / 2;
        const badge =
          n.step !== undefined ? (
            <g className="diagram-node-badge">
              <circle cx={x + M.badge / 2} cy={cy} r={M.badge / 2} />
              <text x={x + M.badge / 2} y={cy} textAnchor="middle" dominantBaseline="central">
                {n.step}
              </text>
            </g>
          ) : null;
        if (n.step !== undefined) x += M.badge + M.badgeGap;
        const iconX = x;
        x += M.icon + M.iconGap;
        // With a sublabel the name sits on the first line; without one it is centred in the box.
        const labelY = n.sublabel ? r.y + M.padY + M.labelLine / 2 : cy;
        return (
          <g
            key={n.id}
            className="diagram-node"
            data-active={active === n.id || undefined}
            onPointerEnter={() => onHover(n.id)}
            onPointerLeave={() => onHover(null)}
          >
            <NodeShape kind={n.kind} x={r.x} y={r.y} w={r.w} h={r.h} />
            {badge}
            <Icon className="diagram-node-icon" x={iconX} y={cy - M.icon / 2} width={M.icon} height={M.icon} aria-hidden="true" />
            <text className="diagram-node-label" x={x} y={labelY} dominantBaseline="central">
              {n.label}
            </text>
            {n.sublabel && (
              <text
                className="diagram-node-sub"
                x={x}
                y={r.y + M.padY + M.labelLine + M.subGap + M.subLine / 2}
                dominantBaseline="central"
              >
                {n.sublabel}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** The edge's path, stopped short of its end so the arrowhead's tip lands on the node's border. */
function edgeGeometry(points: { x: number; y: number }[]) {
  const pts = points.map((p) => ({ ...p }));
  const tip = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const dx = Math.sign(tip.x - prev.x);
  const dy = Math.sign(tip.y - prev.y);
  const base = { x: tip.x - dx * ARROW, y: tip.y - dy * ARROW };
  pts[pts.length - 1] = base;
  const d = "M" + pts.map((p) => `${p.x} ${p.y}`).join("L");
  const head = [
    `${tip.x},${tip.y}`,
    `${base.x - dy * ARROW_HALF},${base.y + dx * ARROW_HALF}`,
    `${base.x + dy * ARROW_HALF},${base.y - dx * ARROW_HALF}`,
  ].join(" ");
  return { d, head };
}
