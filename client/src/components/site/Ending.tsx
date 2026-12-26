import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { TextLink } from "@shared/content/model";
import { Title } from "@/components/motion/Title";
import { AppLink } from "@/lib/nav";
import { Container, unbroken } from "./parts";

/**
 * The last word of a page, on the wall of the first screen: a title that ends in italics over what you can do, and
 * beside them the text. The foot of the page goes on under it on the same wall. On a phone the text comes first.
 */
export function Ending({ id, title, accent, text, links = [], children }: { id: string; title: string; accent: string; text: string[]; links?: TextLink[]; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="ending on-dark">
      <Container className="grid gap-x-8 gap-y-6 pb-12 pt-14 md:gap-y-7 md:pb-14 md:pt-16 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
        <Title id={`${id}-title`} className="text-h1">
          {title} <em>{accent}</em>
        </Title>
        <div className="space-y-3 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-2.5">
          {text.map((t) => (
            <p key={t}>{unbroken(t)}</p>
          ))}
        </div>
        <div className="no-print flex flex-wrap items-center gap-x-5 gap-y-2 self-start 2xl:gap-x-7">
          {children}
          {links.length > 0 && (
            <ul className="grid w-full grid-cols-2 gap-x-5 sm:flex sm:w-auto 2xl:gap-x-7">
              {links.map((l) => (
                <li key={l.href}>
                  <AppLink href={l.href} className="group inline-flex min-h-[3rem] items-center gap-2 whitespace-nowrap text-[1.0625rem] font-semibold">
                    <span className="title-link">{l.label}</span>
                    {l.href.endsWith(".pdf") && <span className="sr-only">(PDF)</span>}
                    <ArrowUpRight className="h-[1.125rem] w-[1.125rem] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </AppLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </section>
  );
}
