import { splitTitle, workBySlug } from "@shared/content/work";
import { AppLink } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Viz } from "@/components/viz/Viz";
import { unbroken } from "./parts";

/** A project as its own moving visual, with its name and what it is, or a name and a line given for it. The whole card leads to its page. */
export function ProjectCard({ slug, heading: Heading = "h4", large = false, name: given, line, className }: { slug: string; heading?: "h3" | "h4"; large?: boolean; name?: string; line?: string; className?: string }) {
  const project = workBySlug(slug)!;
  const name = given ?? splitTitle(project.title)[0];
  const rest = line ?? project.result;
  return (
    <article className={cn("group relative", className)}>
      <Viz slug={slug} className="arrive" />
      <Heading className={cn("mt-4 font-semibold leading-snug", large ? "text-h3" : "text-[1.1875rem]")}>
        <AppLink href={`/work/${slug}`} className="title-link after:absolute after:inset-0 after:content-['']">
          {name}
          <span className="sr-only">: {rest}</span>
        </AppLink>
      </Heading>
      <p aria-hidden="true" className="mt-1 text-[1rem] leading-normal text-quiet">
        {unbroken(rest)}
      </p>
    </article>
  );
}
