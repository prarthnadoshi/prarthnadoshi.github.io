import { inWords } from "@shared/content/words";
import { work } from "@shared/content/work";
import { PageTop } from "@/components/site/parts";
import { Viz } from "@/components/viz/Viz";
import { AppLink } from "@/lib/nav";

export default function NotFoundPage() {
  return (
    <PageTop visual={<Viz slug="actionbridge" />}>
      <h1 className="text-h1">This page does not exist</h1>
      <p className="mt-6 text-lead">The link may be old, or the address may have a typo. These pages are here:</p>
      <ul className="mt-6 max-w-[30rem]">
        {[
          ["/", "Home page"],
          ["/work/actionbridge", "ActionBridge, any website turned into actions for an AI agent"],
          ["/work", `All ${inWords(work.length).toLowerCase()} projects`],
          ["/research", "Lab, research and papers"],
          ["/dossier", "Résumé and academic CV"],
        ].map(([href, label]) => (
          <li key={href} className="ruled">
            <AppLink href={href} className="title-link flex min-h-[3.25rem] items-center py-3 text-[1.1875rem] font-medium leading-snug">
              {label}
            </AppLink>
          </li>
        ))}
      </ul>
    </PageTop>
  );
}
