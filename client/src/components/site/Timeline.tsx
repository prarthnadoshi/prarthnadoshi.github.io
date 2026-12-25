import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { achievements } from "@shared/content/dossier";
import { education } from "@shared/content/education";
import { roleDates, roles } from "@shared/content/roles";
import { AppLink } from "@/lib/nav";

/** One stop on a line of time: when and where, what and with whom, and what came of it. */
function Stop({ when, where, name, href, org, now, children }: { when: string; where: string; name: string; href?: string; org: string; now?: boolean; children: ReactNode }) {
  return (
    <li data-now={now || undefined}>
      <p className="timeline-when">
        {when} <span className="text-small font-normal text-quiet">{where}</span>
      </p>
      <div>
        <h3 className="text-h3">
          {href ? (
            <AppLink href={href} className="group">
              <span className="title-link">{name}</span>
              <ArrowUpRight className="ml-1.5 inline-block h-5 w-5 align-[-0.15em] text-accent transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </AppLink>
          ) : (
            name
          )}
        </h3>
        <p className="mt-1 font-medium text-accent">{org}</p>
        {children}
      </div>
    </li>
  );
}

/** The positions, newest first, each with what it came to. */
export function Positions({ labelledBy }: { labelledBy: string }) {
  return (
    <ol aria-labelledby={labelledBy} className="timeline">
      {roles.map((r) => (
        <Stop key={r.slug} when={roleDates(r)} where={r.location} name={r.title} href={`/experience/${r.slug}`} org={r.org} now={!r.endIso}>
          <ul className="timeline-points">
            {achievements[r.slug].map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </Stop>
      ))}
    </ol>
  );
}

/** The degrees, newest first. */
export function Degrees({ labelledBy }: { labelledBy: string }) {
  return (
    <ol aria-labelledby={labelledBy} className="timeline">
      {education.map((e) => (
        <Stop key={e.degree} when={e.when} where={e.place} name={e.degree} org={e.school}>
          <p className="mt-2.5">
            {e.grade}. {e.note}
          </p>
        </Stop>
      ))}
    </ol>
  );
}
