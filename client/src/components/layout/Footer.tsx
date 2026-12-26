import { foot } from "@shared/content/menu";
import { person } from "@shared/content/person";
import { Reach } from "@/components/site/Reach";
import { AppLink } from "@/lib/nav";

export function Footer() {
  return (
    <footer className="site-chrome site-foot on-dark text-[0.875rem] leading-[1.5] text-screen-quiet">
      {/* Four equal columns on a wide page. The third begins where the text of the last word above it begins. */}
      <div className="mx-auto grid max-w-page gap-x-8 gap-y-5 px-5 py-5 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)] md:px-8 lg:grid-cols-4 lg:py-6">
        <address className="not-italic">
          <span className="block font-serif text-[1.1875rem] font-semibold leading-[1.3] text-screen-ink">{person.name}</span>
          <span className="block">{person.headline}</span>
          <span className="block">{person.location}</span>
          <Reach className="mt-1.5" />
        </address>
        <nav aria-label="Footer" className="grid grid-cols-[repeat(3,auto)] justify-between gap-x-4 md:grid-cols-3 md:gap-x-8 lg:col-span-3">
          {foot.map((g) => (
            <div key={g.name}>
              <h2 className="mb-0.5 font-sans text-small font-bold leading-[1.6] text-screen-ink">{g.name}</h2>
              <ul>
                {g.links.map((l) => (
                  <li key={l.href}>
                    <AppLink href={l.href} className="inline-flex min-h-[2rem] items-center decoration-trace-1 decoration-2 underline-offset-4 transition-colors duration-150 hover:text-screen-ink hover:underline lg:min-h-[1.5rem]">
                      {l.label}
                      {l.href.endsWith(".pdf") && <span className="sr-only"> (PDF)</span>}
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
