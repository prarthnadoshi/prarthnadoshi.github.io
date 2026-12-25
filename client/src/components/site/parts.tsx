import { Fragment, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Result, Row, TextLink } from "@shared/content/model";
import { Title } from "@/components/motion/Title";
import { Button } from "@/components/ui/button";
import { AppLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-page px-5 md:px-8", className)}>{children}</div>;
}

/**
 * A titled part of a page. With `aside`, the title stays in the left column while the content passes beside it. With
 * `columns`, the two paragraphs of the introduction stand next to each other.
 */
export function Section({ id, title, intro, children, aside = false, columns = false, tint = false, className }: { id: string; title: string; intro?: ReactNode; children: ReactNode; aside?: boolean; columns?: boolean; tint?: boolean; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("py-16 md:py-24", tint && "bg-bench", className)}>
      <Container className={cn(aside && "grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]")}>
        <div className={aside ? "self-start lg:sticky lg:top-28" : "mb-9 md:mb-11"}>
          <Title id={`${id}-title`} className="text-h2">
            {title}
          </Title>
          {intro && <div className={cn("mt-4 text-quiet", !aside && "text-lead", columns ? "grid gap-x-16 gap-y-3 lg:grid-cols-2" : "space-y-3")}>{intro}</div>}
        </div>
        <div className="min-w-0">{children}</div>
      </Container>
    </section>
  );
}

/** The top of a page: what it is about on the left, and what it looks like on the right. `below` runs across both. */
export function PageTop({ children, visual, below }: { children: ReactNode; visual?: ReactNode; below?: ReactNode }) {
  return (
    <Container className="pb-14 pt-10 md:pb-20 md:pt-14">
      <div className={cn(visual && "grid items-center gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]")}>
        <div>{children}</div>
        {visual}
      </div>
      {below}
    </Container>
  );
}

/** The way back to the list a page belongs to, above its title. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <AppLink href={href} className="link mb-4 inline-flex min-h-[2.5rem] items-center text-[1rem] font-medium text-quiet">
      {children}
    </AppLink>
  );
}

/** The site's one column grid: a name on the left, what there is to say about it on the right. */
export const split = "grid gap-x-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]";

/** Rows of terms and what they mean, set like a datasheet. With `href`, the term leads to its page. */
export function Rows({ rows }: { rows: (Row & { href?: string })[] }) {
  return (
    <dl>
      {rows.map((r) => (
        <div key={r.name} className={cn(split, "ruled gap-y-1.5 py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]")}>
          <dt className="text-[1.1875rem] font-semibold leading-[1.35]">
            {r.href ? (
              <AppLink href={r.href} className="title-link">
                {r.name}
              </AppLink>
            ) : (
              r.name
            )}
          </dt>
          <dd>{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Short passages with a name each, two to a row: the technical details of a project, the duties of a role, a checklist. */
export function Details({ rows, className }: { rows: { name: string; text: ReactNode }[]; className?: string }) {
  return (
    <dl className={cn("grid gap-x-16 md:grid-cols-2", className)}>
      {rows.map((r) => (
        <div key={r.name} className="ruled py-6 md:py-7">
          <dt className="text-h3 font-semibold">{r.name}</dt>
          <dd className="mt-2">{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Names of tools or skills, separated by commas. A name never breaks across two lines. */
export function Names({ of }: { of: string[] }) {
  return (
    <>
      {of.map((name, i) => (
        <Fragment key={name}>
          {i > 0 && ", "}
          <span className="whitespace-nowrap">{name}</span>
        </Fragment>
      ))}
    </>
  );
}

/** Measured results: the number first, then what it counts and where it comes from. */
export function Results({ results, className }: { results: Result[]; className?: string }) {
  return (
    <dl className={cn("grid gap-x-12 md:grid-cols-3", className)}>
      {results.map((r) => (
        <div key={r.label} className="ruled flex flex-col py-5 md:py-6">
          <dt className="order-2 mt-1.5 font-semibold leading-snug">{r.label}</dt>
          <dd className="order-1 font-serif text-[clamp(2.375rem,3.6vw,3.25rem)] leading-none tracking-[-0.02em] text-accent">{r.value}</dd>
          <dd className="order-3 mt-2 text-small text-quiet">{r.context}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A line of text in which words with a hyphen stay whole. */
export const unbroken = (text: string) => text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part));

/** A name and, under it, what the thing is. Words like "business-card" stay whole. */
export function SplitTitle({ name, rest, restClass }: { name: string; rest: string; restClass?: string }) {
  return (
    <>
      {name}
      {rest && (
        <>
          <span className="sr-only">: </span>
          <span className={cn("block font-normal text-quiet", restClass)}>{unbroken(rest)}</span>
        </>
      )}
    </>
  );
}

/** The story beside its measured results. Role pages open the same way. */
export function Story({ brief, results }: { brief: string[]; results: Result[] }) {
  return (
    <section aria-label="The story and the results" className="bg-bench py-16 md:py-24">
      <Container className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
        <div className="space-y-5 text-lead">
          {brief.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
        <Results results={results} className="lg:grid-cols-1 lg:[&>*:first-child]:pt-0 lg:[&>*:first-child]:before:hidden" />
      </Container>
    </section>
  );
}

interface Neighbor {
  href: string;
  name: string;
  rest: string;
}

/** The pages before and after this one. */
export function Neighbors({ label, previous, next }: { label: string; previous?: Neighbor; next?: Neighbor }) {
  const side = (n: Neighbor | undefined, word: string) =>
    n && (
      <AppLink href={n.href} className="group block border-t border-rule py-8 md:py-10">
        <span className="text-small text-quiet">{word}</span>
        <span className="title-link mt-1.5 block text-h3 font-semibold">{n.name}</span>
        <span className="mt-1 block text-quiet">{n.rest}</span>
      </AppLink>
    );
  return (
    <nav aria-label={label} className="no-print">
      <Container className="grid pb-6 md:grid-cols-2 md:gap-x-14">
        <div>{side(previous, "Previous")}</div>
        <div>{side(next, "Next")}</div>
      </Container>
    </nav>
  );
}

/** Links to related pages, in a sentence. */
export function LinkList({ links, last = "and" }: { links: TextLink[]; last?: "and" | "or" }) {
  return (
    <>
      {links.map((l, i) => (
        <span key={l.href}>
          {i > 0 && (i === links.length - 1 ? ` ${last} ` : ", ")}
          <AppLink href={l.href} className="link">
            {l.label}
          </AppLink>
        </span>
      ))}
    </>
  );
}

/** The head of a numbered section of the home page: what it holds, its heading, and a sentence beside the way to all of it. */
export function NumberedHead({ id, number, index, title, more, children, className }: { id: string; number: string; index: string; title: string; more: TextLink; children: ReactNode; className?: string }) {
  return (
    <>
      <p className="text-small text-quiet">
        {number} / <span className="text-accent">{index}</span>
      </p>
      <Title id={id} className="mt-3 text-h2">
        {title}
      </Title>
      <div className={cn("mt-5 flex flex-col items-start gap-y-6 lg:flex-row lg:items-center lg:gap-x-12", className)}>
        <p className="text-lead text-quiet lg:flex-1">{children}</p>
        <Button asChild variant="outline" className="flex-none">
          <AppLink href={more.href}>
            {more.label}
            <ArrowUpRight aria-hidden="true" />
          </AppLink>
        </Button>
      </div>
    </>
  );
}
