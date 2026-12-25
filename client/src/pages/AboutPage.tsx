import { useRef } from "react";
import { aboutStory, certificates, education, howIWork, leadership, skills } from "@shared/content/about";
import { person } from "@shared/content/person";
import { Container, Details, Rows, Section } from "@/components/site/parts";
import { Rising, Studio } from "@/components/studio/Studio";
import { Viz } from "@/components/viz/Viz";
import { VizStage } from "@/components/viz/VizStage";
import { useReading } from "@/hooks/use-reading";
import { AppLink } from "@/lib/nav";

export default function AboutPage() {
  return (
    <>
      <Studio>
        <Container className="flex flex-col justify-center pb-12 lg:min-h-[36rem] lg:pt-20">
          <h1 className="max-w-[40rem] text-h1">
            <Rising>{aboutStory.title}</Rising>
          </h1>
          <p className="after-title mt-6 max-w-[36rem] text-lead">{aboutStory.lead}</p>
          <p className="after-title mt-5 max-w-[36rem]">
            For jobs and dates, see the{" "}
            <AppLink href="/#experience" className="link">
              experience section
            </AppLink>{" "}
            or the{" "}
            <AppLink href="/resume" className="link">
              résumé
            </AppLink>
            . To talk, write to{" "}
            <AppLink href={`mailto:${person.email}`} className="link">
              {person.email}
            </AppLink>
            .
          </p>
        </Container>
      </Studio>

      <StorySection />

      <Section id="how-i-work" title="How I work">
        <Details rows={howIWork} />
      </Section>

      <Section id="leading" title="Leading and teaching" tint>
        <Rows rows={leadership} />
      </Section>

      <Section id="skills" title="What I work with">
        <Rows rows={skills} />
      </Section>

      <Section id="education" title="Education and certificates" className="pt-0 md:pt-0">
        <Rows rows={education.map((e) => ({ name: e.degree, text: `${e.school}, ${e.place}, ${e.dates}. ${e.note}` }))} />
        <ul className="mt-6 grid gap-x-14 md:grid-cols-2">
          {certificates.map((c) => (
            <li key={c.href} className="ruled py-4">
              <AppLink href={c.href} className="link">
                {c.label}
              </AppLink>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

/** The story in chapters. Beside them moves the project each chapter is about. */
function StorySection() {
  const text = useRef<HTMLDivElement>(null);
  const reading = useReading(text);
  return (
    <section id="story" aria-label="The story" className="py-16 md:py-24">
      <Container className="grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
        <div ref={text}>
          {aboutStory.chapters.map((c) => (
            <div key={c.title} data-read="" className="ruled py-9 md:py-14">
              <h2 className="text-title">{c.title}</h2>
              <p className="mt-4 max-w-text text-lead">{c.text}</p>
              <Viz slug={c.visual} className="mt-6 lg:hidden" />
            </div>
          ))}
        </div>
        <div className="max-lg:hidden">
          <VizStage slug={aboutStory.chapters[reading ?? 0].visual} className="sticky top-24" />
        </div>
      </Container>
    </section>
  );
}
