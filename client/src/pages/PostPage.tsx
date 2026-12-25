import { useRef } from "react";
import { postHeads } from "@shared/content/blogs";
import type { Post } from "@shared/content/model";
import { postBySlug } from "@shared/content/posts";
import { Title } from "@/components/motion/Title";
import { NoteFigure } from "@/components/notes";
import { BackLink, Container, Details, LinkList, Neighbors, Section, split } from "@/components/site/parts";
import { useReading } from "@/hooks/use-reading";
import { AppLink } from "@/lib/nav";
import NotFoundPage from "./NotFoundPage";

export default function PostPage({ slug }: { slug: string }) {
  const post = postBySlug(slug);
  return post ? <Article key={slug} post={post} /> : <NotFoundPage />;
}

/**
 * The text on the left and a live drawing on the right, which follows the part being read. The last part is at least as
 * high as a drawing, so that the drawing can stay beside it. On a phone each part has its own.
 */
function Article({ post }: { post: Post }) {
  const text = useRef<HTMLDivElement>(null);
  const reading = useReading(text);
  const now = post.parts[reading ?? 0];
  const at = postHeads.findIndex((p) => p.slug === post.slug);
  const near = (i: number) => postHeads[i] && { href: `/blogs/${postHeads[i].slug}`, name: postHeads[i].title, rest: postHeads[i].summary };
  return (
    <article>
      <Container className="grid gap-x-16 pb-10 pt-10 md:pb-16 md:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
        <div>
          <BackLink href="/blogs">Blogs</BackLink>
          <h1 className="text-h1">{post.title}</h1>
          <p className="mt-6 text-lead">{post.summary}</p>
          <p className="mt-5" data-area={post.area}>
            <span className="font-medium text-[rgb(var(--area))]">{post.field}</span> <span className="text-quiet">/ {post.minutes} min read</span>
          </p>
          <div ref={text} className="mt-10 md:mt-14">
            {post.parts.map((part) => (
              <section key={part.title} data-read="" className="ruled py-9 md:py-14 lg:last:min-h-[36rem]">
                <h2 className="text-title">{part.title}</h2>
                <div className="mt-4 space-y-4">
                  {part.text.map((t) => (
                    <p key={t}>
                      <Cited text={t} />
                    </p>
                  ))}
                </div>
                <NoteFigure of={part} className="mt-8 lg:hidden" />
              </section>
            ))}
          </div>
        </div>
        <div className="max-lg:hidden">
          <div className="sticky top-[calc(var(--header)+0.75rem)]">
            <NoteFigure key={now.figure} of={now} />
          </div>
        </div>
      </Container>

      <Section id="check" title={post.check.title} tint>
        <Details rows={post.check.rows.map((r) => ({ name: r.name, text: <Cited text={r.text} /> }))} />
      </Section>

      <section aria-labelledby="mine-title" className="py-16 md:py-24">
        <Container className={`${split} gap-y-12`}>
          <div>
            <Title id="mine-title" className="text-h2">
              From my own work
            </Title>
            <p className="mt-6">{post.mine.text}</p>
            <p className="mt-4">
              See <LinkList links={post.mine.links} />.
            </p>
          </div>
          <div>
            <h2 className="text-h3">Sources</h2>
            <ol className="mt-4">
              {post.sources.map((s, i) => (
                <li key={s.href} id={`source-${i + 1}`} className="ruled grid scroll-mt-24 grid-cols-[1.75rem_minmax(0,1fr)] py-4">
                  <span className="tabular text-quiet">{i + 1}</span>
                  <span>
                    <AppLink href={s.href} className="link">
                      {s.label}
                    </AppLink>
                    <span className="mt-1 block text-small text-quiet">{s.note}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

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
          piece
        ),
      )}
    </>
  );
}
