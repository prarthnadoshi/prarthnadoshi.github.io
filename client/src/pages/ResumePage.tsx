import { Download, Printer } from "lucide-react";
import { documents, person } from "@shared/content/person";
import { glance, resume } from "@shared/content/resume";
import { Button } from "@/components/ui/button";
import { socialLinks } from "@/lib/profile-links";

const bare = (href: string) => href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/**
 * The one-page résumé as a web page, in the order and the words of the PDF (shared/content/resume.ts). No phone number and no
 * photo: the public site never shows a phone number.
 */
export default function ResumePage() {
  return (
    <div className="resume-page mx-auto max-w-page px-5 pb-16 pt-8 md:px-8 md:pb-20 md:pt-12 print:max-w-none print:p-0">
      <div className="no-print mb-14 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
        <div>
          <h1 className="text-h1">Résumé</h1>
          <p className="mt-4 max-w-text text-lead">The short version first. The full page follows, in the same words as the PDF.</p>
          <dl className="mt-8">
            {glance.map((g) => (
              <div key={g.name} className="ruled grid gap-x-8 gap-y-0.5 py-3.5 sm:grid-cols-[9rem_minmax(0,1fr)]">
                <dt className="text-quiet">{g.name}</dt>
                <dd className="font-semibold">{g.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="lg:pt-3">
          <h2 className="text-h3">Download the PDF</h2>
          <ul className="mt-4">
            {Object.values(documents).map((d) => (
              <li key={d.href} className="ruled">
                <a href={d.href} download className="group flex items-start gap-4 py-4">
                  <Download className="mt-1 h-5 w-5 flex-none transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden="true" />
                  <span>
                    <span className="title-link block font-semibold">{d.label}</span>
                    <span className="block text-small text-quiet">{d.note}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <Button variant="outline" className="mt-5" onClick={() => window.print()}>
            <Printer aria-hidden="true" />
            Print this page
          </Button>
        </div>
      </div>

      <article aria-label={`Résumé of ${person.name}`} className="resume-sheet light mx-auto max-w-[48rem] rounded-xl border border-rule bg-white p-6 text-ink md:p-12 print:max-w-none print:rounded-none print:border-0 print:p-0">
        <header className="text-center">
          <p className="text-[2.25rem] font-semibold leading-tight tracking-[-0.02em]">{person.name}</p>
          <p className="mt-1 text-[1.125rem] font-semibold">{resume.headline}</p>
          <p className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[0.9375rem] text-quiet">
            <span>Ahmedabad, India</span>
            <a href={`mailto:${person.email}`} className="underline underline-offset-2">
              {person.email}
            </a>
            {socialLinks.map((l) => (
              <a key={l.href} href={l.href} className="underline underline-offset-2">
                {bare(l.href)}
              </a>
            ))}
          </p>
        </header>

        <ResumeSection title="Education">
          {resume.education.map((e) => (
            <div key={e.school} className="mt-3 first:mt-0">
              <div className="items-baseline justify-between gap-x-4 sm:flex print:flex">
                <h3 className="text-[1.125rem]">{e.school}</h3>
                <p className="text-[0.9375rem] font-semibold">{e.dates}</p>
              </div>
              <div className="items-baseline justify-between gap-x-4 text-[0.9375rem] italic text-quiet sm:flex print:flex">
                <p>
                  {e.degree}; <span className="font-semibold not-italic">{e.gpa}</span>
                </p>
                <p>{e.location}</p>
              </div>
            </div>
          ))}
        </ResumeSection>

        <ResumeSection title="Industry and research experience">
          {resume.experience.map((r) => (
            <div key={r.org} className="mt-4 first:mt-0 [break-inside:avoid]">
              <div className="items-baseline justify-between gap-x-4 sm:flex print:flex">
                <h3 className="text-[1.125rem]">{r.org}</h3>
                <p className="text-[0.9375rem] font-semibold">{r.dates}</p>
              </div>
              <div className="items-baseline justify-between gap-x-4 text-[0.9375rem] italic text-quiet sm:flex print:flex">
                <p>{r.title}</p>
                <p>{r.location}</p>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[1rem]">
                {r.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </ResumeSection>

        <ResumeSection title="Technical skills">
          <ul className="space-y-1 text-[1rem]">
            {resume.skills.map((s) => (
              <li key={s.area}>
                <span className="font-semibold">{s.area}:</span> {s.items}
              </li>
            ))}
          </ul>
        </ResumeSection>

        <ResumeSection title="Publications">
          <ol className="list-decimal space-y-2 pl-5 text-[1rem]" data-coauthors>
            {resume.publications.map((p) => (
              <li key={p.title}>
                {p.authors}. “{p.title}.” <span className="italic">{p.venue}</span>.
              </li>
            ))}
          </ol>
        </ResumeSection>
      </article>
    </div>
  );
}

function ResumeSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <h2 className="border-b-2 border-ink pb-1 text-[1.1875rem]">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
