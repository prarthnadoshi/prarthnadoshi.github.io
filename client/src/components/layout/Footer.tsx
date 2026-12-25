import { ArrowUpRight } from "lucide-react";
import { footer } from "@shared/content/footer";
import { person } from "@shared/content/person";
import { AppLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function Footer() {
  return (
    <footer className="site-chrome bg-bench text-small">
      <div className="mx-auto grid max-w-page gap-x-16 gap-y-7 px-5 py-8 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:items-baseline">
        <div>
          <p className="text-[1.1875rem] font-semibold leading-[1.35]">{person.name}</p>
          <p className="mt-1.5 text-quiet">{person.line}</p>
          <p className="mt-2.5 flex flex-wrap items-baseline gap-x-5 text-quiet">
            <AppLink href={`mailto:${person.email}`} className="link py-0.5 font-medium text-ink">
              {person.email}
            </AppLink>
            {person.location}
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-[repeat(3,auto)] sm:justify-between">
          {footer.groups.map((g) => (
            <div key={g.title} className={g.leaves ? "max-sm:col-span-2" : undefined}>
              <h2 className="font-sans font-medium text-quiet">{g.title}</h2>
              <ul className={cn("mt-0.5", g.leaves && "max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-8")}>
                {g.links.map((l) => (
                  <li key={l.href}>
                    <AppLink
                      href={l.href}
                      target={g.leaves ? "_blank" : undefined}
                      className="inline-flex min-h-[2.25rem] items-center gap-1 text-ink lg:min-h-[1.625rem] decoration-accent decoration-2 underline-offset-4 hover:underline"
                    >
                      {l.label}
                      {g.leaves && (
                        <>
                          <ArrowUpRight className="h-3.5 w-3.5 flex-none text-quiet" aria-hidden="true" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </>
                      )}
                    </AppLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
