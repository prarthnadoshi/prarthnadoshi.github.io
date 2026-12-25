import { Download, ScanEye } from "lucide-react";
import { education, skills } from "@shared/content/about";
import { apartWords } from "@shared/content/apart-words";
import { circuit, contact, fields, hero, intro, reaHome, trends, trendsIntro } from "@shared/content/home";
import { papers } from "@shared/content/papers";
import { documents, person } from "@shared/content/person";
import { questions } from "@shared/content/research";
import { roleDates, roles } from "@shared/content/roles";
import { splitTitle, work, workBySlug } from "@shared/content/work";
import { rea } from "@shared/content/work/rea";
import { inWords } from "@shared/content/words";
import { useApart } from "@/app/apart-context";
import { BuckScope } from "@/components/lab/BuckScope";
import { DiscoveryRun } from "@/components/lab/DiscoveryRun";
import { Title } from "@/components/motion/Title";
import { PowerPath } from "@/components/site/PowerPath";
import { ProjectCard } from "@/components/site/ProjectCard";
import { Trends } from "@/components/site/Trends";
import { Container, Details, LinkList, Rows, Section, split } from "@/components/site/parts";
import { Rising, Studio } from "@/components/studio/Studio";
import { Button } from "@/components/ui/button";
import { AppLink } from "@/lib/nav";
import { socialLinks } from "@/lib/profile-links";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <>
      <Opening />
      <Rea />
      <Section id="trends" title="Where the field is going, and where I fit" intro={<p>{trendsIntro}</p>} tint>
        <Trends trends={trends} />
      </Section>
      <Projects />
      <Circuit />
      <Research />
      <Experience />
      <Contact />
    </>
  );
}

