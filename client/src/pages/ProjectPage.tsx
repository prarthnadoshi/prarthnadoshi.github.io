import { diagramSpecById } from "@shared/content/diagrams";
import { diagramLayouts } from "@shared/content/diagrams/layouts";
import { labEntry } from "@shared/content/lab";
import { areaNames, type ModelId, type TextLink, type WorkFigures, type WorkStory } from "@shared/content/model";
import { splitTitle, work, workBySlug } from "@shared/content/work";
import { DiagramFigure } from "@/components/diagram/DiagramFigure";
import { Model } from "@/components/lab";
import { Figure } from "@/components/media/Figure";
import { ControlTable, Lesson } from "@/components/rea/Controls";
import { Steps } from "@/components/rea/Steps";
import { BackLink, Container, Details, LinkList, Names, Neighbors, PageTop, Section, split, SplitTitle, Story } from "@/components/site/parts";
import { Title } from "@/components/motion/Title";
import { Viz } from "@/components/viz/Viz";
import { AppLink } from "@/lib/nav";
import NotFoundPage from "./NotFoundPage";

/** A section on the same background as the one before it, whose bottom padding is the gap between them. */
const follows = "pt-0 md:pt-0";

/** The parts of this page worth jumping to, in the order they appear. */
const parts = (p: WorkStory): TextLink[] => [
  ...(p.steps ? [{ label: "the live model", href: "#model" }, { label: "the six steps", href: "#how" }] : []),
  { label: "the technical highlights", href: "#details" },
  ...(p.model && !p.steps ? [{ label: "the live model", href: "#model" }] : []),
  ...(p.control ? [{ label: "its limits", href: "#control" }] : []),
  { label: "the decisions", href: "#decisions" },
  ...(p.next ? [{ label: "what comes next", href: "#next" }] : [{ label: "the tests", href: "#testing" }]),
];

