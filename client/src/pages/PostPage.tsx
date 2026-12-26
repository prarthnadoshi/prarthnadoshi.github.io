import { useRef } from "react";
import { postHeads } from "@shared/content/blogs";
import type { Formula, Post, PostPoint, PostText, TextLink } from "@shared/content/model";
import { postBySlug } from "@shared/content/posts";
import { splitTitle, workBySlug } from "@shared/content/work";
import { NoteFigure } from "@/components/notes";
import { Facts, Numbered, NumberedTop } from "@/components/site/Numbered";
import { around, Container, LinkList, Neighbors, unbroken } from "@/components/site/parts";
import { PostSketch } from "@/components/site/PostList";
import { useReading } from "@/hooks/use-reading";
import { AppLink } from "@/lib/nav";
import { cn } from "@/lib/utils";
import NotFoundPage from "./NotFoundPage";

export default function PostPage({ slug }: { slug: string }) {
  const post = postBySlug(slug);
  return post ? <Article key={slug} post={post} /> : <NotFoundPage />;
}

/** A post, built like the page of a project. The live drawing beside its parts follows the one being read. */
function Article({ post }: { post: Post }) {
  const text = useRef<HTMLDivElement>(null);
  const now = post.parts[useReading(text) ?? 0];
  const at = postHeads.findIndex((p) => p.slug === post.slug);
  const near = (i: number) => {
    const { slug, title, summary } = around(postHeads, i);
    return { href: `/blogs/${slug}`, name: title, rest: summary };
  };
  const projects = post.mine.links.flatMap(({ href }) => {
    const project = workBySlug(href.replace("/work/", ""));
    return project ? [{ label: splitTitle(project.title)[0], href }] : [];
  });
  const { check, refs } = post;
  const rows = check?.rows ?? [];
  return (
    <article>
      <Container className="pt-8 md:pt-12">
        <NumberedTop back={{ label: "Blogs", href: "/blogs" }} name={post.title} long about={post.summary} lead={post.description}>
          <PostSketch post={post} className="rounded-xl" />
        </NumberedTop>
        <Facts
          className="of-post"
          row={[
            { name: "Field", text: post.field },
            { name: "Reading time", text: `${post.minutes} ${post.minutes > 1 ? "minutes" : "minute"}` },
            { name: "Sources", text: `${post.sources.length}, at the end of the post` },
            { name: projects.length > 1 ? "From my projects" : "From my project", text: <LinkList links={projects} /> },
          ]}
        />
      </Container>
      <Numbered
        label="In this post"
        follow={{ count: post.parts.length, text, drawing: <NoteFigure key={now.figure} of={now} /> }}
        sections={[
          ...post.parts.map((part, i) => ({
            id: `part-${i + 1}`,
            title: part.title,
            content: (
              <>
                <div className="space-y-4 text-quiet">
                  {part.text.map((t, k) => (
                    <Piece key={k} of={t} refs={refs} />
                  ))}
                </div>
                <NoteFigure of={part} className="mt-8 lg:hidden" />
              </>
            ),
          })),
          ...(check ? [{
            id: "check",
            title: check.title,
            content: (
              <ul className="cells lg:grid-cols-2">
                {rows.map((r, i) => (
                  <li key={r.text} className={cn(rows.length % 2 === 1 && i === rows.length - 1 && "lg:col-span-2")}>
                    {r.name && <h3 className="mb-3 text-h3">{r.name}</h3>}
                    <p className="text-quiet">
                      <Linked text={r.text} refs={refs} />
                    </p>
                  </li>
                ))}
              </ul>
            ),
          }] : []),
          {
            id: "own-work",
            title: "From my own work",
            content: (
              <div className="space-y-4 text-quiet">
                {post.mine.text.map((t) => (
                  <p key={t}>{unbroken(t)}</p>
                ))}
                <ul className="list-disc space-y-1.5 pl-5 marker:text-accent">
                  {post.mine.links.map((l) => (
                    <li key={l.href}>
                      <AppLink href={l.href} className="link">
                        {l.label}
                      </AppLink>
                    </li>
                  ))}
                </ul>
              </div>
            ),
          },
          {
            id: "sources",
            title: "Sources",
            content: (
              <ol className="cells lg:grid-cols-2">
                {post.sources.map((s, i) => (
                  <li key={s.href} id={`source-${i + 1}`} className={cn("grid scroll-mt-24 grid-cols-[1.75rem_minmax(0,1fr)]", post.sources.length % 2 === 1 && i === post.sources.length - 1 && "lg:col-span-2")}>
                    <span className="tabular font-semibold text-accent">{i + 1}</span>
                    <span>
                      <AppLink href={s.href} className="link">
                        {s.label}
                      </AppLink>
                      <span className="mt-1 block text-small text-quiet">{s.note}</span>
                    </span>
                  </li>
                ))}
              </ol>
            ),
          },
        ]}
      />
      <Neighbors label="More posts" previous={near(at - 1)} next={near(at + 1)} />
    </article>
  );
}

/** One piece of the text of a part. */
function Piece({ of, refs }: { of: PostText; refs: TextLink[] }) {
  if (typeof of === "string") return <p><Linked text={of} refs={refs} /></p>;
  if ("formula" in of) return <Shown {...of.formula} />;
  const steps = "steps" in of;
  const List = steps ? "ol" : "ul";
  const points: PostPoint[] = steps ? of.steps : of.points;
  return (
    <List className={cn("space-y-2 marker:text-accent", steps ? "list-decimal pl-6" : "list-disc pl-5")}>
      {points.map((p) => (
        <li key={p.text}>
          {p.name && <strong className="font-semibold text-ink">{p.name}: </strong>}
          <Linked text={p.text} refs={refs} />
        </li>
      ))}
    </List>
  );
}

function Shown({ left, top, bottom, says }: Formula) {
  return (
    <p role="img" aria-label={says} data-loose className="flex items-center justify-center gap-3 py-2 font-serif text-title text-ink">
      <span>{small(left)}</span>
      {top && bottom && (
        <span className="text-center text-h3 font-normal">
          <span className="block border-b border-current px-3 pb-1.5">{small(top)}</span>
          <span className="block px-3 pt-1.5">{small(bottom)}</span>
        </span>
      )}
    </p>
  );
}

/** "C_FP" with a small FP below. */
const small = (text: string) => text.split(/_([A-Z]+)/).map((part, i) => (i % 2 ? <sub key={i} className="text-[max(0.65em,0.875rem)]">{part}</sub> : part));

/** A text in which the names of sources lead to them. A number stays with its unit. */
function Linked({ text, refs }: { text: string; refs: TextLink[] }) {
  const names = refs.map((r) => r.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  return (
    <>
      {text.split(new RegExp(`(${names})`)).map((piece, i) =>
        i % 2 ? (
          <AppLink key={i} href={refs.find((r) => r.label === piece)!.href} className="link">
            {piece}
          </AppLink>
        ) : (
          <span key={i}>{piece.replace(/(\d) (V|A|MW)\b/g, "$1\u00a0$2").split(/\b(C_[A-Z]+)/).map((s, k) => (k % 2 ? <span key={k}>{small(s)}</span> : unbroken(s)))}</span>
        ),
      )}
    </>
  );
}