/** The first screen and the introduction. The portrait stays in place while both are read. */
function Opening() {
  return (
    <Studio pinned>
      <Container>
        <div className="studio-first">
          <p className="after-title text-lead font-medium">{hero.role}</p>
          <h1 className="mt-4 max-w-[45rem] text-display">
            <Rising>{hero.title}</Rising>
          </h1>
          <p className="after-title mt-7 max-w-[37rem] text-lead lg:max-w-[min(37rem,54vw)]">{hero.lead}</p>
          <div className="after-title mt-9 flex flex-wrap items-center gap-3">
            <Button asChild variant="light">
              <AppLink href="/#projects">See my work</AppLink>
            </Button>
            <Button asChild variant="glass">
              <a href={documents.resume.href} download>
                <Download aria-hidden="true" />
                Résumé
                <span className="sr-only">as a PDF</span>
              </a>
            </Button>
            <Button asChild variant="glass">
              <a href={documents.cv.href} download>
                <Download aria-hidden="true" />
                Academic CV
                <span className="sr-only">as a PDF</span>
              </a>
            </Button>
            <ul className="flex">
              {socialLinks.map(({ label, href, Icon }) => (
                <li key={href}>
                  <AppLink href={href} className="inline-flex h-12 w-12 items-center justify-center rounded-md transition-colors hover:bg-white/15" aria-label={label}>
                    <Icon className="h-[1.375rem] w-[1.375rem]" aria-hidden="true" />
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div id="intro" className="max-w-[39rem] pb-20 lg:max-w-[min(39rem,54vw)] pt-4 lg:pb-[24svh] lg:pt-[8svh]">
          <h2 className="text-h1">{intro.title}</h2>
          <div className="mt-8 space-y-7 text-lead">
            {intro.text.map((t) => (
              <p key={t} className="lit">
                {t}
              </p>
            ))}
          </div>
        </div>
      </Container>
    </Studio>
  );
}

function Rea() {
  const rows = reaHome.rows.map((name) => rea.tech.find((t) => t.name === name)!);
  const apart = useApart();
  return (
    <Section
      id="rea"
      title={reaHome.title}
      intro={reaHome.text.map((t) => (
        <p key={t}>{t}</p>
      ))}
      columns
    >
      <DiscoveryRun auto />
      <Details rows={rows} className="mt-10" />
      <p className="mt-4">
        <Button asChild>
          <AppLink href={reaHome.link.href}>{reaHome.link.label}</AppLink>
        </Button>
      </p>
      <div className="mt-14 grid items-center gap-x-16 gap-y-6 rounded-xl bg-accent-soft p-7 md:mt-20 md:p-10 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="max-w-text">
          <h3 className="text-h3">{apartWords.invite.title}</h3>
          <p className="mt-3">{apartWords.invite.text}</p>
        </div>
        <Button onClick={apart.open} onPointerEnter={apart.warm} onFocus={apart.warm} aria-haspopup="dialog" className="justify-self-start">
          <ScanEye aria-hidden="true" />
          {apartWords.open}
        </Button>
      </div>
    </Section>
  );
}

/** One field of the work. With three projects the first stands large beside the text, with two they stand side by side. */
function Field({ field: f, mirrored }: { field: (typeof fields)[number]; mirrored: boolean }) {
  const [first, ...others] = f.projects;
  const wide = others.length > 1;
  const more = (
    <p className="mt-5">
      <AppLink href={`/work#${f.area}`} className="link font-medium">
        {f.more}
      </AppLink>
    </p>
  );
  if (!wide)
    return (
      <li>
        <div className={cn(split, "gap-y-4")}>
          <Title as="h3" className="text-title">
            {f.title}
          </Title>
          <div className="max-w-text">
            <p>{f.text}</p>
            {more}
          </div>
        </div>
        <div className="mt-10 grid gap-x-10 gap-y-10 md:grid-cols-2">
          {f.projects.map((s) => (
            <ProjectCard key={s} slug={s} />
          ))}
        </div>
      </li>
    );
  return (
    <li>
      <div className={cn("grid items-start gap-x-16 gap-y-8", mirrored ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
        <div className={cn(mirrored && "lg:order-2")}>
          <Title as="h3" className="text-title">
            {f.title}
          </Title>
          <p className="mt-4">{f.text}</p>
          {more}
        </div>
        <ProjectCard slug={first} large />
      </div>
      <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2">
        {others.map((s) => (
          <ProjectCard key={s} slug={s} />
        ))}
      </div>
    </li>
  );
}

function Projects() {
  return (
    <Section id="projects" title="What I have built">
      <ul className="space-y-24 md:space-y-32">
        {fields.map((f) => (
          <Field key={f.area} field={f} mirrored={f.area === "data"} />
        ))}
      </ul>
      <p className="mt-14">
        <Button asChild variant="outline">
          <AppLink href="/work">All {inWords(work.length).toLowerCase()} projects</AppLink>
        </Button>
      </p>
    </Section>
  );
}

function Circuit() {
  return (
    <section id="circuit" aria-labelledby="circuit-title" className="bg-bench py-16 md:py-24">
      <Container>
        <div className="grid gap-x-16 gap-y-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <Title id="circuit-title" className="text-h2">
              {circuit.title}
            </Title>
            <div className="mt-5 max-w-text space-y-4">
              {circuit.text.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
            <ul className="mt-6 space-y-2">
              {circuit.links.map((l) => (
                <li key={l.href}>
                  <AppLink href={l.href} className="link font-medium">
                    {l.label}
                  </AppLink>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-text text-small text-quiet">
              Sources: <LinkList links={circuit.sources} />.
            </p>
          </div>
          <BuckScope caption={circuit.caption} />
        </div>
        <PowerPath path={circuit.path} className="mt-14 md:mt-20" />
      </Container>
    </section>
  );
}

function Research() {
  return (
    <Section id="research" title="Published research">
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
        {papers.map((p) => (
          <article key={p.id} className="ruled pt-6">
            <h3 className="text-h3">
              <AppLink href={`/research#${p.id}`} className="title-link">
                {p.title}
              </AppLink>
            </h3>
            <p className="mt-2 text-quiet">Presented at {p.venueShort}</p>
            <p className="mt-4">{p.finding}</p>
            <p className="mt-3">
              <strong>My part.</strong> {p.mineShort}
            </p>
            <p className="mt-4 flex flex-wrap gap-x-7 gap-y-2 font-medium">
              <AppLink href={p.links[1].href} className="link">
                Read the paper<span className="sr-only">: {p.title}</span>
              </AppLink>
              <AppLink href={`/work/${p.work}`} className="link">
                The engineering behind it<span className="sr-only">: {splitTitle(workBySlug(p.work)!.title)[0]}</span>
              </AppLink>
            </p>
          </article>
        ))}
      </div>
      <div className={cn(split, "mt-20 gap-y-6")}>
        <div>
          <Title as="h3" className="text-title">
            What I want to find out next
          </Title>
          <p className="mt-4 max-w-text text-quiet">Machine learning for power electronics, and agents that can be trusted to act. Each question comes with a way to test it and recent papers nearby.</p>
        </div>
        <ul>
          {questions.map((q) => (
            <li key={q.id} className="ruled">
              <AppLink href={`/research#${q.id}`} className="title-link block py-5 text-h3 font-semibold">
                {q.question}
              </AppLink>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/** Positions and degrees on one line of time, the newest first. The line is drawn as the page moves past it. */
function Experience() {
  return (
    <>
      <Section
        id="experience"
        title="Experience"
        intro={
          <>
            <p>Each position has a page with its results, my duties and the projects.</p>
            <p>
              On paper: <LinkList links={[documents.resume, documents.cv].map((d) => ({ label: d.label, href: d.href }))} />.
            </p>
          </>
        }
        aside
        tint
      >
        <ol className="timeline">
          {roles.map((r) => (
            <li key={r.slug}>
              <p className="timeline-when">
                {roleDates(r)}
                <span className="block text-small text-quiet">{r.location}</span>
              </p>
              <div>
                <h3 className="text-h3">
                  <AppLink href={`/experience/${r.slug}`} className="title-link">
                    {r.title}
                  </AppLink>
                </h3>
                <p className="mt-1 font-medium text-accent">{r.org}</p>
                <p className="mt-3 max-w-text">{r.result}</p>
              </div>
            </li>
          ))}
          {education.map((e) => (
            <li key={e.degree} data-degree="">
              <p className="timeline-when">
                {e.dates}
                <span className="block text-small text-quiet">{e.place}</span>
              </p>
              <div>
                <h3 className="text-h3">{e.degree}</h3>
                <p className="mt-1 font-medium text-accent">{e.school}</p>
                <p className="mt-3 max-w-text">{e.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <Section id="skills" title="What I work with">
        <Rows rows={skills} />
      </Section>
    </>
  );
}

function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="wall-band on-dark py-20 md:py-28">
      <Container className="grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <div>
          <Title id="contact-title" className="text-h1 text-inherit">
            {contact.title}
          </Title>
          <p className="mt-5 max-w-text text-lead">{contact.text}</p>
          <p className="mt-6">
            <AppLink href={`mailto:${person.email}`} className="link text-h3 font-semibold">
              {person.email}
            </AppLink>
          </p>
        </div>
        <ul className="lg:mt-3">
          {Object.values(documents).map((d) => (
            <li key={d.href} className="border-t border-white/25">
              <a href={d.href} download className="group flex items-start gap-4 py-5">
                <Download className="mt-1 h-5 w-5 flex-none transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden="true" />
                <span>
                  <span className="block font-semibold underline-offset-4 group-hover:underline">{d.label}</span>
                  <span className="block text-small text-white/80">{d.note}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