export default function ProjectPage({ slug }: { slug: string }) {
  const project = workBySlug(slug);
  if (!project) return <NotFoundPage />;
  const [name, rest] = splitTitle(project.title);
  const at = work.indexOf(project);
  const near = (i: number) => work[i] && { href: `/work/${work[i].slug}`, name: splitTitle(work[i].title)[0], rest: splitTitle(work[i].title)[1] };
  return (
    <article>
      <PageTop visual={<Viz slug={project.slug} top />} below={<Facts facts={project.facts} org={project.org} />}>
        <BackLink href={`/work#${project.area}`}>{areaNames[project.area]}</BackLink>
        <h1 className="text-h1">
          <SplitTitle name={name} rest={rest} restClass="mt-3 text-[clamp(1.3125rem,2vw,1.6875rem)] leading-[1.28] tracking-[-0.01em]" />
        </h1>
        <p className="mt-6 max-w-[40rem] text-lead">{project.result}</p>
        <p className="no-print mt-5 max-w-[40rem]">
          Jump to <LinkList last="or" links={parts(project)} />.
        </p>
      </PageTop>

      <Story brief={project.brief} results={project.results} />

      {project.steps && (
        <>
          {project.model && <LiveModel id={project.model} at="model" first />}
          <Steps {...project.steps} />
        </>
      )}

      <Section id="details" title="Technical highlights" className={project.steps && follows}>
        <Details rows={project.tech} />
      </Section>

      {project.model && !project.steps && <LiveModel id={project.model} at="model" />}
      {project.control && <ControlTable {...project.control} />}
      {project.lesson && <Lesson {...project.lesson} />}
      {project.diagram && <Diagram id={project.diagram} />}
      {project.figures && <Figures of={project.figures} />}

      <Section id="decisions" title={project.decisionsTitle ?? "What I chose, and why"} className={follows}>
        <ul>
          {project.decisions.map((d) => (
            <li key={d.chose} className={`${split} ruled gap-y-2 py-6`}>
              <h3 className="text-[1.1875rem] leading-snug">
                {d.chose} <span className="block font-normal text-quiet">over {d.over}</span>
              </h3>
              <p className="max-w-text">{d.because}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="testing" title="How it was tested" className={follows}>
        <ul className="grid gap-x-14 md:grid-cols-2">
          {project.tested.map((t) => (
            <li key={t} className="ruled py-5">
              {t}
            </li>
          ))}
        </ul>
      </Section>
      {project.testModel && <LiveModel id={project.testModel} />}

      {project.next && <Next rows={project.next} />}

      <Section id="notes" title="Technical notes" className={project.next ? undefined : follows}>
        <div>
          {project.notes.map((n) => (
            <details key={n.heading} className="ruled">
              <summary className="title-link flex min-h-[3.5rem] cursor-pointer items-center justify-between gap-6 py-4 text-[1.1875rem] font-semibold leading-snug">
                {n.heading}
                <span className="plus" aria-hidden="true" />
              </summary>
              <ul className="max-w-[52rem] list-disc space-y-2.5 pb-7 pl-5 marker:text-quiet">
                {n.points.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </Section>

      <section aria-labelledby="open-title" className="bg-bench py-16 md:py-24">
        <Container className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
          <div>
            <Title id="open-title" className="text-h2">
              Questions it leaves open
            </Title>
            <ul className="mt-7 max-w-text">
              {project.questions.map((q) => (
                <li key={q} className="ruled py-5 text-lead">
                  {q}
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 space-y-8">
            <div>
              <h2 className="text-h3">Built with</h2>
              <p className="mt-2">
                <Names of={project.tools} />
              </p>
            </div>
            {project.links && (
              <div>
                <h2 className="text-h3">Links</h2>
                <ul className="mt-2 space-y-1.5">
                  {project.links.map((l) => (
                    <li key={l.href}>
                      <AppLink href={l.href} className="link">
                        {l.label}
                      </AppLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Container>
      </section>

      <Neighbors label="More projects" previous={near(at - 1)} next={near(at + 1)} />
    </article>
  );
}

function Facts({ facts, org }: { facts: WorkStory["facts"]; org: string }) {
  const items = [
    ["My role", facts.role],
    ["Team", facts.team],
    ["Where", org],
    ["When", facts.period],
    ["Status", facts.status],
  ];
  return (
    <dl className="ruled mt-12 grid grid-cols-2 gap-x-6 gap-y-5 pt-5 sm:gap-x-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,3fr)_minmax(0,2.2fr)_minmax(0,2fr)_minmax(0,2fr)]">
      {items.map(([term, text]) => (
        <div key={term} className="max-lg:first:col-span-2">
          <dt className="text-small text-quiet">{term}</dt>
          <dd className="mt-0.5 font-semibold leading-snug">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The idea of the project, running in the page. `first`: directly under the story, on REA's page. */
function LiveModel({ id, at = `model-${id}`, first = false }: { id: ModelId; at?: string; first?: boolean }) {
  const entry = labEntry(id)!;
  return (
    <section id={at} aria-labelledby={`${at}-title`} className={first ? "pt-16 md:pt-24" : "pb-16 md:pb-24"}>
      <Container>
        <div className={`${split} gap-y-4 pb-9`}>
          <Title id={`${at}-title`} className="text-h2">
            {entry.title}
          </Title>
          <div className="max-w-text space-y-4">
            {entry.text.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
        <Model id={id} />
      </Container>
    </section>
  );
}

/** What is finished and waiting for release, and what is planned after it. */
function Next({ rows }: { rows: NonNullable<WorkStory["next"]> }) {
  return (
    <Section id="next" title="What comes next" tint>
      <ul>
        {rows.map((r) => (
          <li key={r.name} className={`${split} ruled gap-y-2 py-6`}>
            <div>
              <h3 className="text-[1.1875rem] leading-snug">{r.name}</h3>
              <p className="mt-1 text-small font-medium text-accent">{r.state === "built" ? "Built, in review" : "Planned"}</p>
            </div>
            <p className="max-w-text">{r.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Photos and drawings of the work: the first one narrower than the second, so that both stand about as tall. */
function Figures({ of }: { of: WorkFigures }) {
  return (
    <Section id="bench" title={of.title} intro={<p>{of.text}</p>} className={follows}>
      <div className="grid gap-x-10 gap-y-9 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {of.figures.map((f) => (
          <Figure key={f.base} figure={f} photo sizes="(min-width: 1280px) 700px, (min-width: 1024px) 56vw, 92vw" />
        ))}
      </div>
    </Section>
  );
}

function Diagram({ id }: { id: string }) {
  const spec = diagramSpecById(id)!;
  return (
    <Section id="diagram" title={spec.title} className={follows}>
      <DiagramFigure spec={spec} layouts={diagramLayouts[id]} />
    </Section>
  );
}
