import { type CSSProperties, type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CornerDownRight, Workflow } from "lucide-react";
import type { DiagramEdge, DiagramIcon, DiagramLayout, DiagramNode, DiagramSpec, NodeKind } from "@shared/content/diagram-types";
import { AROUND, viewsOf } from "@shared/content/diagram-views";
import { DIAGRAM_METRICS as M } from "@shared/diagram-metrics";
import { diagramIcons } from "./icons";
import { unbroken } from "@/components/site/parts";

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

const ARROW = 9;
const ARROW_HALF = 4.5;
/** Radius of a bend, so that a bend and a crossing look different. */
const BEND = 6;

type Point = { x: number; y: number };

/** What is marked, and how to change it: pointing marks for the moment, a click or a tap until the next one. */
type Marks = {
  active: string | null;
  near: Set<string>;
  /** Parts from outside of the stage that is drawn. */
  guests: Set<string>;
  point: (id: string | null) => void;
  pick: (id: string) => void;
};

/**
 * A drawing from shared/content/diagrams with its explanations: the parts, frames and lines on the left at full size, and
 * on the right one column with every stage and every part of it. Pointing at a part, in either place, marks it, its lines
 * and what it is connected to. A container without room for both (diagram.css) shows the column alone, with everything the
 * drawing says.
 *
 * A drawing with `views` is too long to scroll through: its stages stand in a row, and the chosen one is drawn below.
 */
export function DiagramFigure({ spec, layouts }: { spec: DiagramSpec; layouts: Record<string, DiagramLayout> }) {
  const whole = <Figure key={spec.id} spec={spec} layout={layouts[spec.id]} />;
  return spec.views ? <Stages key={spec.id} spec={spec} layouts={layouts} whole={whole} /> : whole;
}

/** The stages as buttons, and the chosen one with its explanations. Without scripts and on paper the whole drawing stands here. */
function Stages({ spec, layouts, whole }: { spec: DiagramSpec; layouts: Record<string, DiagramLayout>; whole: ReactNode }) {
  const views = useMemo(() => viewsOf(spec), [spec]);
  const [at, setAt] = useState(0);
  const [all, setAll] = useState(false);
  const view = views[at];
  const after = (at + 1) % views.length;
  const go = (i: number) => (setAt(i), setAll(false));
  const top = useRef<HTMLDivElement>(null);
  // The button is a new one in every stage: the keyboard stays on it.
  const onward = useRef(false);
  const next = () => {
    onward.current = true;
    go(after);
    // From the end of a long stage to the beginning of the next one.
    if (top.current!.getBoundingClientRect().bottom < 120) top.current!.scrollIntoView();
  };
  const open = (part: string) => go(views.findIndex((v) => v.stage.parts.some((n) => n.id === part)));
  const stops = (steps: boolean) =>
    views.map(
      ({ stage: g }, i) =>
        (g.step !== undefined) === steps && (
          <li key={g.id}>
            <button type="button" className="diagram-stop" aria-pressed={!all && at === i} onClick={() => go(i)}>
              {steps ? <span className="diagram-badge">{g.step}</span> : <PartIcon icon={g.icon ?? g.parts[0].icon} />}
              {steps ? (g.short ?? g.label) : g.label}
            </button>
          </li>
        ),
    );
  const steps = views.filter((v) => v.stage.step !== undefined).length;
  return (
    <div className="diagram-stages" data-all={all || undefined}>
      <div ref={top} className="diagram-stops" role="group" aria-label="Stages of the drawing">
        <div className="diagram-row">
          <p>Click a {steps ? "step" : "part"} to look inside.</p>
          <button type="button" className="diagram-stop diagram-switch" aria-pressed={all} onClick={() => setAll(!all)}>
            <Workflow className="diagram-icon" aria-hidden="true" />
            Whole diagram
          </button>
        </div>
        {steps > 0 && <ol style={{ "--steps": steps } as CSSProperties}>{stops(true)}</ol>}
        {steps < views.length && <ul className="diagram-row">{stops(false)}</ul>}
      </div>
      {!all && (
        <div className="diagram-chosen">
          <Figure key={view.id} spec={view} layout={layouts[view.id]} of={spec} open={open}>
            <button type="button" className="lab-step" ref={(el) => onward.current && el && (el.focus({ preventScroll: true }), (onward.current = false))} onClick={next}>
              {after ? `Next: ${views[after].stage.short ?? views[after].stage.label}` : steps ? "Back to step 1" : "Back to the start"}
              <ArrowRight aria-hidden="true" />
            </button>
          </Figure>
        </div>
      )}
      <div className="diagram-whole">{whole}</div>
    </div>
  );
}

