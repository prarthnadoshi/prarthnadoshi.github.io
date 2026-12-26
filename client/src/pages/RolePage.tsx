import { Fragment } from "react";
import { ArrowUpRight, CodeXml, UsersRound } from "lucide-react";
import type { RoleStory } from "@shared/content/model";
import { ieeePages } from "@shared/content/paper-pages";
import { fullDates, roleBySlug, roles } from "@shared/content/roles";
import { Title } from "@/components/motion/Title";
import { around, BackLink, Container, LinkList, Names, Neighbors, PageTop, Results, Section, unbroken } from "@/components/site/parts";
import { ProjectCard } from "@/components/site/ProjectCard";
import { Viz } from "@/components/viz/Viz";
import { AppLink } from "@/lib/nav";
import { cn } from "@/lib/utils";
import NotFoundPage from "./NotFoundPage";

export default function RolePage({ slug }: { slug: string }) {
  const role = roleBySlug(slug);
  if (!role) return <NotFoundPage />;
  const at = roles.indexOf(role);
  const near = (i: number) => {
    const { slug, title, titleShort, orgShort } = around(roles, i);
    return { href: `/experience/${slug}`, name: titleShort ?? title, rest: orgShort };
  };
  const [lead, ...more] = role.brief;
  return (
    <article>
      <PageTop visual={<Viz slug={role.visual} noted />}>
        <BackLink href="/dossier#experience">Experience</BackLink>
        <h1 className="text-h1">{role.title}</h1>
        <p className="mt-4 text-h3 font-semibold text-accent">{role.org}</p>
        <p className="mt-1 text-quiet">
          {fullDates(role)} | {role.location}
        </p>
        <p className="mt-6 text-lead">{lead}</p>
        {more.map((t) => (
          <p key={t} className="mt-4">
            {t}
          </p>
        ))}
      </PageTop>

      <section aria-label={role.resultsTitle ? undefined : "Results"} aria-labelledby={role.resultsTitle && "results-title"} className="bg-bench py-14 md:py-20">
        <Container>
          {role.resultsTitle && (
            <Title id="results-title" className="mb-8 text-h2">
              {role.resultsTitle}
            </Title>
          )}
          <Results results={role.results} className={role.results.length > 3 ? "sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-4" : undefined} />
        </Container>
      </section>

      <Section id="contributions" title="Key contributions">
        {role.strengths && <Strengths of={role.strengths} />}
        <ul className={cn("grid gap-x-16 lg:grid-cols-2", role.contributions.length % 2 && "xl:grid-cols-3 xl:gap-x-12")}>
          {role.contributions.map((c) => (
            <li key={c.title} className="ruled py-7 md:py-8">
              <h3 className="text-h3">
                {c.project ? (
                  <AppLink href={`/work/${c.project}`} className="group">
                    <span className="title-link">{unbroken(c.title)}</span>
                    <ArrowUpRight className="ml-1.5 inline-block h-5 w-5 align-[-0.15em] text-accent transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </AppLink>
                ) : (
                  c.title
                )}
              </h3>
              <ul className="timeline-points">
                {c.items.map((i) => {
                  const text = typeof i === "string" ? i : i.key;
                  return <li key={text}>{unbroken(text)}</li>;
                })}
              </ul>
              {c.papers && (
                <p className="labels mt-4 pl-5">
                  <LinkList links={ieeePages} />
                </p>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="projects" title={role.worksTitle ?? (role.work.length > 1 ? "Projects from this role" : "The project from this role")} tint aside={role.work.length === 1}>
        <ul className={cn("grid gap-x-10 gap-y-14", role.work.length > 1 && "md:grid-cols-2", role.work.length > 2 && "xl:grid-cols-3 xl:gap-x-8 xl:gap-y-12")}>
          {role.work
            .filter((s) => !role.pair?.slugs.includes(s))
            .map((s) => (
              <li key={s}>
                <ProjectCard slug={s} heading="h3" large name={role.names?.[s]} line={role.lines?.[s]} />
              </li>
            ))}
          {role.pair && (
            <li className="xl:col-span-2">
              <Pair {...role.pair} />
            </li>
          )}
        </ul>
      </Section>

      <Section id="skills" title={role.skillsTitle ?? "Technical competencies"} aside>
        <p className="text-lead">
          <Names of={role.skills} />
        </p>
      </Section>

      <Neighbors label="More experience" previous={near(at - 1)} next={near(at + 1)} />
    </article>
  );
}

/** Two projects as one product: a drawing for each, side by side where there is room, and a sentence that leads to both. */
function Pair({ name, slugs, text }: NonNullable<RoleStory["pair"]>) {
  return (
    <article>
      <div className="grid gap-x-8 xl:grid-cols-2">
        {slugs.map((s, i) => (
          <Viz key={s} slug={s} className={cn("arrive", i > 0 && "max-xl:hidden")} />
        ))}
      </div>
      <h3 className="mt-4 text-h3 font-semibold leading-snug">{name}</h3>
      <p className="mt-1 text-[1rem] leading-normal text-quiet">
        {slugs.map((s, i) => (
          <Fragment key={s}>
            {i > 0 && " and "}
            <AppLink href={`/work/${s}`} className="link">
              {unbroken(text[i])}
            </AppLink>
          </Fragment>
        ))}
        .
      </p>
    </article>
  );
}

const signs = [UsersRound, CodeXml];

/** Leading and building, the two sides of one position, next to each other. */
function Strengths({ of }: { of: NonNullable<RoleStory["strengths"]> }) {
  return (
    <ul className="mb-12 grid gap-5 md:mb-14 md:grid-cols-2">
      {of.map((s, i) => {
        const Sign = signs[i];
        return (
          <li key={s.name} className="rounded-xl border border-rule bg-sheet p-6 md:p-8">
            <h3 className="flex items-center gap-3 text-h3">
              <Sign className="h-6 w-6 flex-none text-accent" strokeWidth={1.75} aria-hidden="true" />
              {s.name}
            </h3>
            <ul className="mt-5 grid gap-x-10 xl:grid-cols-2">
              {s.items.map((t) => (
                <li key={t} className="ruled py-3 font-medium">
                  {t}
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
