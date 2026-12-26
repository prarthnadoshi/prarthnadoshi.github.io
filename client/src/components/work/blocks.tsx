import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { diagramSpecById } from "@shared/content/diagrams";
import { diagramLayouts } from "@shared/content/diagrams/layouts";
import { labEntry } from "@shared/content/lab";
import type { Block, ModelId, Passage } from "@shared/content/model";
import { visuals } from "@shared/content/visuals";
import { DiagramFigure } from "@/components/diagram/DiagramFigure";
import { Model } from "@/components/lab";
import { Figure } from "@/components/media/Figure";
import { LinkList, unbroken } from "@/components/site/parts";
import { Viz } from "@/components/viz/Viz";
import { VizStage } from "@/components/viz/VizStage";
import { useReading } from "@/hooks/use-reading";
import { cn } from "@/lib/utils";

/** The pieces a project page is made of (shared/content/model.ts, Block). */
type Of<K extends Block["kind"]> = Extract<Block, { kind: K }>;

/** A request as it was sent. What tells it apart from others like it, at its end, stands out. */
function Request({ text }: { text: string }) {
  const end = text.lastIndexOf("/") + 1;
  return (
    <code className="whitespace-nowrap font-sans font-semibold text-ink">
      {text.slice(0, end)}
      <span className="rounded bg-accent-soft px-1 py-px">{text.slice(end)}</span>
    </code>
  );
}

const Rich = ({ text }: { text: string }) => (
  <>
    {text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) =>
      part.startsWith("`") ? <Request key={i} text={part.slice(1, -1)} /> : part.startsWith("**") ? <strong key={i} className="font-semibold text-ink">{unbroken(part.slice(2, -2))}</strong> : unbroken(part),
    )}
  </>
);

const Points = ({ of, className }: { of: string[]; className?: string }) => (
  <ul className={cn("list-disc pl-5 marker:text-accent", className ?? "space-y-1.5")}>
    {of.map((p) => (
      <li key={p}>
        <Rich text={p} />
      </li>
    ))}
  </ul>
);

/** Paragraphs and lists. What ends in a colon stays close to what it leads to. */
export function Passages({ text, className }: { text: Passage[]; className?: string }) {
  return (
    <div className={cn("text-quiet", className)}>
      {text.map((p, i) => {
        const before = text[i - 1];
        const gap = i > 0 && (typeof before === "string" && before.endsWith(":") ? "mt-2.5" : "mt-4");
        return typeof p === "string" ? (
          <p key={p} className={cn(gap)}>
            <Rich text={p} />
          </p>
        ) : (
          <div key={p[0]} className={cn(gap)}>
            <Points of={p} />
          </div>
        );
      })}
    </div>
  );
}

const Group = ({ children }: { children: string }) => <h3 className="mb-5 text-title">{children}</h3>;

