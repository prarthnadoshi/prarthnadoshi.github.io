import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight, BriefcaseBusiness, GraduationCap } from "lucide-react";
import { education } from "@shared/content/education";
import { career } from "@shared/content/home";
import { roleDates, roles } from "@shared/content/roles";
import { workBySlug } from "@shared/content/work";
import { AppLink } from "@/lib/nav";
import "./career.css";

interface Stay {
  startIso: string;
  endIso?: string;
}

const stays: Stay[] = [...roles, ...education];
/** A column begins wherever a position or a degree does. */
const starts = [...new Set(stays.map((s) => s.startIso))].sort();
const newestFirst = [...stays].sort((a, b) => b.startIso.localeCompare(a.startIso));

/** The column a stay begins with, and the one that begins when it is over. */
const from = (stay: Stay) => starts.indexOf(stay.startIso) + 1;
const to = (stay: Stay) => starts.filter((s) => !stay.endIso || s < stay.endIso).length + 1;
const style = (values: Record<`--${string}`, number>) => values as CSSProperties;

function Stop({ stay, area, when, name, org, fact, icon }: { stay: Stay; area?: string; when: string; name: ReactNode; org: string; fact: string; icon: ReactNode }) {
  return (
    <li className="career-stop" style={style({ "--from": from(stay), "--to": to(stay), "--turn": newestFirst.indexOf(stay) })} data-area={area} data-now={!stay.endIso || undefined} data-last={stay === newestFirst.at(-1) || undefined}>
      <span className="career-mark" aria-hidden="true">
        {icon}
      </span>
      <p className="text-small text-quiet">{when}</p>
      <h4 className="mt-1 text-[1.1875rem] font-semibold leading-[1.3]">{name}</h4>
      <p className="career-org mt-1 text-[1rem] font-medium leading-[1.4]">{org}</p>
      <p className="mt-2 text-[1rem] leading-[1.4] text-balance">{fact}</p>
    </li>
  );
}

/** Positions and degrees on one line of time: what was work stands on it, what was study hangs from it. */
export function CareerLine() {
  return (
    <div className="career labels" style={style({ "--columns": starts.length })}>
      <div className="career-lane">
        <h3 className="text-h3">
          <BriefcaseBusiness aria-hidden="true" />
          {career.work.name}
        </h3>
        <p>{career.work.text}</p>
      </div>
      <ol className="career-work">
        {roles.map((r) => (
          <Stop
            key={r.slug}
            stay={r}
            area={workBySlug(r.visual)?.area}
            when={roleDates(r)}
            name={
              <AppLink href={`/experience/${r.slug}`} className="group after:absolute after:inset-0 after:content-['']">
                <span className="title-link">{r.title}</span>
                <ArrowUpRight className="ml-1 inline-block h-[1.125rem] w-[1.125rem] align-[-0.15em] text-accent transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </AppLink>
            }
            org={r.org}
            fact={r.fact}
            icon={<BriefcaseBusiness />}
          />
        ))}
      </ol>
      <p className="career-years tabular" aria-hidden="true">
        {starts.map((s, i) => (
          <span key={s} style={{ gridColumn: i + 1 }}>
            {s.slice(0, 4)}
          </span>
        ))}
        <span>Now</span>
      </p>
      {/* In the free end of its lane: after the last degree. */}
      <div className="career-lane" style={style({ "--from": to(education[0]) })}>
        <h3 className="text-h3">
          <GraduationCap aria-hidden="true" />
          {career.school.name}
        </h3>
        <p>{career.school.text}</p>
      </div>
      <ol className="career-school">
        {education.map((e) => (
          <Stop key={e.degree} stay={e} when={e.when} name={e.degree} org={e.school} fact={e.grade} icon={<GraduationCap />} />
        ))}
      </ol>
    </div>
  );
}
