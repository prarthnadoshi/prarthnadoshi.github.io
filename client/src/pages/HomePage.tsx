import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { blogs, postHeads } from "@shared/content/blogs";
import { career, hero } from "@shared/content/home";
import { Title } from "@/components/motion/Title";
import { CareerLine } from "@/components/site/Career";
import { NoteList } from "@/components/site/PostList";
import { Contact } from "@/components/site/Contact";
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
      <Contact />
    </>
  );
}

/** The first screen: who this is, beside the portrait. */
function Opening() {
  return (
    <Studio pinned>
      <Container>
        <div className="studio-first">
          <p className="after-title text-lead font-medium">{hero.role}</p>
          <h1 className="mt-3 text-display">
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
          <div className="after-title mt-7 grid gap-3 sm:flex sm:flex-wrap sm:items-center">
            <Button asChild variant="light">
              <AppLink href={hero.work.href}>
                {hero.work.label}
                <ArrowUpRight aria-hidden="true" />
              </AppLink>
            </Button>
            <Button asChild variant="glass">
              <AppLink href={hero.blogs.href}>
                {hero.blogs.label}
                <ArrowRight aria-hidden="true" />
              </AppLink>
            </Button>
            <Button asChild variant="glass">
              <AppLink href={hero.connect.href}>
                {hero.connect.label}
                <ArrowDown aria-hidden="true" />
              </AppLink>
            </Button>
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

/** The first three posts, beside what they are about and the way to all of them. */
function Notes() {
  return (
    <section id="notes" aria-labelledby="notes-title" className="bg-bench py-16 md:py-24">
      <Container className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <p className="text-small text-quiet">
            04 / <span className="text-accent">{blogs.index}</span>
          </p>
          <Title id="notes-title" className="mt-3 text-h1">
            {blogs.heading}
          </Title>
          <p className="mt-6 max-w-[27rem] text-lead text-quiet">{blogs.text}</p>
          <Button asChild variant="outline" className="mt-8">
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
