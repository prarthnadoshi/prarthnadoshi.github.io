import type { WorkStory } from "@shared/content/model";
import { Section, split } from "@/components/site/parts";
import { cn } from "@/lib/utils";

/** Who decides, what is written down and how it stops. A table on wide screens, one block per row on narrow ones. */
export function ControlTable({ title, intro, rows }: NonNullable<WorkStory["control"]>) {
  const heads = ["Who decides", "What is written down", "How it is stopped"];
  return (
    <Section id="control" title={title} intro={<p>{intro}</p>} tint>
      <table className="w-full border-collapse text-left max-lg:block">
        <thead className="max-lg:sr-only">
          <tr>
            <th scope="col" className="w-[22%] pb-3">
              <span className="sr-only">What happens</span>
            </th>
            {heads.map((h) => (
              <th key={h} scope="col" className="pb-3 pr-8 text-small font-semibold text-quiet">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-lg:block">
          {rows.map((r) => (
            <tr key={r.what} className="border-t border-rule align-top max-lg:block max-lg:py-6">
              <th scope="row" className="py-6 pr-8 text-h3 font-semibold max-lg:block max-lg:p-0">
                {r.what}
              </th>
              {[r.decides, r.recorded, r.stopped].map((cell, i) => (
                <td key={heads[i]} className="py-6 pr-8 max-lg:block max-lg:px-0 max-lg:pb-0 max-lg:pt-3">
                  <span aria-hidden="true" className="block text-small font-semibold text-quiet lg:hidden">
                    {heads[i]}
                  </span>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

/** A real failure, the rule it led to, and what that rule changed. */
export function Lesson({ title, paragraphs, cases }: NonNullable<WorkStory["lesson"]>) {
  return (
    <Section id="lesson" title={title}>
      <div className={cn(split, "gap-y-9")}>
        <dl className="self-start">
          {cases.map((c) => {
            const same = c.before === c.after;
            return (
              <div key={c.name} className="ruled py-5">
                <dt className="font-semibold">{c.name}</dt>
                <dd className={cn("mt-1", !same && "text-quiet line-through decoration-2")}>{c.before}</dd>
                {!same && <dd className="mt-1 inline-block rounded-md bg-accent-soft px-2 font-semibold">{c.after}</dd>}
              </div>
            );
          })}
        </dl>
        <div className="max-w-text space-y-4">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </Section>
  );
}