/** `of`: the whole drawing, where this one is a stage of it. `open` leads to the stage of a part from outside. */
function Figure({ spec, layout, of = spec, open, children }: { spec: DiagramSpec; layout: DiagramLayout; of?: DiagramSpec; open?: (part: string) => void; children?: ReactNode }) {
  const [pointed, setPointed] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const active = pointed ?? picked;
  const nodes = useMemo(() => new Map(spec.groups.flatMap((g) => g.parts.map((n) => [n.id, n] as const))), [spec]);
  const near = useMemo(() => new Set(spec.edges.flatMap((e) => (e.from === active ? [e.to] : e.to === active ? [e.from] : []))), [spec, active]);
  const guests = useMemo(() => new Set(spec.groups.find((g) => g.id === AROUND)?.parts.map((n) => n.id)), [spec]);
  const marks: Marks = { active, near, guests, point: setPointed, pick: (id) => (guests.has(id) ? open!(id) : setPicked((p) => (p === id ? null : id))) };
  return (
    <figure className="diagram" aria-label={spec.title}>
      <div className="diagram-body">
        <div className="diagram-view" style={{ "--drawn": `${layout.height}px` } as CSSProperties}>
          <Drawing spec={spec} layout={layout} nodes={nodes} marks={marks} />
          <Key spec={spec} />
        </div>
        <div>
          <Explanations spec={spec} layout={layout} of={of} marks={marks} picked={picked} />
          {children}
        </div>
      </div>
      {spec.caption && <figcaption className="diagram-caption">{spec.caption}</figcaption>}
    </figure>
  );
}

const PartIcon = ({ icon }: { icon: DiagramIcon }) => {
  const Icon = diagramIcons[icon];
  return <Icon className="diagram-icon" aria-hidden="true" />;
};

/** Where the groups stand one under the other in the order of the list: the top of each one. */
function stackedTops(spec: DiagramSpec, layout: DiagramLayout): number[] | null {
  const bands = spec.groups.map((g) => {
    const boxes = layout.groups[g.id] ? [layout.groups[g.id]] : g.parts.map((n) => layout.nodes[n.id]);
    return { top: Math.min(...boxes.map((b) => b.y)), end: Math.max(...boxes.map((b) => b.y + b.h)) };
  });
  return bands.every((b, i) => !i || b.top > bands[i - 1].end) ? bands.map((b) => b.top) : null;
}

