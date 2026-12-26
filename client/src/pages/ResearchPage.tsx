import { useEffect, useRef } from "react";
import { ArrowUpRight, Copy } from "lucide-react";
import { labIntro } from "@shared/content/lab";
import type { Paper, ResearchQuestion } from "@shared/content/model";
import { papers } from "@shared/content/papers";
import { person } from "@shared/content/person";
import { direction, openProblems, publishedWork, questions, researchIntro } from "@shared/content/research";
import { splitTitle, workBySlug } from "@shared/content/work";
import { Labs } from "@/components/lab/Labs";
import { Title } from "@/components/motion/Title";
import { Ending } from "@/components/site/Ending";
import { PaperChart } from "@/components/site/PaperChart";
import { Container, LinkList, unbroken } from "@/components/site/parts";
import { Button } from "@/components/ui/button";
import { Viz } from "@/components/viz/Viz";
import { copyText } from "@/lib/copy";
import { AppLink, useHash } from "@/lib/nav";

/** The rows of papers and of questions: what kind of thing it is, the thing itself, and what it leads to. */
const row = "grid gap-x-12 gap-y-4 lg:grid-cols-[13rem_minmax(0,1fr)_auto]";
/** What opens under a row stands below its middle column. */
const under = "lg:ml-[16rem]";

