import { Copy, Download, Mail } from "lucide-react";
import { education } from "@shared/content/about";
import type { Paper, ResearchQuestion } from "@shared/content/model";
import { papers } from "@shared/content/papers";
import { documents, person } from "@shared/content/person";
import { methods, questions, researchIntro, teaching } from "@shared/content/research";
import { roleBySlug, roleDates } from "@shared/content/roles";
import { inWords } from "@shared/content/words";
import { splitTitle, workBySlug } from "@shared/content/work";
import { Model } from "@/components/lab";
import { PaperChart } from "@/components/site/PaperChart";
import { LinkList, PageTop, Rows, Section, split } from "@/components/site/parts";
import { Viz } from "@/components/viz/Viz";
import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/copy";
import { AppLink } from "@/lib/nav";

const positions = ["vtti", "ecocar"].map((slug) => {
  const r = roleBySlug(slug)!;
  return { name: `Graduate research assistant, ${r.orgShort}`, text: `${r.result} ${roleDates(r)}.`, href: `/experience/${slug}` };
});

export default function ResearchPage() {
  return (
    <>
      <PageTop visual={<Viz slug="multiphase-buck-converter" noted />}>
        <h1 className="text-h1">{researchIntro.title}</h1>
        <p className="mt-6 max-w-[40rem] text-lead">{researchIntro.lead}</p>
        <p className="mt-4 max-w-[40rem]">{researchIntro.text}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild>
            <a href={documents.cv.href} download>
              <Download aria-hidden="true" />
              Academic CV
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={`mailto:${person.email}`}>
              <Mail aria-hidden="true" />
              Write to me about research
            </a>
          </Button>
        </div>
        <p className="no-print mt-6 max-w-[40rem]">
          Jump to{" "}
          <LinkList
            last="or"
            links={[
              { label: "the questions", href: "#questions" },
              { label: "the papers", href: "#papers" },
              { label: "my research positions", href: "#positions" },
              { label: "the methods", href: "#methods" },
            ]}
          />
          .
        </p>
      </PageTop>

      <Section id="questions" title="What I want to find out" intro={<p>{inWords(questions.length)} questions, how I would test each one, what I would bring to it, and papers that sit close to it.</p>} tint>
        <ul>
          {questions.map((q) => (
            <Question key={q.id} question={q} />
          ))}
        </ul>
      </Section>

      <Section id="papers" title="Papers">
        {papers.map((p) => (
          <PaperEntry key={p.id} paper={p} />
        ))}
      </Section>

      <Section id="positions" title="Research positions" tint>
        <Rows rows={positions} />
      </Section>

      <Section id="methods" title="Methods I use">
        <Rows rows={methods} />
      </Section>

      <Section id="education" title="Education and teaching" className="pt-0 md:pt-0">
        <Rows rows={[...education.map((e) => ({ name: e.degree, text: `${e.school}, ${e.dates}. ${e.note}` })), ...teaching]} />
      </Section>
    </>
  );
}

/** One question beside the visual of the project it grows out of. The first one brings its live model. */
function Question({ question: q }: { question: ResearchQuestion }) {
  const live = q.id === "converter-health";
  return (
    <li id={q.id} className="ruled py-12 md:py-16">
      <div className={`${split} gap-y-7`}>
        <div>
          <div className="lg:sticky lg:top-24">
            <h3 className="text-title">{q.question}</h3>
            {!live && <Viz slug={q.visual} className="mt-7 max-w-[34rem]" />}
          </div>
        </div>
        <div className="max-w-text">
          <p>{q.text}</p>
          {q.shown?.map((t, i) => (
            <p key={t} className="mt-4">
              {i === 0 && <strong>What a first step shows.</strong>} {t}
            </p>
          ))}
          <p className="mt-4">
            <strong>How I would test it.</strong> {q.test}
          </p>
          <p className="mt-4">
            <strong>What I bring.</strong> {q.bring} See <LinkList links={q.bringLinks} />.
          </p>
          <h4 className="mt-7">Work nearby</h4>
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
      {live && (
        <div className="mt-10">
          <h4 className="mb-5 text-h3">Try the first step: change one phase and see if the model finds it</h4>
          <Model id="drift" />
        </div>
      )}
    </li>
  );
}

function PaperEntry({ paper }: { paper: Paper }) {
  const rows = [
    { name: "Question", text: paper.question },
    { name: "Method", text: paper.method },
    { name: "Finding", text: paper.finding },
    { name: "My part", text: paper.mine },
  ];
  return (
    <article id={paper.id} className="ruled py-10 md:py-14">
      <h3 className="max-w-[56rem] text-title">{paper.title}</h3>
      <p className="mt-4 max-w-[56rem]" data-coauthors>
        {paper.authors.map((a, i) => (
          <span key={a}>
            {i > 0 && ", "}
            {i === paper.selfIndex ? <strong>{a}</strong> : a}
          </span>
        ))}
      </p>
      <p className="mt-1 max-w-[56rem] text-quiet">
        {paper.venue}, {paper.location}, {paper.month} {paper.year}, pages {paper.pages}
      </p>
      <div className="mt-8 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)]">
        <dl>
          {rows.map((r) => (
            <div key={r.name} className="ruled grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[6rem_minmax(0,1fr)]">
              <dt className="font-semibold">{r.name}</dt>
              <dd>{r.text}</dd>
            </div>
          ))}
        </dl>
        <PaperChart figure={paper.figure} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 font-medium">
        {[...paper.links, { label: `Engineering behind ${splitTitle(workBySlug(paper.work)!.title)[0].toLowerCase()}`, href: `/work/${paper.work}` }].map((l) => (
          <AppLink key={l.href} href={l.href} className="link">
            {l.label}
          </AppLink>
        ))}
        <button type="button" onClick={() => copyText(paper.bibtex, "BibTeX copied")} className="link inline-flex min-h-[2.5rem] items-center gap-2">
          <Copy className="h-4 w-4" aria-hidden="true" />
          Copy BibTeX
        </button>
      </div>
    </article>
  );
}
