import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { areaNames, type Area } from "@shared/content/model";
import { inWords } from "@shared/content/words";
import { areaIntros, splitTitle, work } from "@shared/content/work";
import { Container } from "@/components/site/parts";
import { Viz } from "@/components/viz/Viz";
import { VizStage } from "@/components/viz/VizStage";
import { useReading } from "@/hooks/use-reading";
import { withTransition } from "@/lib/motion";
import { AppLink } from "@/lib/nav";

const all = inWords(work.length).toLowerCase();
const inArea = (area: Area) => work.filter((p) => p.area === area);

/**
 * Every project, grouped by field, beside a stage that shows the one being read or pointed at. Each field has an anchor
 * (/work#power), and the buttons leave one field on the page. Phones show each visual under its own project.
 */
export default function WorkPage() {
  const [only, setOnly] = useState<Area | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const areas = areaIntros.filter(({ area }) => !only || only === area);
  const shown = areas.flatMap(({ area }) => inArea(area));
  const reading = useReading(list, only ?? "all");
  const active = shown.find((p) => p.slug === pointed) ?? shown[Math.min(reading ?? 0, shown.length - 1)];
  const show = (area: Area | null) =>
    withTransition(
      () =>
        flushSync(() => {
          setPointed(null);
          setOnly(area);
        }),
      "filtering",
    );
  return (
    <Container className="pb-20 pt-10 md:pb-28 md:pt-14">
      <h1 className="text-h1">{inWords(work.length)} projects</h1>
      <p className="mt-5 max-w-[44rem] text-lead">From agents that run business software to the converters that feed AI processors. Every page starts with the result and the technical details, then shows the decisions, the tests and what is still open.</p>
      <div role="group" aria-label="Show projects from" className="mt-7 flex flex-wrap gap-2">
        {[null, ...areaIntros.map(({ area }) => area)].map((area) => (
          <button key={area ?? "all"} type="button" aria-pressed={only === area} onClick={() => show(area)} className="filter-button">
            {area ? areaNames[area] : `All ${all}`}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {only ? `Showing ${inWords(shown.length).toLowerCase()} projects from ${areaNames[only]}` : ""}
      </p>
      <div className="mt-12 grid gap-x-16 md:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
        <div ref={list} onPointerLeave={() => setPointed(null)}>
          {areas.map(({ area, text }) => (
            <section key={area} id={area} aria-labelledby={`${area}-title`} className="pb-16 last:pb-0">
              <h2 id={`${area}-title`} className="text-h2">
                {areaNames[area]}
              </h2>
              <p className="mt-3 max-w-text text-quiet">{text}</p>
              <ul className="mt-6">
                {inArea(area).map((p) => {
                  const [name, rest] = splitTitle(p.title);
                  return (
                    <li
                      key={p.slug}
                      data-read=""
                      data-active={active.slug === p.slug || undefined}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(p.slug)}
                      onFocus={() => setPointed(p.slug)}
                      className="work-row group ruled relative py-6"
                    >
                      <Viz slug={p.slug} className="mb-5 lg:hidden" />
                      <h3 className="text-h3">
                        <AppLink href={`/work/${p.slug}`} className="title-link after:absolute after:inset-0 after:content-['']">
                          {name}
                        </AppLink>
                      </h3>
                      <p className="mt-1">{rest}</p>
                      <p className="mt-2 text-small text-quiet">
                        {p.org}. {p.facts.status}.
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        <div className="max-lg:hidden">
          <div className="sticky top-24">
            <VizStage slug={active.slug} />
            {/* The row on the left says the same name, in the same color. */}
            <p className="mt-4 text-h3 font-semibold text-accent">{splitTitle(active.title)[0]}</p>
            <p className="mt-1 max-w-[44rem]">{active.result}</p>
          </div>
        </div>
      </div>
    </Container>
  );
}
