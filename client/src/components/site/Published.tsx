import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { published } from "@shared/content/home";
import { papers } from "@shared/content/papers";
import { splitTitle, workBySlug } from "@shared/content/work";
import { AppLink } from "@/lib/nav";
import { Container, NumberedHead, unbroken } from "./parts";
import { nodes, Sketch } from "./Sketch";
import "./selected.css";

/** The papers side by side: what each one found and my part in it, and the ways to the paper and to the work behind it. */
export function Published() {
  return (
    <section id="research" aria-labelledby="research-title" className="py-16 md:py-24">
      <Container>
        <NumberedHead id="research-title" number="03" index={published.index} title={published.title} more={published.more}>
          {published.text}
        </NumberedHead>
        <ul className="mt-10 grid gap-5 lg:grid-cols-2">
          {papers.map((p) => {
            const behind = workBySlug(p.work)!;
            return (
              <li key={p.id} className="picked picked-wide group">
                <Sketch area={behind.area} name={`Presented at ${p.venueShort}`} wide>
                  {sketches[p.id]}
                </Sketch>
                <div className="flex items-start justify-between gap-5 px-5 pt-5">
                  <h3 className="mt-1.5 text-h3">
                    <AppLink href={`/research#${p.id}`} className="title-link after:absolute after:inset-0 after:content-['']">
                      {p.title}
                    </AppLink>
                  </h3>
                  <span className="round-go max-sm:hidden" aria-hidden="true">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </div>
                <div className="space-y-3 px-5 pb-5 pt-3 text-quiet lg:text-[1rem] lg:leading-[1.5]">
                  <p>{unbroken(p.finding)}</p>
                  <p>
                    <strong className="font-semibold text-ink">My part.</strong> {unbroken(p.mineShort)}
                  </p>
                </div>
                <p className="mx-5 flex flex-wrap gap-x-7 gap-y-2 border-t border-rule pb-5 pt-4 font-medium lg:text-[1rem]">
                  <AppLink href={p.links[0].href} className="link relative z-10">
                    Read on IEEE Xplore<span className="sr-only">: {p.title}</span>
                  </AppLink>
                  <AppLink href={p.links[1].href} className="link relative z-10">
                    PDF on arXiv<span className="sr-only">: {p.title}</span>
                  </AppLink>
                  <AppLink href={`/work/${p.work}`} className="link relative z-10">
                    The engineering behind it<span className="sr-only">: {splitTitle(behind.title)[0]}</span>
                  </AppLink>
                </p>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

const trips = ["M524 110h92l34-30h142l34 30h224", "M524 172h150l34 30h142l34-30h166", "M524 238h84l28 24h176l28-24h210"];
const dots = [
  [58, 122], [88, 208], [118, 158], [146, 252], [168, 108], [194, 190], [222, 238], [244, 136], [288, 178], [306, 244], [326, 110], [350, 206], [374, 150], [394, 254], [404, 94],
] as const;
/** The same road twice: as OpenStreetMap has it, and as the state does. */
const open: [number, number][] = [[60, 222], [190, 182], [330, 200], [460, 136], [600, 162], [740, 108], [880, 146], [1030, 104]];
const state: [number, number][] = [[66, 268], [198, 230], [334, 248], [470, 186], [604, 212], [750, 158], [886, 196], [1032, 154]];
const line = (at: [number, number][]) => `M${at.map((p) => p.join(" ")).join("L")}`;

/** One line drawing per paper. What matters in it stands in the middle, since a phone shows no more. */
const sketches: Record<string, ReactNode> = {
  /* Scattered points on the left, whole trips on the right. */
  ali2025telematics: (
    <>
      <g className="faint">
        {dots.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="5" />
        ))}
      </g>
      <path className="faint dashed" d="M452 126l72-16M430 180l94-8M448 220l76 18" />
      {trips.map((d) => (
        <path key={d} className="lead strong" pathLength="1" d={d} />
      ))}
      {nodes([[452, 126], [430, 180], [448, 220], [524, 110], [650, 80], [792, 80], [936, 110], [1050, 110], [524, 172], [616, 172], [708, 202], [850, 202], [970, 172], [1050, 172], [524, 238], [636, 262], [724, 262], [840, 238], [944, 238], [1050, 238]])}
    </>
  ),
  /* Both maps of a road, and which point of the one belongs to which point of the other. */
  ali2025conflation: (
    <>
      <path className="faint" d={open.map(([x, y], i) => `M${x} ${y}L${state[i].join(" ")}`).join("")} />
      <path className="faint dashed" d={line(state)} />
      <path className="lead strong" pathLength="1" d={line(open)} />
      {nodes([...open, ...state])}
    </>
  ),
};
