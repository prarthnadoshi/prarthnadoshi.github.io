import { useRef } from "react";
import { postHeads } from "@shared/content/blogs";
import type { Post } from "@shared/content/model";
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
  const rows = post.check.rows;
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
                  {part.text.map((t) => (
                    <p key={t}>
                      <Cited text={t} />
                    </p>
                  ))}
                </div>
                <NoteFigure of={part} className="mt-8 lg:hidden" />
              </>
            ),
          })),
          {
            id: "check",
            title: post.check.title,
            content: (
              <ul className="cells lg:grid-cols-2">
                {rows.map((r, i) => (
                  <li key={r.name} className={cn(rows.length % 2 === 1 && i === rows.length - 1 && "lg:col-span-2")}>
                    <h3 className="text-h3">{r.name}</h3>
                    <p className="mt-3 text-quiet">
                      <Cited text={r.text} />
                    </p>
                  </li>
                ))}
              </ul>
            ),
          },
          {
            id: "own-work",
            title: "From my own work",
            content: (
              <div className="space-y-4 text-quiet">
                <p>{post.mine.text}</p>
                <p>
                  See <LinkList links={post.mine.links} />.
                </p>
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

/** A text in which "[2]" leads to the second source. */
function Cited({ text }: { text: string }) {
  return (
    <>
      {text.split(/ ?\[(\d+)\]/).map((piece, i, all) =>
        i % 2 ? (
          <sup key={i} className="pl-0.5 text-[0.9375rem]">
            {i > 1 && !all[i - 1] && ", "}
            <AppLink href={`#source-${piece}`} className="link" aria-label={`Source ${piece}`}>
              {piece}
            </AppLink>
          </sup>
        ) : (
          unbroken(piece)
        ),
      )}
    </>
  );
}
