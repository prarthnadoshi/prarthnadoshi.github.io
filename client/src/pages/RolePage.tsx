import { roleBySlug, roleDates, roles } from "@shared/content/roles";
import { BackLink, Details, Names, Neighbors, PageTop, Section, Story } from "@/components/site/parts";
import { ProjectCard } from "@/components/site/ProjectCard";
import { Viz } from "@/components/viz/Viz";
import NotFoundPage from "./NotFoundPage";

export default function RolePage({ slug }: { slug: string }) {
  const role = roleBySlug(slug);
  if (!role) return <NotFoundPage />;
  const at = roles.indexOf(role);
  const near = (i: number) => roles[i] && { href: `/experience/${roles[i].slug}`, name: roles[i].titleShort ?? roles[i].title, rest: roles[i].orgShort };
  return (
    <article>
      <PageTop visual={<Viz slug={role.visual} noted />}>
        <BackLink href="/#experience">Experience</BackLink>
        <h1 className="text-h1">{role.title}</h1>
        <p className="mt-4 text-h3 font-semibold text-accent">{role.org}</p>
        <p className="mt-1 text-quiet">
          {roleDates(role)}, {role.location}
        </p>
        <p className="mt-6 max-w-[40rem] text-lead">{role.result}</p>
        <p className="mt-4 max-w-[40rem] text-quiet">{role.orgLine}</p>
      </PageTop>

      <Story brief={role.brief} results={role.results} />

      <Section id="owned" title={role.endIso ? "What I was responsible for" : "What I am responsible for"}>
        <Details rows={role.owned} />
      </Section>

      <Section id="projects" title={role.work.length > 1 ? "Projects from this role" : "The project from this role"} tint>
        <ul className="grid gap-x-10 gap-y-14 md:grid-cols-2">
          {role.work.map((s) => (
            <li key={s}>
              <ProjectCard slug={s} heading="h3" large />
            </li>
          ))}
        </ul>
      </Section>

      <Section id="skills" title="Skills from this role" aside>
        <p className="text-lead">
          <Names of={role.skills} />
        </p>
      </Section>

      <Neighbors label="More experience" previous={near(at - 1)} next={near(at + 1)} />
    </article>
  );
}
