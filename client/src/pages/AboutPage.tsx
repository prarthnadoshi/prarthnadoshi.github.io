import { ArrowUpRight, BadgeCheck, CarFront, CircuitBoard, CodeXml, Megaphone, UsersRound, type LucideIcon } from "lucide-react";
import { about } from "@shared/content/about";
import { Title } from "@/components/motion/Title";
import { Container, unbroken } from "@/components/site/parts";
import { Rising, Studio } from "@/components/studio/Studio";
import { AppLink } from "@/lib/nav";
import "@/components/site/selected.css";

const signs: Record<string, LucideIcon> = {
  "AI product teams": UsersRound,
  "EcoCAR, Virginia Tech": CarFront,
  "Capstone team": CircuitBoard,
  "Code for Kids": CodeXml,
  "Developer Student Clubs": Megaphone,
};

export default function AboutPage() {
  const { principle, certificates, leadership } = about;
  return (
    <>
      <Studio>
        <Container className="flex flex-col justify-center pb-12 lg:min-h-[36rem] lg:pt-20">
          <h1 className="text-h1">
            {about.title.map((line, i) => (
              <span key={line} className="sm:block sm:whitespace-nowrap">
                <Rising from={i}>{line}</Rising>{" "}
              </span>
            ))}
          </h1>
          <p className="after-title mt-6 max-w-[38rem] text-lead xl:max-w-[42rem]">{about.lead}</p>
        </Container>
      </Studio>

      <section aria-labelledby="principle-title" className="py-16 md:py-24">
        <Container className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="self-start lg:sticky lg:top-28">
            <p className="text-small text-accent">{principle.label}</p>
            <Title id="principle-title" className="mt-3 text-h2">
              {principle.title.map((line) => (
                <span key={line} className="block">
                  {line}{" "}
                </span>
              ))}
            </Title>
          </div>
          <div className="space-y-5 text-lead lg:pt-8">
            {principle.text.map((t) => (
              <p key={t}>{unbroken(t)}</p>
            ))}
            <p className="pt-2 text-[1rem] font-semibold">{principle.signed}</p>
          </div>
        </Container>
      </section>

      <section id="certificates" aria-labelledby="certificates-title" className="bg-bench py-16 md:py-24">
        <Container>
          <Title id="certificates-title" className="text-h2">
            {certificates.title}
          </Title>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 md:mt-10 xl:grid-cols-4">
            {certificates.items.map((c) => (
              <li key={c.href} className="picked group p-6">
                <p className="flex items-center gap-2.5 text-small text-quiet">
                  <BadgeCheck className="h-5 w-5 flex-none text-accent" strokeWidth={1.75} aria-hidden="true" />
                  {c.issuer}
                </p>
                <h3 className="mb-6 mt-4 text-[1.1875rem] font-semibold leading-[1.35]">{c.label}</h3>
                <AppLink href={c.href} className="mt-auto flex items-center justify-between border-t border-rule pt-4 font-semibold after:absolute after:inset-0 after:content-['']">
                  <span>
                    <span className="title-link">Verify</span>
                    <span className="sr-only">: {c.label}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-accent transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </AppLink>
              </li>
            ))}
          </ul>

          <Title id="leadership" className="mt-16 text-h2 md:mt-20">
            {leadership.title}
          </Title>
          <ul className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 md:mt-10 lg:grid-cols-3 xl:grid-cols-5">
            {leadership.items.map((l) => {
              const Sign = signs[l.name];
              return (
                <li key={l.name} className="ruled pt-6">
                  <Sign className="h-6 w-6 text-accent" strokeWidth={1.75} aria-hidden="true" />
                  <h3 className="mt-3 text-[1.1875rem] font-semibold leading-[1.35]">{l.name}</h3>
                  <p className="mt-2 text-[1rem] leading-[1.5] text-quiet">{unbroken(l.text)}</p>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <nav aria-label="Where to go next" className="py-12 md:py-16">
        <Container className="grid gap-x-12 md:grid-cols-3">
          {about.links.map((l) => (
            <AppLink key={l.href} href={l.href} className="ruled group flex items-center justify-between gap-6 py-6 md:py-8">
              <span className="title-link text-h3 font-semibold">{l.label}</span>
              <span className="round-go" aria-hidden="true">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </AppLink>
          ))}
        </Container>
      </nav>
    </>
  );
}