/** The column on the right. The parts are one stop for the Tab key, and the arrow keys go from part to part. */
function Explanations({ spec, layout, of, marks, picked }: { spec: DiagramSpec; layout: DiagramLayout; of: DiagramSpec; marks: Marks; picked: string | null }) {
  const stage = of !== spec;
  const nodes = useMemo(() => new Map(of.groups.flatMap((g) => g.parts.map((n) => [n.id, n] as const))), [of]);
  const tops = useMemo(() => (stage ? null : stackedTops(spec, layout)), [stage, spec, layout]);
  // Where a part leads outside of the drawing of its stage, the column says so.
  const said = useMemo(() => new Set(layout.edges.map((e) => `${e.from} ${e.to}`)), [layout]);
  const list = useRef<HTMLOListElement>(null);
  const [stop, setStop] = useState(spec.groups[0].parts[0].id);
  // Each explanation starts level with its frame, or after the one above it where that one is longer.
  useEffect(() => {
    if (!tops) return;
    const el = list.current!;
    const stages = Array.from(el.children) as HTMLElement[];
    const place = () => {
      const beside = getComputedStyle(el).display === "flex";
      let end = 0;
      stages.map((s) => s.getBoundingClientRect().height).forEach((h, i) => {
        const top = Math.max(end, tops[i]);
        stages[i].style.marginTop = beside ? `${top - end}px` : "";
        end = top + h;
      });
    };
    const watch = new ResizeObserver(place);
    stages.forEach((s) => watch.observe(s));
    return () => watch.disconnect();
  }, [tops]);
  const move = (e: KeyboardEvent) => {
    const all = Array.from(list.current!.querySelectorAll<HTMLButtonElement>("button"));
    const at = all.indexOf(e.target as HTMLButtonElement);
    const to = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    all[Math.min(Math.max(to, 0), all.length - 1)].focus();
  };
  return (
    <ol ref={list} className="diagram-list" data-stacked={tops !== null || undefined} onKeyDown={move}>
      {spec.groups.filter((g) => g.id !== AROUND).map((g) => (
        <li key={g.id} className="diagram-stage">
          <p className="diagram-stage-name">
            {g.step !== undefined && <span className="diagram-badge">{g.step}</span>}
            {g.icon && <PartIcon icon={g.icon} />}
            <span>{g.label}</span>
          </p>
          {g.text && <p className="diagram-stage-text">{unbroken(g.text)}</p>}
          <ul>
            {g.parts.map((n) => (
              <li
                key={n.id}
                className="diagram-part"
                style={{ "--card": `${layout.nodes[n.id].y}px` } as CSSProperties}
                data-active={marks.active === n.id || undefined}
                data-near={marks.near.has(n.id) || undefined}
                onPointerEnter={(e) => e.pointerType === "mouse" && marks.point(n.id)}
                onPointerLeave={() => marks.point(null)}
                onClick={() => marks.pick(n.id)}
              >
                <PartIcon icon={n.icon} />
                <p>
                  <button type="button" tabIndex={stop === n.id ? 0 : -1} aria-pressed={picked === n.id} onFocus={(e) => (setStop(n.id), e.target.matches(":focus-visible") && marks.point(n.id))} onBlur={() => marks.point(null)}>
                    {n.label}
                  </button>
                  {n.sub && <span className="diagram-more diagram-part-sub"> {n.sub}</span>} <span className="diagram-part-text">{n.detail && unbroken(n.detail)}</span>
                </p>
                <Links edges={of.edges.filter((e) => e.from === n.id && said.has(`${e.from} ${e.to}`))} nodes={nodes} drawn />
                <Links edges={of.edges.filter((e) => e.from === n.id && !said.has(`${e.from} ${e.to}`))} nodes={nodes} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function Links({ edges, nodes, drawn = false }: { edges: DiagramEdge[]; nodes: Map<string, DiagramNode>; drawn?: boolean }) {
  if (!edges.length) return null;
  return (
    <ul className={drawn ? "diagram-more diagram-links" : "diagram-links"}>
      {edges.map((e) => (
        <li key={e.to}>
          <CornerDownRight aria-hidden="true" />
          <span>
            {e.label ?? "to"} <b>{nodes.get(e.to)!.label}</b>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Key({ spec }: { spec: DiagramSpec }) {
  // Channels are drawn like the services they are, so the key shows them as one entry.
  const drawn = new Set<NodeKind>(spec.groups.flatMap((g) => g.parts.map((n) => (n.kind === "channel" ? "service" : n.kind))));
  const kinds = (Object.keys(KIND_NAMES) as NodeKind[]).filter((k) => drawn.has(k));
  const styles = (Object.keys(STYLE_NAMES) as NonNullable<DiagramEdge["style"]>[]).filter((s) => spec.edges.some((e) => (e.style ?? "data") === s));
  return (
    <ul className="diagram-key" aria-label="Key">
      {kinds.map((k) => (
        <li key={k}>
          <svg className="diagram-key-swatch" viewBox="0 0 30 20" aria-hidden="true">
            <Shape kind={k} x={1} y={1} w={28} h={18} r={5} />
          </svg>
          {spec.names?.[k] ?? KIND_NAMES[k]}
        </li>
      ))}
      {styles.length > 1 &&
        styles.map((s) => (
          <li key={s}>
            <svg className="diagram-key-swatch" viewBox="0 0 30 20" aria-hidden="true">
              <line className="diagram-line" data-style={s} x1="2" y1="10" x2="28" y2="10" />
            </svg>
            {spec.names?.[s] ?? STYLE_NAMES[s]}
          </li>
        ))}
    </ul>
  );
}

/** One shape for each kind of part; the key draws the same shapes. */
function Shape({ kind, x, y, w, h, r = 8 }: { kind: NodeKind; x: number; y: number; w: number; h: number; r?: number }) {
  const rx = kind === "person" ? Math.min(h / 2, 24) : kind === "device" ? 2 : r;
  return (
    <g className="diagram-shape" data-kind={kind}>
      <rect x={x} y={y} width={w} height={h} rx={rx} />
      {kind === "store" && <path d={`M${x + rx / 2} ${y + 5}H${x + w - rx / 2}`} />}
    </g>
  );
}

function Drawing({ spec, layout, nodes, marks }: { spec: DiagramSpec; layout: DiagramLayout; nodes: Map<string, DiagramNode>; marks: Marks }) {
  const svg = useRef<SVGSVGElement>(null);
  const { active, near } = marks;

  // A line draws itself when the card it starts from comes into view for the first time. Without scripts, or with motion
  // off, all of them stand there.
  useEffect(() => {
    const el = svg.current!;
    if (document.documentElement.dataset.motion !== "on") return;
    const ids = Array.from(nodes.keys());
    const cards = Array.from(el.querySelectorAll(".diagram-node"));
    const lines = el.querySelectorAll(".diagram-edge");
    const watch = new IntersectionObserver(
      (seen) =>
        seen.forEach((s) => {
          if (!s.isIntersecting) return;
          watch.unobserve(s.target);
          const id = ids[cards.indexOf(s.target)];
          layout.edges.forEach((e, i) => e.from === id && lines[i].setAttribute("data-drawn", ""));
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    el.setAttribute("data-draws", "");
    cards.forEach((c) => watch.observe(c));
    return () => {
      watch.disconnect();
      el.removeAttribute("data-draws");
    };
  }, [layout, nodes]);

  return (
    <svg ref={svg} className="diagram-svg" viewBox={`0 0 ${layout.width} ${layout.height}`} width={layout.width} height={layout.height} role="img" aria-label={spec.alt} data-marked={active !== null || undefined}>
      {spec.groups.map((g) => {
        const r = layout.groups[g.id];
        if (!r) return null;
        const name = r.labelX + (g.step === undefined ? 0 : M.badge + M.badgeGap);
        return (
          <g key={g.id}>
            <rect className="diagram-frame" x={r.x} y={r.y} width={r.w} height={r.h} rx={12} />
            {g.step !== undefined && (
              <g className="diagram-number">
                <circle cx={r.labelX + M.badge / 2} cy={r.labelY} r={M.badge / 2} />
                <text x={r.labelX + M.badge / 2} y={r.labelY} textAnchor="middle" dominantBaseline="central">
                  {g.step}
                </text>
              </g>
            )}
            <text className="diagram-frame-name" x={name} y={r.labelY} dominantBaseline="central">
              {g.short ?? g.label}
            </text>
          </g>
        );
      })}

      {layout.edges.map((e, i) => {
        const { style = "data", both } = spec.edges[i];
        const { d, heads } = trace(e.points, both);
        const at = e.labelAt;
        return (
          <g key={i} className="diagram-edge" data-way={direction(e.points)} data-linked={e.from === active || e.to === active || undefined}>
            <path className="diagram-line" data-style={style} d={d} />
            {heads.map((h) => (
              <polygon key={h} className="diagram-head" points={h} />
            ))}
            {at &&
              e.labelLines!.map((line, j) => (
                <text key={line} className="diagram-verb" x={at.x} y={at.y + M.edgeLine * (j + 0.5)} dominantBaseline="central">
                  {line}
                </text>
              ))}
          </g>
        );
      })}

      {Array.from(nodes.values(), (n) => {
        const { label, sub, ...r } = layout.nodes[n.id];
        const Icon = diagramIcons[n.icon];
        const x = r.x + (n.kind === "person" ? M.personPadX : M.padX);
        // The words stand in the middle of the card's height.
        const top = r.y + (r.h - label.length * M.labelLine - (sub.length ? M.subGap + sub.length * M.subLine : 0)) / 2;
        const below = top + label.length * M.labelLine + M.subGap;
        return (
          <g
            key={n.id}
            className="diagram-node"
            data-active={active === n.id || undefined}
            data-near={near.has(n.id) || undefined}
            data-guest={marks.guests.has(n.id) || undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && marks.point(n.id)}
            onPointerLeave={() => marks.point(null)}
            onClick={() => marks.pick(n.id)}
          >
            <Shape kind={n.kind} {...r} />
            <Icon className="diagram-node-icon" x={x} y={top + (M.labelLine - M.icon) / 2} width={M.icon} height={M.icon} aria-hidden="true" />
            {label.map((line, i) => (
              <text key={i} className="diagram-node-name" x={x + M.icon + M.iconGap} y={top + M.labelLine * (i + 0.5)} dominantBaseline="central">
                {line}
              </text>
            ))}
            {sub.map((line, i) => (
              <text key={i} className="diagram-node-sub" x={x} y={below + M.subLine * (i + 0.5)} dominantBaseline="central">
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

const toward = (a: Point, b: Point) => ({ x: Math.sign(b.x - a.x), y: Math.sign(b.y - a.y) });

/** Where a line leads to on the whole, which is the way it draws itself. */
function direction(points: Point[]) {
  const [a, b] = [points[0], points[points.length - 1]];
  return Math.abs(b.x - a.x) > Math.abs(b.y - a.y) ? (b.x > a.x ? "right" : "left") : b.y > a.y ? "down" : "up";
}

/** A line with round bends, stopped short of its end so that the arrow's tip lands on the card's border. */
function trace(points: Point[], both = false) {
  const p = points.map((q) => ({ ...q }));
  const heads: string[] = [];
  const cap = (tip: Point, before: Point) => {
    const { x, y } = toward(before, tip);
    const base = { x: tip.x - x * ARROW, y: tip.y - y * ARROW };
    heads.push(`${tip.x},${tip.y} ${base.x - y * ARROW_HALF},${base.y + x * ARROW_HALF} ${base.x + y * ARROW_HALF},${base.y - x * ARROW_HALF}`);
    return base;
  };
  const end = cap(p[p.length - 1], p[p.length - 2]);
  const start = both ? cap(p[0], p[1]) : p[0];
  p[p.length - 1] = end;
  p[0] = start;
  let d = `M${p[0].x} ${p[0].y}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]];
    const r = Math.min(BEND, (Math.abs(a.x - b.x) + Math.abs(a.y - b.y)) / 2, (Math.abs(c.x - b.x) + Math.abs(c.y - b.y)) / 2);
    const [from, to] = [toward(b, a), toward(b, c)];
    d += `L${b.x + from.x * r} ${b.y + from.y * r}Q${b.x} ${b.y} ${b.x + to.x * r} ${b.y + to.y * r}`;
  }
  return { d: `${d}L${end.x} ${end.y}`, heads };
}
