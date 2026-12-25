import { ArrowRight, ArrowUpRight } from "lucide-react";
import { blogs, postHeads } from "@shared/content/blogs";
import { career, hero } from "@shared/content/home";
import { Title } from "@/components/motion/Title";
import { CareerLine } from "@/components/site/Career";
import { NoteList } from "@/components/site/PostList";
import { Published } from "@/components/site/Published";
import { Practice, SelectedWork } from "@/components/site/SelectedWork";
import { Container, NumberedHead } from "@/components/site/parts";
import { Rising, Studio } from "@/components/studio/Studio";
import { Button } from "@/components/ui/button";
import { AppLink } from "@/lib/nav";

export default function HomePage() {
  return (
    <>
      <Opening />
      <Practice />
      <SelectedWork />
      <Career />
      <Published />
      <Notes />
    </>
  );
}

/** The first screen: who this is, beside the portrait. */
function Opening() {
  return (
    <Studio pinned>
      <Container>
        <div className="studio-first">
          <h1 className="text-display">
            {hero.title.map((line, i) => (
              <span key={line} className="block sm:whitespace-nowrap">
                <Rising from={i}>{line}</Rising>{" "}
                {i === hero.title.length - 1 && (
                  <em>
                    <Rising from={i + 1}>{hero.accent}</Rising>
                  </em>
                )}
              </span>
            ))}
          </h1>
          <div className="studio-says after-title space-y-3 text-lead">
            {hero.text.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <div className="after-title mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Button asChild variant="light">
              <AppLink href={hero.work.href}>
                {hero.work.label}
                <ArrowUpRight aria-hidden="true" />
              </AppLink>
            </Button>
            <AppLink href={hero.blogs.href} className="group inline-flex min-h-[3rem] items-center gap-2 text-[1.0625rem] font-semibold">
              <span className="title-link">{hero.blogs.label}</span>
              <ArrowRight className="h-[1.125rem] w-[1.125rem] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </AppLink>
          </div>
        </div>
      </Container>
    </Studio>
  );
}

/** Positions and degrees on one line of time. */
function Career() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="bg-bench py-16 md:py-24">
      <Container>
        <NumberedHead id="experience-title" number="02" index={career.index} title={career.title} more={career.more} className="mb-9 md:mb-10">
          <span className="font-medium text-ink">{career.lead}</span> {career.text}
        </NumberedHead>
        <CareerLine />
      </Container>
    </section>
  );
}

/** The first three posts on a dark band, beside what they are about and the way to all of them. */
function Notes() {
  return (
    <section id="notes" aria-labelledby="notes-title" className="on-dark bg-screen py-16 text-screen-ink md:py-24">
      <Container className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <p className="text-small text-screen-quiet">
            04 / <span className="text-trace-1">{blogs.index}</span>
          </p>
          <Title id="notes-title" className="mt-3 text-h1 text-screen-ink">
            {blogs.heading}
          </Title>
          <p className="mt-6 max-w-[27rem] text-lead text-screen-quiet">{blogs.text}</p>
          <Button asChild variant="glass" className="mt-8">
            <AppLink href="/blogs">
              View all {postHeads.length} posts
              <ArrowUpRight aria-hidden="true" />
            </AppLink>
          </Button>
        </div>
        <NoteList posts={postHeads.slice(0, 3)} />
      </Container>
    </section>
  );
}
