import { Download, FileText } from "lucide-react";
import { dossier, glance, skills } from "@shared/content/dossier";
import { career } from "@shared/content/home";
import { menu } from "@shared/content/menu";
import { documents } from "@shared/content/person";
import { Title } from "@/components/motion/Title";
import { Contact } from "@/components/site/Contact";
import { Reach } from "@/components/site/Reach";
import { Degrees, Positions } from "@/components/site/Timeline";
import { Toolkit } from "@/components/site/Toolkit";
import { Container, LinkList, Section, unbroken } from "@/components/site/parts";
import { cn } from "@/lib/utils";
import "@/components/site/selected.css";

/** Everything a résumé holds, with the résumés and the academic CV as files. No phone number: the site never shows it. */
export default function DossierPage() {
  return (
    <>
      <Container className="pb-16 pt-10 md:pb-24 md:pt-14">
        <p className="text-small text-accent">{dossier.label}</p>
        <h1 className="mt-3 text-h1">{dossier.title}</h1>
        <p className="mt-4 text-h3 font-semibold text-accent">{dossier.line}</p>
        <p className="mt-5 text-lead">{dossier.text}</p>
        <Reach large className="mt-6" />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {Object.values(documents).map((d) => (
            <li key={d.href} className="picked group p-6">
              <p className="flex items-center gap-2.5 text-small text-quiet">
                <FileText className="h-5 w-5 flex-none text-accent" strokeWidth={1.75} aria-hidden="true" />
                {d.kind}
              </p>
              <h2 className="mt-4 font-sans text-h3 font-semibold">{d.name}</h2>
              <p className="mb-6 mt-2 text-quiet">{d.note}</p>
              <a href={d.href} download className="mt-auto flex items-center justify-between border-t border-rule pt-4 font-semibold after:absolute after:inset-0 after:content-['']">
                <span>
                  <span className="title-link">Download</span>
                  <span className="sr-only">: {d.label}</span>
                </span>
                <Download className="h-5 w-5 text-accent transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <section id="scan" aria-labelledby="scan-title" className="pt-16 md:pt-20">
          <Title id="scan-title" className="text-h2">
            10-second overview
          </Title>
          <dl className="mt-8 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {glance.map((g) => (
              <div key={g.name} className={cn("ruled py-6", g.items && (g.items.length > 2 ? "sm:col-span-full" : "lg:col-span-2"))}>
                <dt className="text-small text-quiet">{g.name}</dt>
                {g.text && <dd className="mt-1.5 text-[1.1875rem] font-semibold leading-[1.4]">{g.text}</dd>}
                {g.links && (
                  <dd className="mt-1.5">
                    <LinkList links={g.links} />
                  </dd>
                )}
                {g.items && (
                  <dd>
                    <ul className={cn("mt-1.5 grid gap-x-12 gap-y-4 text-[1.1875rem] font-semibold leading-[1.4] sm:grid-cols-2", g.items.length > 2 && "xl:grid-cols-4")}>
                      {g.items.map((t) => (
                        <li key={t}>{unbroken(t)}</li>
                      ))}
                    </ul>
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </section>
      </Container>

      <Section id="experience" title="Professional experience" intro={<p>{career.work.text}</p>} tint>
        <Positions labelledBy="experience-title" />
      </Section>

      {/* On the same ground as the positions: both are lines of time. */}
      <Section id="education" title="Education" tint className="pt-0 md:pt-0">
        <Degrees labelledBy="education-title" />
      </Section>

      <Section id="skills" title="Technical skills" className="pb-8 md:pb-12">
        <Toolkit groups={skills} />
      </Section>

      <Contact links={menu.filter((m) => m.href !== "/dossier")} />
    </>
  );
}
