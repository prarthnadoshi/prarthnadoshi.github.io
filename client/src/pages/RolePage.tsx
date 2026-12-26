import { Fragment } from "react";
import { ArrowUpRight } from "lucide-react";
import type { RoleStory } from "@shared/content/model";
import { ieeePages } from "@shared/content/paper-pages";
import { fullDates, roleBySlug, roles } from "@shared/content/roles";
import { Facts, Numbered, NumberedTop } from "@/components/site/Numbered";
import { around, Container, LinkList, Names, Neighbors, unbroken } from "@/components/site/parts";
import { Viz } from "@/components/viz/Viz";
import { Blocks, Passages } from "@/components/work/blocks";
import { AppLink } from "@/lib/nav";
import NotFoundPage from "./NotFoundPage";

/** The page of a position, built like the page of a project: its name beside a drawing, a row of facts, and the same four sections for every one. */
export default function RolePage({ slug }: { slug: string }) {
  const role = roleBySlug(slug);
  if (!role) return <NotFoundPage />;
  const at = roles.indexOf(role);
  const near = (i: number) => {
    const { slug, title, titleShort, orgShort } = around(roles, i);
    return { href: `/experience/${slug}`, name: titleShort ?? title, rest: orgShort };
  };
  return (
    <article>
      <Container className="pt-8 md:pt-12">
        <NumberedTop back={{ label: "Experience", href: "/dossier#experience" }} name={role.title} long about={role.fact}>
          <Viz slug={role.visual} top />
        </NumberedTop>
        <Facts
          row={[
            { name: "Organization", text: <>{role.org}</> },
            { name: "Timeline", text: fullDates(role) },
            { name: "Location", text: role.location },
          ]}
          className="of-3"
        />
      </Container>
      <Numbered
        label="In this position"
        sections={[
          { id: "overview", title: "Role overview", content: <Passages text={[role.brief]} /> },
          { id: "results", title: "Results", content: <Blocks of={[{ kind: "results", results: role.results }]} /> },
          { id: "contributions", title: "Key contributions", content: <Contributions of={role.contributions} /> },
          {
            id: "skills",
            title: "Skills and technologies",
            content: (
              <p className="text-quiet">
                <Names of={role.skills} />
              </p>
            ),
          },
        ]}
      />
      <Neighbors label="More experience" previous={near(at - 1)} next={near(at + 1)} />
    </article>
  );
}

function Contributions({ of }: { of: RoleStory["contributions"] }) {
  return (
    <div className="space-y-9 md:space-y-11">
      {of.map((c) => (
        <div key={c.title}>
          <h3 className="mb-5 text-title">
            {c.project ? (
              <AppLink href={`/work/${c.project}`} className="group">
                <span className="title-link">{unbroken(c.title)}</span>
                <ArrowUpRight className="ml-1.5 inline-block h-5 w-5 align-[-0.05em] text-accent transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </AppLink>
            ) : (
              c.title
            )}
          </h3>
          {c.items && <Passages text={[c.items]} />}
          {c.products && (
            <ul className="timeline-points text-quiet">
              {c.products.map((p) => (
                <li key={p.name}>
                  <strong className="font-semibold text-ink">{p.name}:</strong>{" "}
                  {p.parts.map((t, i) => (
                    <Fragment key={t.project}>
                      {i > 0 && " and "}
                      <AppLink href={`/work/${t.project}`} className="link">
                        {unbroken(t.text)}
                      </AppLink>
                    </Fragment>
                  ))}
                  .
                </li>
              ))}
            </ul>
          )}
          {c.papers && (
            <p className="labels mt-4">
              <LinkList links={ieeePages} />
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
