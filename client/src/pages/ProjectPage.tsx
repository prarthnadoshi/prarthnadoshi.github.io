import { splitTitle, work, workBySlug } from "@shared/content/work";
import { around, Neighbors } from "@/components/site/parts";
import { CasePage } from "@/components/work/CasePage";
import NotFoundPage from "./NotFoundPage";

export default function ProjectPage({ slug }: { slug: string }) {
  const project = workBySlug(slug);
  if (!project) return <NotFoundPage />;
  const at = work.indexOf(project);
  const near = (i: number) => {
    const { slug, title } = around(work, i);
    const [name, rest] = splitTitle(title);
    return { href: `/work/${slug}`, name, rest };
  };
  return (
    <article>
      <CasePage project={project} />
      <Neighbors label="More projects" previous={near(at - 1)} next={near(at + 1)} />
    </article>
  );
}
