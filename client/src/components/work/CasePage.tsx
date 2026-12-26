import { areaNames, caseSections, type CaseSection, type WorkStory } from "@shared/content/model";
import { splitTitle, work } from "@shared/content/work";
import { Facts, Numbered, NumberedTop, two } from "@/components/site/Numbered";
import { Container } from "@/components/site/parts";
import { Viz } from "@/components/viz/Viz";
import { Blocks } from "./blocks";

/** The page of a project: its name and what it is beside its drawing, a row of facts, and the eight sections of every project. */
export function CasePage({ project }: { project: WorkStory }) {
  const { facts, sections } = project.page;
  const [lead, ...more] = project.brief;
  const [name, about] = splitTitle(project.title);
  const row = facts.slice(0, -1);
  const blocks = (id: CaseSection) => (id === "overview" ? [{ kind: "text" as const, text: [more] }] : sections[id]);
  return (
    <>
      <Container className="pt-8 md:pt-12">
        <NumberedTop back={{ label: areaNames[project.area], href: `/work#${project.area}` }} name={name} about={about} lead={lead}>
          <Viz slug={project.slug} top figure={`Fig. ${two(work.indexOf(project) + 1)}`} />
        </NumberedTop>
        <Facts row={row} across={facts[facts.length - 1]} links={project.links} className={`of-${row.length}`} />
      </Container>
      <Numbered label="In this case study" sections={(Object.keys(caseSections) as CaseSection[]).map((id) => ({ id, title: caseSections[id], content: <Blocks of={blocks(id)} /> }))} />
    </>
  );
}
