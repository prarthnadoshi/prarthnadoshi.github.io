import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Mail } from "lucide-react";
import { areaNames, type Area, type WorkStory } from "@shared/content/model";
import { papers } from "@shared/content/papers";
import { person } from "@shared/content/person";
import { inWords } from "@shared/content/words";
import { areaIntros, invitation, splitTitle, work, workWords } from "@shared/content/work";
import { Title } from "@/components/motion/Title";
import { Container } from "@/components/site/parts";
import { Button } from "@/components/ui/button";
import { Viz } from "@/components/viz/Viz";
import { VizStage } from "@/components/viz/VizStage";
import { useReading } from "@/hooks/use-reading";
import { holds } from "@/lib/match";
import { withTransition } from "@/lib/motion";
import { AppLink } from "@/lib/nav";

const fields = areaIntros.map((field) => ({ ...field, projects: work.filter((p) => p.area === field.area) }));
type Field = (typeof fields)[number];

/** What the text field looks through: the title and the words on the row, the tools and the domain, and where it was made. */
const wordsOf = (p: WorkStory) => [p.title, p.card.kind, p.card.text, p.org, areaNames[p.area], ...p.topics, ...p.tools].join(" ");

/**
 * Every project, field by field from the latest to the first. Each field has an anchor (/work#power). The buttons leave
 * one field on the page, and the text field the projects that hold every word typed.
 */
export default function WorkPage() {
  const [only, setOnly] = useState<Area | null>(null);
  const [typed, setTyped] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const shown = fields
    .filter(({ area }) => !only || only === area)
    .map((field) => ({ ...field, projects: field.projects.filter((p) => holds(wordsOf(p), typed)) }))
    .filter(({ projects }) => projects.length);
  const slugs = shown.flatMap(({ projects }) => projects.map((p) => p.slug));
  const reading = useReading(list, slugs.join()) ?? 0;
  const show = (area: Area | null) => withTransition(() => flushSync(() => setOnly(area)), "filtering");
  const all = () => {
    setTyped("");
    setOnly(null);
  };
  return (
    <>
      <Container className="pb-20 pt-10 md:pb-28 md:pt-14">
        <h1 className="text-h1">{workWords.title}</h1>
        <p className="mt-5 text-lead">{workWords.intro}</p>
        <div className="filter-bar mt-8 md:mt-10">
          <div role="group" aria-label="Show projects from" className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={!only} onClick={() => show(null)} className="filter-button">
              All ({work.length})
            </button>
            {fields.map(({ area, short, projects }) => (
              <button key={area} type="button" aria-pressed={only === area} onClick={() => show(area)} className="filter-button">
                {short} ({projects.length})
              </button>
            ))}
          </div>
          <input type="search" className="filter-field" aria-label={workWords.filter} placeholder={`${workWords.filter}…`} autoComplete="off" spellCheck={false} value={typed} onChange={(e) => setTyped(e.target.value)} />
        </div>
        <p role="status" className="sr-only">
          {only || typed ? `${inWords(slugs.length)} of ${work.length} projects shown` : ""}
        </p>
        <div ref={list} className="fields mt-12 md:mt-16">
          {shown.map((field) => (
            <FieldOfWork key={field.area} {...field} reading={reading - slugs.indexOf(field.projects[0].slug)} />
          ))}
          {!shown.length && (
            <div className="border-t border-rule pt-8">
              <p className="text-lead">No project here matches “{typed.trim()}”.</p>
              <button type="button" className="link mt-3 min-h-[2.75rem]" onClick={all}>
                Show all {work.length} projects
              </button>
            </div>
          )}
        </div>
      </Container>
      <Invitation />
    </>
  );
}

/** The end of the page: a word to whoever has read this far, and the way to write to me. */
function Invitation() {
  return (
    <section aria-labelledby="invitation-title" className="border-b border-rule bg-bench py-16 md:py-24">
      <Container className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
        <div>
          <p className="text-lead text-quiet">{invitation.lead}</p>
          <Title id="invitation-title" className="mt-3 text-h1">
            {invitation.title.map((line) => (
              <span key={line} className="block xl:inline">
                {line}{" "}
              </span>
            ))}
          </Title>
        </div>
        <Button asChild>
          <a href={`mailto:${person.email}`}>
            <Mail aria-hidden="true" />
            {invitation.button}
          </a>
        </Button>
      </Container>
    </section>
  );
}

/**
 * The name of a field across the page, and under it its projects beside a stage. The stage comes and goes with them, and
 * shows the one being read or pointed at. A line across the page stands before the next field. Phones show each visual
 * above its own project.
 */
function FieldOfWork({ area, text, projects, reading }: Field & { /** The project being read, counted from the first of this field. */ reading: number }) {
  const [pointed, setPointed] = useState<string | null>(null);
  const active = projects.find((p) => p.slug === pointed) ?? projects[Math.min(Math.max(reading, 0), projects.length - 1)];
  return (
    <section id={area} aria-labelledby={`${area}-title`} className="field-of-work">
      <h2 id={`${area}-title`} className="text-h2">
        {areaNames[area]}
      </h2>
      <p className="mt-3 text-quiet">{text}</p>
      <div className="mt-6 grid gap-x-14 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        {/* The space under the list keeps the stage in place until the last project stands in the middle of the window. */}
        <ul className="field-list" onPointerLeave={() => setPointed(null)}>
          {projects.map((p) => {
            const { kind, year, text, mark } = p.card;
            const paper = papers.find((of) => of.work === p.slug)?.links[1];
            return (
              <li
                key={p.slug}
                data-read=""
                data-active={active.slug === p.slug || undefined}
                onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(p.slug)}
                onFocus={() => setPointed(p.slug)}
                className="work-row group ruled relative py-7"
              >
                <Viz slug={p.slug} className="mb-5 lg:hidden" />
                <p className="text-small text-quiet" data-area={area}>
                  <span className="text-[rgb(var(--area))]">{kind}</span> · {year}
                </p>
                <h3 className="mt-1.5 text-h3">
                  <AppLink href={`/work/${p.slug}`} className="title-link after:absolute after:inset-0 after:content-['']">
                    {splitTitle(p.title)[0]}
                  </AppLink>
                </h3>
                <p className="mt-2">{text}</p>
                <p className="mt-4 font-semibold leading-snug">{mark.value}</p>
                <p className="mt-0.5 text-small text-quiet">{mark.label}</p>
                {/* Above the link of the row. */}
                {paper && (
                  <p className="mt-3">
                    <AppLink href={paper.href} className="link relative z-10 inline-flex items-center gap-1.5">
                      Read the paper <span className="sr-only">on {splitTitle(p.title)[0].toLowerCase()}, on arXiv</span>
                    </AppLink>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <div className="max-lg:hidden">
          <div className="sticky top-[calc(var(--header)+0.75rem)]">
            {/* Narrower in a low window, so that the words under it stay in sight. */}
            <VizStage slug={active.slug} className="max-w-[max(26rem,calc((100svh-18rem)*2))]" />
            {/* The row on the left says the same name, in the same color. */}
            <p className="mt-4 text-h3 font-semibold text-accent">{splitTitle(active.title)[0]}</p>
            <p className="mt-1">{active.result}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
