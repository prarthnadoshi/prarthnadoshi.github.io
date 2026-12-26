import { person } from "@shared/content/person";
import { AppLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

/** The two ways to reach me, as logos: small on the dark foot of the page, large on paper. The address itself is written nowhere on the site. */
export function Reach({ large, className }: { large?: boolean; className?: string }) {
  const [linkedin] = person.links;
  const way = cn("grid place-items-center transition-colors duration-150", large ? "h-11 w-11 rounded-lg border border-rule bg-sheet text-accent hover:border-accent hover:text-ink" : "h-6 w-6 text-screen-ink hover:text-trace-1");
  const mark = cn("fill-current", large ? "h-6 w-6" : "h-5 w-5");
  return (
    <span className={cn("flex", large ? "gap-3" : "-ml-0.5 gap-2.5", className)}>
      <AppLink href={`mailto:${person.email}`} className={way} title="Email" aria-label="Email Prarthana">
        <svg viewBox="0 0 24 24" className={mark} aria-hidden="true">
          <path d="M3.5 4h17A1.5 1.5 0 0 1 22 5.5v.9l-10 6.2L2 6.4v-.9A1.5 1.5 0 0 1 3.5 4ZM2 8.8l10 6.2 10-6.2v9.7a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5Z" />
        </svg>
      </AppLink>
      <AppLink href={linkedin.href} target="_blank" className={way} title={linkedin.label} aria-label={`${linkedin.label} (opens in a new tab)`}>
        <svg viewBox="0 0 24 24" className={mark} aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      </AppLink>
    </span>
  );
}
