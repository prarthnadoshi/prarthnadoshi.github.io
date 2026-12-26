import { about } from "@shared/content/about";
import { postHeads } from "@shared/content/blogs";
import { dossier } from "@shared/content/dossier";
import { hero } from "@shared/content/home";
import { labEntries } from "@shared/content/lab";
import { areaNames, type PostHead } from "@shared/content/model";
import { person } from "@shared/content/person";
import { questions, researchIntro } from "@shared/content/research";
import { roleBySlug, roleDates } from "@shared/content/roles";
import { inWords } from "@shared/content/words";
import { splitTitle, work, workBySlug } from "@shared/content/work";
import { unbroken } from "@/components/site/parts";
import { PostSketch } from "@/components/site/PostList";
import { Viz } from "@/components/viz/Viz";
import "@/components/studio/studio.css";

interface Card {
  title: string;
  /** The end of the title, in italics. */
  accent?: string;
  line: string;
  foot: string;
  /** The project whose visual stands beside the title, or the post whose drawing does. Without either the portrait does. */
  visual?: string;
  post?: PostHead;
}

function cardFor(slug: string): Card {
  const project = workBySlug(slug);
  if (project) {
    const [name, rest] = splitTitle(project.title);
    return { title: name, line: rest, foot: areaNames[project.area], visual: slug };
  }
  const post = postHeads.find((p) => p.slug === slug);
  if (post) return { title: post.title, line: post.summary, foot: post.field, post };
  const role = roleBySlug(slug);
  if (role) return { title: role.titleShort ?? role.title, line: `${role.org}, ${roleDates(role)}`, foot: "Experience", visual: role.visual };
  switch (slug) {
    case "work":
      return { title: `${inWords(work.length)} projects`, line: "AI agents, machine learning, connected-vehicle data and power electronics", foot: "Projects", visual: "mindsyncx-platform" };
    case "research":
      return { title: researchIntro.title, line: `${inWords(labEntries.length)} live models, two papers and ${inWords(questions.length).toLowerCase()} open problems`, foot: "Lab & research", visual: "multiphase-buck-converter" };
    case "blogs":
      return { title: "Blogs", line: "AI products, machine learning, vehicle data and power electronics", foot: person.headline };
    case "about":
      return { title: about.title.join(" "), accent: about.accent, line: person.line, foot: "About" };
    case "dossier":
      return { title: dossier.title, line: person.line, foot: person.headline };
    default:
      return { title: hero.title.join(" "), accent: hero.accent, line: person.line, foot: person.headline };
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
      {card.visual || card.post ? (
        <div className="absolute right-[56px] top-1/2 z-[1] w-[520px] -translate-y-1/2">
          {card.visual && <Viz slug={card.visual} />}
          {card.post && <PostSketch post={card.post} className="rounded-lg" />}
        </div>
      ) : (
        <img src="/images/studio-800.jpg" alt="" width={630} height={630} className="card-photo absolute bottom-0 right-0 h-[630px] w-[630px]" />
      )}
      {/* Nothing in the column may shrink: tests/og.py fails a card whose text does not fit. */}
      <div className="absolute inset-y-0 left-0 z-[1] flex w-[624px] flex-col py-[52px] pl-[60px] pr-[36px] [&>*]:shrink-0">
        <p className="text-[27px] font-semibold">{person.name}</p>
        {/* The padding shows the lowest strokes of the last line, which the edge of a clamped text would cut. */}
        <h1 className={`-mb-[0.2em] mt-auto line-clamp-5 pb-[0.2em] text-inherit leading-[1.05] tracking-[-0.022em] ${size}`}>
          {card.title}
          {card.accent && <em> {card.accent}</em>}
        </h1>
        <p className="mt-6 line-clamp-5 text-[27px] leading-[1.3]">{unbroken(card.line)}</p>
        <p className="mb-auto mt-6 text-[23px] font-medium text-white/75">{card.foot}</p>
      </div>
    </div>
  );
}
