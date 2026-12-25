import { hero } from "@shared/content/home";
import { labEntries } from "@shared/content/lab";
import { areaNames } from "@shared/content/model";
import { person } from "@shared/content/person";
import { researchIntro } from "@shared/content/research";
import { roleBySlug, roleDates } from "@shared/content/roles";
import { inWords } from "@shared/content/words";
import { splitTitle, work, workBySlug } from "@shared/content/work";
import { unbroken } from "@/components/site/parts";
import { Viz } from "@/components/viz/Viz";
import "@/components/studio/studio.css";

interface Card {
  title: string;
  line: string;
  foot: string;
  /** The project whose visual stands beside the title. Without one the portrait does. */
  visual?: string;
}

function cardFor(slug: string): Card {
  const project = workBySlug(slug);
  if (project) {
    const [name, rest] = splitTitle(project.title);
    return { title: name, line: rest, foot: areaNames[project.area], visual: slug };
  }
  const role = roleBySlug(slug);
  if (role) return { title: role.titleShort ?? role.title, line: `${role.org}, ${roleDates(role)}`, foot: "Experience", visual: role.visual };
  switch (slug) {
    case "work":
      return { title: `${inWords(work.length)} projects`, line: "AI agents, machine learning, connected-vehicle data and power electronics", foot: "Projects", visual: "mindsyncx-platform" };
    case "lab":
      return { title: "Try the ideas yourself", line: "A website turned into an API, a power converter, an AI agent that has to prove its answer", foot: `${inWords(labEntries.length)} live models`, visual: "multiphase-buck-converter" };
    case "research":
      return { title: researchIntro.title, line: "Machine learning for power electronics, and agents that can be trusted to act", foot: "Research", visual: "power-electronics" };
    case "about":
      return { title: "From converters to language models", line: person.line, foot: "About" };
    case "resume":
      return { title: "Résumé", line: person.line, foot: person.headline };
    default:
      return { title: hero.title, line: person.line, foot: person.headline };
  }
}

/**
 * A 1200 by 630 card that tests/og.py photographs into client/public/og/{slug}.png: the title of the page on the
 * studio wall, beside the portrait or the project's own visual. The route is noindex and has no header or footer.
 */
export default function OgPage({ slug }: { slug: string }) {
  const card = cardFor(slug);
  const longest = Math.max(...card.title.split(" ").map((w) => w.length));
  const size = card.title.length <= 12 ? "text-[104px]" : card.title.length <= 26 && longest <= 12 ? "text-[74px]" : card.title.length <= 46 ? "text-[56px]" : "text-[48px]";
  return (
    <div className="card-wall relative h-[630px] w-[1200px] overflow-hidden" data-og-ready="true">
      {card.visual ? (
        <div className="absolute right-[56px] top-1/2 z-[1] w-[520px] -translate-y-1/2">
          <Viz slug={card.visual} />
        </div>
      ) : (
        <img src="/images/studio-800.jpg" alt="" width={630} height={630} className="card-photo absolute bottom-0 right-0 h-[630px] w-[630px]" />
      )}
      {/* Nothing in the column may shrink: tests/og.py fails a card whose text does not fit. */}
      <div className="absolute inset-y-0 left-0 z-[1] flex w-[624px] flex-col py-[52px] pl-[60px] pr-[36px] [&>*]:shrink-0">
        <p className="text-[27px] font-semibold">{person.name}</p>
        <h1 className={`mt-auto line-clamp-5 text-inherit leading-[1.05] tracking-[-0.022em] ${size}`}>{card.title}</h1>
        <p className="mt-6 line-clamp-4 text-[27px] leading-[1.3]">{unbroken(card.line)}</p>
        <p className="mb-auto mt-6 text-[23px] font-medium text-white/75">{card.foot}</p>
      </div>
    </div>
  );
}