function Parts({ parts, numbered, first = 1, narrow }: Of<"parts"> & { narrow?: boolean }) {
  const List = numbered ? "ol" : "ul";
  return (
    <List start={numbered && first > 1 ? first : undefined} className={cn("cells", !narrow && "lg:grid-cols-2")}>
      {parts.map((p, i) => (
        <li key={p.title} className={cn(!narrow && (p.wide || (parts.length % 2 === 1 && i === parts.length - 1 && !parts.some((o) => o.wide))) && "lg:col-span-2")}>
          <h3 className="flex items-baseline gap-3 text-h3">
            {numbered && <span className="tabular flex-none text-accent">{first + i}</span>}
            <span>{unbroken(p.title)}</span>
          </h3>
          {p.text.length > 0 && <Passages text={p.text} className="mt-3" />}
          {p.inner && (
            <ul className={cn("mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2", p.inner.length > 2 && "xl:grid-cols-4")}>
              {p.inner.map((q) => (
                <li key={q.title} className="border-t border-rule pt-4">
                  <h4 className="font-semibold">{unbroken(q.title)}</h4>
                  <Passages text={q.text} className="mt-1.5 text-[1rem] leading-normal" />
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </List>
  );
}

/** How many cells stand in a row, so that no row has a hole: 5 as 3 and 2, 7 as 4 and 3. */
const spans: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-2 xl:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-6 sm:max-lg:[&>:last-child]:col-span-2 lg:[&>*]:col-span-2 lg:[&>:nth-last-child(-n+2)]:col-span-3",
  6: "sm:grid-cols-2 lg:grid-cols-3",
  7: "sm:grid-cols-2 lg:grid-cols-12 sm:max-lg:[&>:last-child]:col-span-2 lg:[&>*]:col-span-3 lg:[&>:nth-last-child(-n+3)]:col-span-4",
  8: "sm:grid-cols-2 lg:grid-cols-4",
  9: "sm:grid-cols-2 lg:grid-cols-3 sm:max-lg:[&>:last-child]:col-span-2",
};

/** Measured results in one box: the number first, then what it counts and, where there is more to say, how. */
function Numbers({ results }: Of<"results">) {
  const long = results.some((r) => r.value.length > (results.length > 3 ? 9 : 12));
  return (
    <dl className={cn("cells tinted labels", spans[results.length])}>
      {results.map((r) => (
        <div key={r.label} className="flex flex-col">
          <dt className="order-2 mt-2 font-semibold leading-snug">{r.label}</dt>
          <dd className={cn("order-1 font-serif font-semibold leading-[1.1] tracking-[-0.02em] text-accent", long ? "text-title" : "text-h2")}>
            {r.before && <span className="mr-2 font-sans text-small font-normal tracking-normal text-quiet">{r.before}</span>}{" "}
            <span className={cn(r.value.length <= 14 && "whitespace-nowrap")}>{r.value}</span>
          </dd>
          {r.context && <dd className="order-3 mt-1.5 text-small text-quiet">{r.context}</dd>}
        </div>
      ))}
    </dl>
  );
}

function Facts({ rows }: Of<"facts">) {
  return (
    <dl className={cn("cells", spans[rows.length])}>
      {rows.map((r) => (
        <div key={r.name}>
          <dt className="text-small font-semibold text-accent">{r.name}</dt>
          <dd className="mt-1">{unbroken(r.text)}</dd>
        </div>
      ))}
    </dl>
  );
}

function Order({ items }: Of<"order">) {
  return (
    <ol className={cn("cells", spans[items.length])}>
      {items.map((t, i) => (
        <li key={t} className="flex items-baseline gap-3">
          <span className="tabular flex-none font-serif text-title leading-none text-accent">{i + 1}</span>
          <span>{unbroken(t)}</span>
        </li>
      ))}
    </ol>
  );
}

function Flow({ steps }: Of<"flow">) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-2.5">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className="rounded-full border border-rule bg-bench px-3.5 py-1.5 font-semibold leading-snug">{s}</span>
          {i < steps.length - 1 && <ArrowRight className="h-4 w-4 flex-none text-accent" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}

/**
 * A table in a box. On narrow windows a row of sentences becomes a block. A row of numbers stays a row, and on a phone one
 * with more than two numbers holds them under its name, each over what it counts.
 */
function Table({ heads, rows, numbers = false }: Of<"table">) {
  const stacks = (classes: string) => !numbers && classes;
  const long = numbers && heads.length > 3;
  const folds = (classes: string) => long && classes;
  const side = "border-l border-rule";
  return (
    <div className="overflow-hidden rounded-xl border border-rule">
      <table className={cn("w-full border-collapse text-left", stacks("max-lg:block"), folds("max-sm:block"))}>
        <thead className={cn("bg-bench", stacks("max-lg:sr-only"), folds("max-sm:sr-only"))}>
          <tr>
            {heads.map((h, i) => (
              <th key={h} scope="col" className={cn("px-4 py-3.5 text-small font-semibold text-accent md:px-7", i > 0 && side)}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={cn(stacks("max-lg:block"), folds("max-sm:block"))}>
          {rows.map(([name, ...cells]) => (
            <tr key={name} className={cn("border-t border-rule", numbers ? "align-baseline" : "align-top", stacks("max-lg:block max-lg:px-5 max-lg:py-5 max-lg:first:border-t-0"), folds("max-sm:grid max-sm:grid-cols-[auto_auto_1fr] max-sm:gap-x-5 max-sm:gap-y-2.5 max-sm:px-5 max-sm:py-5 max-sm:first:border-t-0"))}>
              <th scope="row" className={cn("px-4 py-4 font-semibold leading-snug md:px-7", stacks("lg:w-[32%] max-lg:block max-lg:p-0"), folds("max-sm:col-span-3 max-sm:p-0"))}>
                {name}
              </th>
              {cells.map((cell, i) => (
                <td key={heads[i + 1]} className={cn("px-4 py-4 text-quiet md:px-7", side, stacks("lg:w-[34%] max-lg:block max-lg:border-l-0 max-lg:p-0 max-lg:pt-3"), folds("max-sm:border-l-0 max-sm:p-0"))}>
                  {numbers ? (
                    cell ? (
                      <>
                        <span className={cn("tabular whitespace-nowrap font-serif text-h3 font-semibold", heads[i + 1] !== "Before" && "text-accent")}>{cell}</span>
                        {long && (
                          <span aria-hidden="true" className="block text-small leading-snug sm:hidden">
                            {heads[i + 1]}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="sr-only">Not measured</span>
                    )
                  ) : (
                    <>
                      <span aria-hidden="true" className="block text-small font-semibold text-accent lg:hidden">
                        {heads[i + 1]}
                      </span>
                      {cell}
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Changes({ changes }: Of<"changes">) {
  return (
    <dl className="cells md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.5fr)]">
      {changes.map((c) => {
        const same = c.before === c.after;
        return (
          <div key={c.name}>
            <dt className="font-semibold">{c.name}</dt>
            <dd className={cn("mt-1", same ? "text-quiet" : "text-quiet line-through decoration-2")}>{c.before}</dd>
            {!same && <dd className="mt-1 inline-block rounded-md bg-accent-soft px-2 font-semibold">{c.after}</dd>}
          </div>
        );
      })}
    </dl>
  );
}

/**
 * The stages of a process beside a card that stays in sight and acts out the one being read or pointed at, as on the Work
 * page. Phones show each drawing above its own stage.
 */
function Stages({ steps }: Of<"steps">) {
  const list = useRef<HTMLOListElement>(null);
  const reading = useReading(list) ?? 0;
  const [pointed, setPointed] = useState<number | null>(null);
  const at = pointed ?? Math.min(reading, steps.length - 1);
  return (
    <div className="grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <ol ref={list} className="field-list" onPointerLeave={() => setPointed(null)}>
        {steps.map((s, i) => (
          <li key={s.title} data-read="" data-active={i === at || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(i)} className="work-row ruled relative py-7">
            <Viz slug={s.scene} className="mb-5 lg:hidden" />
            <h3 className="stage-name flex items-baseline gap-3 text-h3">
              <span className="tabular flex-none text-accent">{i + 1}</span>
              <span>{unbroken(s.title)}</span>
            </h3>
            <Passages text={s.text} className="mt-3" />
          </li>
        ))}
      </ol>
      <div className="max-lg:hidden">
        <div className="sticky top-[calc(var(--header)+0.75rem)]">
          {/* Narrower in a low window, so that the words under it stay in sight. */}
          <VizStage slug={steps[at].scene} className="max-w-[max(26rem,calc((100svh-15rem)*2))]" />
          {/* The stage on the left says the same name, in the same color. */}
          <p className="mt-4 flex items-baseline gap-3 text-h3 font-semibold text-accent">
            <span className="tabular flex-none">{at + 1}</span>
            <span>{unbroken(steps[at].title)}</span>
          </p>
          <p className="mt-1 text-quiet">{visuals[steps[at].scene].note}</p>
        </div>
      </div>
    </div>
  );
}

/** The idea of the project, running in the page. */
function LiveModel({ model, id, bare = false }: { model: ModelId; id?: string; bare?: boolean }) {
  const { title, text } = labEntry(model)!;
  return (
    <div id={id ?? `model-${model}`}>
      {!bare && (
        <div className="mb-7">
          <Group>{title}</Group>
          <p className="text-quiet">{text[1]}</p>
        </div>
      )}
      <Model id={model} />
    </div>
  );
}

/** Photos and drawings of the work: the first one narrower than the second, so that both stand about as tall. */
function Figures({ figures: of }: Of<"figures">) {
  return (
    <div id="bench">
      <Group>{of.title}</Group>
      <Passages text={[of.text]} className="mb-7" />
      <div className="grid gap-x-8 gap-y-9 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {of.figures.map((f) => (
          <Figure key={f.base} figure={f} photo sizes="(min-width: 1280px) 640px, (min-width: 1024px) 56vw, 92vw" />
        ))}
      </div>
    </div>
  );
}

/** Whether a block ends in a colon, so that the next one belongs right under it. */
function leadsOn(b: Block) {
  const last = b.kind === "text" ? b.text[b.text.length - 1] : undefined;
  return typeof last === "string" && last.endsWith(":");
}

/** `narrow`: in half of the column, where the parts of a box stand one below the other. */
export function Blocks({ of, narrow }: { of: Block[]; narrow?: boolean }) {
  return (
    <>
      {of.map((b, i) => (
        <div key={i} className={cn(i > 0 && (!leadsOn(of[i - 1]) ? "mt-9 md:mt-11" : b.kind === "points" ? "mt-3" : "mt-5"))}>
          <Piece block={b} narrow={narrow} />
        </div>
      ))}
    </>
  );
}

function Piece({ block: b, narrow }: { block: Block; narrow?: boolean }) {
  switch (b.kind) {
    case "text":
      return (
        <div>
          {b.title && <Group>{b.title}</Group>}
          <Passages text={b.text} />
        </div>
      );
    case "parts":
      return (
        <div>
          {b.title && <Group>{b.title}</Group>}
          <Parts {...b} narrow={narrow} />
        </div>
      );
    case "facts":
      return <Facts {...b} />;
    case "order":
      return <Order {...b} />;
    case "flow":
      return <Flow {...b} />;
    case "points":
      return <Points of={b.points} className="gap-x-14 space-y-2.5 text-quiet md:columns-2 [&>li]:break-inside-avoid" />;
    case "table":
      return <Table {...b} />;
    case "results":
      return <Numbers {...b} />;
    case "changes":
      return <Changes {...b} />;
    case "steps":
      return <Stages {...b} />;
    case "model":
      return <LiveModel {...b} />;
    case "diagram":
      return (
        <div id="diagram">
          {b.title && <Group>{b.title}</Group>}
          <DiagramFigure spec={diagramSpecById(b.diagram)!} layout={diagramLayouts[b.diagram]} />
        </div>
      );
    case "figures":
      return <Figures {...b} />;
    case "sources":
      return (
        <p className="text-small text-quiet">
          Sources: <LinkList links={b.links} />
        </p>
      );
    case "beside":
      return (
        <div>
          {b.title && <Group>{b.title}</Group>}
          <div className="grid gap-x-14 gap-y-10 lg:grid-cols-2">
            {b.sides.map((side, i) => (
              <div key={i} className="min-w-0">
                {side.title && <Group>{side.title}</Group>}
                <Blocks of={side.blocks} narrow />
              </div>
            ))}
          </div>
        </div>
      );
  }
}
