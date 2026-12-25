import { labEntries, labIntro } from "@shared/content/lab";
import { areaNames, type LabEntry } from "@shared/content/model";
import { Model } from "@/components/lab";
import { CancellationCurve } from "@/components/lab/BuckScope";
import { Title } from "@/components/motion/Title";
import { Container, LinkList, split } from "@/components/site/parts";
import { AppLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

export default function LabPage() {
  return (
    <>
      <Container className="grid gap-x-16 gap-y-10 pb-14 pt-10 md:pb-20 md:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
        <div>
          <h1 className="text-h1">Try the ideas yourself</h1>
          <p className="mt-6 max-w-[38rem] text-lead">{labIntro}</p>
        </div>
        <nav aria-label="Models on this page">
          <ol>
            {labEntries.map((e) => (
              <li key={e.id} className="ruled">
                <AppLink href={`#${e.id}`} className="group flex min-h-[3.5rem] items-baseline justify-between gap-6 py-3.5">
                  <span className="title-link text-[1.1875rem] font-medium leading-snug">{e.title}</span>
                  <span className="flex-none text-small text-quiet max-sm:hidden">{areaNames[e.area]}</span>
                </AppLink>
              </li>
            ))}
          </ol>
        </nav>
      </Container>
      {labEntries.map((e, i) => (
        // The last one stays white, so that the tint of the footer shows where the footer begins.
        <Entry key={e.id} entry={e} tint={(labEntries.length - i) % 2 === 0} />
      ))}
    </>
  );
}

/** One model with what it shows and how it is computed. */
function Entry({ entry: e, tint }: { entry: LabEntry; tint: boolean }) {
  return (
    <section id={e.id} aria-labelledby={`${e.id}-title`} className={cn("py-16 md:py-24", tint && "bg-bench")}>
      <Container>
        <div className={`${split} gap-y-5 pb-9`}>
          <Title id={`${e.id}-title`} className="text-h2">
            {e.title}
          </Title>
          <div className="max-w-text space-y-4">
            {e.text.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
        <Model id={e.id} />
        <div className="mt-8 grid gap-x-16 gap-y-5 md:grid-cols-2">
          <p className="ruled pt-5">
            <strong>How it is computed.</strong> {e.method}
          </p>
          <p className="ruled pt-5">
            <strong>The work behind it.</strong> <LinkList links={e.usedIn} />.
          </p>
        </div>
        {e.id === "buck" && (
          <div className="mt-10">
            <CancellationCurve />
          </div>
        )}
      </Container>
    </section>
  );
}
