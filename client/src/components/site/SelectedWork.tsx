import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { practice, selected } from "@shared/content/home";
import { splitTitle, work, workBySlug } from "@shared/content/work";
import { AppLink } from "@/lib/nav";
import { Container, NumberedHead, unbroken } from "./parts";
import { nodes, Sketch } from "./Sketch";
import "./selected.css";

/** The fields of work in one row under the first screen. */
export function Practice() {
  return (
    <nav aria-label={practice.title} className="border-b border-rule">
      <Container className="lg:grid lg:grid-cols-[auto_repeat(4,minmax(0,1fr))]">
        <p className="flex items-center py-5 text-small text-quiet lg:py-9 lg:pr-6">{practice.title}</p>
        {practice.areas.map((a, i) => (
          <AppLink key={a.href} href={a.href} className="group flex min-h-[3.5rem] items-center gap-4 border-t border-rule lg:gap-3 lg:border-l lg:border-t-0 lg:px-4 xl:px-6">
            <span className="tabular text-small text-accent">{`0${i + 1}`}</span>
            <span className="title-link font-medium">{a.label}</span>
          </AppLink>
        ))}
      </Container>
    </nav>
  );
}

const picked = selected.projects.map((p) => ({ ...p, project: workBySlug(p.slug)! }));

/** Four projects in one row, one from each field, and the way to all of them. */
export function SelectedWork() {
  return (
    <section id="selected" aria-labelledby="selected-title" className="py-16 md:py-24">
      <Container>
        <NumberedHead id="selected-title" number="01" index={selected.index} title={selected.title} more={{ label: `View all ${work.length} projects`, href: "/work" }}>
          {selected.text}
        </NumberedHead>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {picked.map(({ project, ...p }) => (
            <li key={p.slug} className="picked group">
              <Sketch area={project.area} name={p.field}>
                {sketches[p.slug]}
              </Sketch>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="mt-1.5 text-h3 lg:min-h-[2lh]">
                    <AppLink href={`/work/${p.slug}`} className="title-link after:absolute after:inset-0 after:content-['']">
                      {splitTitle(project.title)[0]}
                    </AppLink>
                  </h3>
                  <span className="round-go lg:max-xl:hidden" aria-hidden="true">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </div>
                <p className="mb-5 mt-3 text-quiet lg:text-[1rem] lg:leading-[1.5]">{unbroken(project.card.text)}</p>
                <ul className="mt-auto flex flex-wrap gap-x-5 gap-y-1 border-t border-rule pt-4 text-small text-quiet">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** One line drawing per project. */
const sketches: Record<string, ReactNode> = {
  /* An application in the middle, and what it is connected to. */
  actionbridge: (
    <>
      <path className="faint dashed" d="M204 141h46l64 52M530 141h-46l-64 52" />
      <path className="lead" pathLength="1" d="M367 131v-30" />
      <path className="lead" pathLength="1" d="M367 232v32" />
      <path className="lead" pathLength="1" d="M314 151l-64 50h-86" />
      <path className="lead" pathLength="1" d="M420 151l64 50h86" />
      <path className="lead" pathLength="1" d="M250 201v39" />
      <path className="lead" pathLength="1" d="M484 201v39" />
      <rect x="314" y="131" width="106" height="101" rx="9" className="chip" />
      <path d="M351 164l-17 17 17 17M373 160l-12 43M383 164l17 17-17 17" />
      {nodes([
        [367, 93],
        [367, 272],
        [196, 141],
        [538, 141],
        [156, 201],
        [578, 201],
        [250, 248],
        [484, 248],
      ])}
    </>
  ),
  /* A film of a hand wash, and the step the model names in every frame of it. */
  "hand-hygiene-vision": (
    <>
      <rect x="127" y="212" width="480" height="54" rx="7" className="faint" />
      <path className="faint" d="M187 212v54M247 212v54M307 212v54M367 212v54M427 212v54M487 212v54M547 212v54" />
      <path className="faint" d={Array.from({ length: 8 }, (_, i) => `M${157 + i * 60} 226c-6 8-9 12-9 17a9 9 0 0 0 18 0c0-5-3-9-9-17z`).join("")} />
      <path className="faint dashed" d="M247 170v42M367 134v78M487 98v114" />
      <path className="lead strong" pathLength="1" d="M127 170h120v-36h120v-36h120v-36h120" />
      {nodes([
        [127, 170],
        [247, 134],
        [367, 98],
        [487, 62],
        [607, 62],
      ])}
    </>
  ),
  /* One trip through a network of roads. */
  "telematics-at-scale": (
    <>
      <path className="faint" d="M153 153l76-22M229 131l6 133M229 131l96 86M137 245l98 19M235 264l90-47M325 217l36-58M325 217l93-100M361 159l57-42M418 117l24 136M418 117l124 86M325 217l117 36M542 203l48 61" />
      <path className="lead strong" pathLength="1" d="M137 245l92-114 132 28 81 94 100-50 54-56" />
      {nodes([
        [153, 153],
        [229, 131],
        [137, 245],
        [235, 264],
        [325, 217],
        [361, 159],
        [418, 117],
        [442, 253],
        [542, 203],
        [596, 147],
        [590, 264],
      ])}
    </>
  ),
  /* Two phases that switch in turn, and the current of the first: it climbs while its switch is on. */
  "multiphase-buck-converter": (
    <>
      <path className="faint" d="M138 113v155M121 236h489" />
      <path className="faint dashed" d="M138 236h108v-74h72v74h78v-74h72v74h78v-74h64" />
      <path className="faint strong" d="M138 244l42 12 72-32 78 32 72-32 78 32 74-32 58 24" />
      <path className="lead strong" pathLength="1" d="M138 210h42v-77h72v77h78v-77h72v77h78v-77h74v77h58" />
      {nodes([
        [252, 210],
        [402, 210],
        [554, 210],
      ])}
    </>
  ),
};
