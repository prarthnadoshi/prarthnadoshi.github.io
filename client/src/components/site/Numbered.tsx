import { useRef, type ReactNode, type RefObject } from "react";
import type { TextLink } from "@shared/content/model";
import { Title } from "@/components/motion/Title";
import { useReading } from "@/hooks/use-reading";
import { AppLink } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Container, LinkList, unbroken } from "./parts";
import "./numbered.css";

export const two = (n: number) => String(n).padStart(2, "0");

/** The top of a project page, of a position and of a post: the list it belongs to, its name with what it is about, and its drawing. A `long` name is a sentence. */
export function NumberedTop({ back, name, long, about, lead, children }: { back: TextLink; name: string; long?: boolean; about: string; lead?: string; children: ReactNode }) {
  return (
    <>
      <AppLink href={back.href} className="link inline-flex min-h-[2.5rem] items-center text-small font-semibold text-accent">
        {back.label}
      </AppLink>
      <div className="mt-2 grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
        <div>
          <h1 className="font-serif">
            <span className={cn("block font-semibold", long ? "text-h1" : "text-display")}>
              {unbroken(name)}
              {!/[?!]$/.test(name) && (
                <span className="text-accent" aria-hidden="true">
                  .
                </span>
              )}
            </span>
            <span className="sr-only">: </span>
            <span className="mt-5 block text-title font-normal italic text-accent">{unbroken(about)}</span>
          </h1>
          {lead && <p className="mt-6 text-lead text-quiet">{unbroken(lead)}</p>}
        </div>
        {children}
      </div>
    </>
  );
}

/** A fact stands without the full stop of a sentence. */
const bare = (text: ReactNode) => (typeof text === "string" ? unbroken(text.replace(/\.$/, "")) : text);

interface Fact {
  name: string;
  text: ReactNode;
}

/** The facts in one row with lines between them. Under them runs `across`, beside the links where there are any. */
export function Facts({ row, across, links, className }: { row: Fact[]; across?: Fact; links?: TextLink[]; className: string }) {
  const fact = ({ name, text }: Fact) => (
    <>
      <dt className="text-small font-semibold text-accent">{name}</dt>
      <dd className="mt-1 font-semibold leading-snug">{bare(text)}</dd>
    </>
  );
  return (
    <dl className={cn("case-facts labels mt-12 md:mt-16", className)}>
      {row.map((f) => (
        <div key={f.name}>{fact(f)}</div>
      ))}
      {across && <div className="across">{fact(across)}</div>}
      {links && <div className="links">{fact({ name: links.length > 1 ? "Links" : "Link", text: <LinkList links={links} /> })}</div>}
    </dl>
  );
}

/**
 * Numbered sections under a line. The list of them stays in sight beside the text and marks the one being read. With
 * `follow`, a drawing stays beside the first sections and changes with the text; phones show one in each of them.
 */
export function Numbered({ label, sections, follow }: { label: string; sections: { id: string; title: string; content: ReactNode }[]; follow?: { count: number; text: RefObject<HTMLDivElement>; drawing: ReactNode } }) {
  const body = useRef<HTMLDivElement>(null);
  const reading = useReading(body, "", "[data-chapter]") ?? 0;
  const beside = follow?.count ?? 0;
  const drawn = sections.map((s, i) => (
    <section key={s.id} id={s.id} data-chapter="" data-read={i < beside ? "" : undefined} aria-labelledby={`${s.id}-title`} className={cn("ruled pb-14 pt-7 md:pb-20 md:pt-9", i === beside - 1 && "lg:min-h-[39rem]")}>
      <div className={cn("flex items-baseline gap-x-4", follow ? "mb-4 md:mb-5" : "mb-6 md:mb-8")}>
        <span className="tabular flex-none whitespace-nowrap text-small font-semibold text-accent" aria-hidden="true">
          {two(i + 1)} /
        </span>
        <Title id={`${s.id}-title`} className={cn("font-semibold", follow ? "text-title" : "text-h2")}>
          {s.title}
        </Title>
      </div>
      {s.content}
    </section>
  ));
  return (
    <>
      <div className="border-b border-rule" />
      <Container className="case-body pb-6 pt-10 md:pb-10 md:pt-16">
        <nav aria-label={label} className="case-list no-print">
          <p className="text-small font-semibold text-quiet">{label}</p>
          <ol>
            {sections.map((s, i) => (
              <li key={s.id}>
                <AppLink href={`#${s.id}`} aria-current={i === reading ? "location" : undefined}>
                  <span className="tabular flex-none text-small">{two(i + 1)}</span>
                  <span>{unbroken(s.title)}</span>
                </AppLink>
              </li>
            ))}
          </ol>
        </nav>
        <div ref={body} className="min-w-0">
          {follow && (
            <div className="grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
              <div ref={follow.text}>{drawn.slice(0, beside)}</div>
              <div className="pb-12 max-lg:hidden">
                <div className="sticky top-[calc(var(--header)+0.75rem)]">{follow.drawing}</div>
              </div>
            </div>
          )}
          {drawn.slice(beside)}
        </div>
      </Container>
    </>
  );
}