/** The lab first, one live model at a time, and below it the research that grows out of it. */
export default function ResearchPage() {
  return (
    <>
      <section id="lab" aria-labelledby="lab-title">
        <Container className="pb-16 pt-10 md:pb-24 md:pt-14">
          <p className="text-small text-accent">{labIntro.label}</p>
          <h1 id="lab-title" className="mt-3 text-h1">
            {labIntro.title}
          </h1>
          <p className="mt-5 text-lead">{labIntro.text}</p>
          <Labs />
        </Container>
      </section>

      <section id="research" aria-labelledby="research-title" className="bg-bench py-16 md:py-24">
        <Container>
          <Title id="research-title" className="text-h1">
            {researchIntro.title}
          </Title>
          <p className="mt-5 text-lead">{researchIntro.text}</p>
          <div id="papers" className="pt-14 md:pt-20">
            <Head {...publishedWork} />
            {papers.map((p, i) => (
              <PaperRow key={p.id} paper={p} number={i + 1} />
            ))}
          </div>
        </Container>
      </section>

      <section id="questions" aria-labelledby="questions-title" className="py-16 md:py-24">
        <Container>
          <Head {...openProblems} id="questions-title" />
          <ol>
            {questions.map((q, i) => (
              <li key={q.id}>
                <QuestionRow question={q} number={`0${i + 1}`} />
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <Ending id="direction" title={direction.title} accent={direction.accent} text={direction.text}>
        <Button asChild variant="light">
          <a href={`mailto:${person.email}`}>
            {direction.link}
            <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
      </Ending>
    </>
  );
}

function Head({ label, title, text, id }: { label: string; title: string; text: string; id?: string }) {
  return (
    <div className="mb-9 md:mb-11">
      <p className="text-small text-accent">{label}</p>
      <Title id={id} className="mt-3 text-h2">
        {title}
      </Title>
      <p className="mt-5 text-lead">{unbroken(text)}</p>
    </div>
  );
}

/** A paper with what it is and my part in it. The rest of it opens below. */
function PaperRow({ paper: p, number }: { paper: Paper; number: number }) {
  const behind = workBySlug(p.work)!;
  const rows = [
    { name: "Question", text: p.question },
    { name: "Method", text: p.method },
    { name: "Finding", text: p.finding },
    { name: "My part", text: p.mine },
  ];
  return (
    <article id={p.id} data-area={behind.area} className="ruled pt-9 md:pt-11">
      <div className={row}>
        <p className="text-small lg:pt-2.5">
          <span className="text-[rgb(var(--area))]">Research area {number}</span>
          <span className="block text-quiet">{p.venueShort}</span>
        </p>
        <div>
          <p className="text-h3 font-semibold text-[rgb(var(--area))]">{p.area}</p>
          <p className="mt-1.5">{unbroken(p.areaText)}</p>
          <h3 className="mt-6 text-title">{p.title}</h3>
          <p className="mt-3">{unbroken(p.summary)}</p>
          <h4 className="mt-5">My contribution</h4>
          <p className="mt-1">{unbroken(p.contribution)}</p>
        </div>
        <div className="flex flex-wrap gap-3 self-start lg:flex-col">
          <Button asChild>
            <AppLink href={p.links[0].href}>
              Read on IEEE Xplore
              <span className="sr-only">: {p.title}</span>
              <ArrowUpRight aria-hidden="true" />
            </AppLink>
          </Button>
          <Button asChild variant="outline">
            <AppLink href={p.links[1].href}>
              PDF on arXiv
              <span className="sr-only">: {p.title}</span>
              <ArrowUpRight aria-hidden="true" />
            </AppLink>
          </Button>
        </div>
      </div>
      <details className={`${under} ruled mt-8`}>
        <summary className="title-link flex min-h-[3.5rem] cursor-pointer items-center justify-between gap-6 py-4 font-semibold leading-snug">
          Authors, method, finding and citation
          <span className="plus" aria-hidden="true" />
        </summary>
        <div className="pb-10">
          <p data-coauthors>
            {p.authors.map((a, i) => (
              <span key={a}>
                {i > 0 && ", "}
                {i === p.selfIndex ? <strong>{a}</strong> : a}
              </span>
            ))}
          </p>
          <p className="mt-1 text-quiet">
            {p.venue}, {p.location}, {p.month} {p.year}, pages {p.pages}
          </p>
          <div className="mt-7 grid gap-x-14 gap-y-10 xl:grid-cols-[minmax(0,7fr)_minmax(0,6fr)]">
            <dl>
              {rows.map((r) => (
                <div key={r.name} className="ruled grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[6rem_minmax(0,1fr)]">
                  <dt className="font-semibold">{r.name}</dt>
                  <dd>{r.text}</dd>
                </div>
              ))}
            </dl>
            <PaperChart figure={p.figure} />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 font-medium">
            {[...p.links, { label: `Engineering behind ${splitTitle(behind.title)[0].toLowerCase()}`, href: `/work/${p.work}` }].map((l) => (
              <AppLink key={l.href} href={l.href} className="link">
                {l.label}
              </AppLink>
            ))}
            <button type="button" onClick={() => copyText(p.bibtex, "BibTeX copied")} className="link inline-flex min-h-[2.5rem] items-center gap-2">
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy BibTeX
            </button>
          </div>
        </div>
      </details>
    </article>
  );
}

/** A question and what it is about. It opens on how I would test it, what I bring and the papers close to it. */
function QuestionRow({ question: q, number }: { question: ResearchQuestion; number: string }) {
  const box = useRef<HTMLDetailsElement>(null);
  const named = useHash() === q.id;
  useEffect(() => {
    if (named) box.current!.open = true;
  }, [named]);
  return (
    <details ref={box} id={q.id} data-area={q.area} className="ruled">
      <summary className={`${row} group cursor-pointer py-8 max-lg:grid-cols-[minmax(0,1fr)_auto] md:py-10`}>
        <span className="flex gap-3 text-small max-lg:col-start-1 lg:pt-2.5">
          <span className="tabular text-accent">{number}</span>
          <span className="text-[rgb(var(--area))]">{q.field}</span>
        </span>
        <span className="[text-wrap:pretty] max-lg:col-span-2 max-lg:row-start-2">
          <h3 className="title-link text-title">{unbroken(q.question)}</h3>
          {q.short.map((t) => (
            <span key={t} className="mt-2.5 block">
              {unbroken(t)}
            </span>
          ))}
        </span>
        <span className="plus mt-1 max-lg:col-start-2 max-lg:row-start-1 lg:mt-3" aria-hidden="true" />
      </summary>
      <div className={`${under} grid gap-x-14 gap-y-10 pb-14 lg:grid-cols-2`}>
        <div className="space-y-4">
          <p>{unbroken(q.text)}</p>
          {q.shown?.map((t, i) => (
            <p key={t}>
              {i === 0 && <strong>What a first step shows.</strong>} {t}
            </p>
          ))}
          <p>
            <strong>How I would test it.</strong> {q.test}
          </p>
          <p>
            <strong>What I bring.</strong> {q.bring} See <LinkList links={q.bringLinks} />.
          </p>
        </div>
        <div>
          <Viz slug={q.visual} className="mb-7" />
          <h4>Work nearby</h4>
          <ul className="mt-2">
            {q.papers.map((p) => (
              <li key={p.href} className="ruled py-3.5">
                <AppLink href={p.href} className="link font-medium">
                  {p.label}
                </AppLink>
                <span className="mt-1 block text-[1rem] leading-[1.55] text-quiet">{p.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}
