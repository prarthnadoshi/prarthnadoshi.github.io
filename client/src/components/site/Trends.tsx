import { useState } from "react";
import type { Trend } from "@shared/content/model";
import { splitTitle, workBySlug } from "@shared/content/work";
import { LinkList } from "@/components/site/parts";
import { VizStage } from "@/components/viz/VizStage";
import { AppLink } from "@/lib/nav";

/**
 * What is changing in the field, one row for each shift. A row opens to what is happening, who reports it and my own
 * work on it, and on wide screens the project behind that work moves beside the list. One row is open at a time.
 */
export function Trends({ trends }: { trends: Trend[] }) {
  const [open, setOpen] = useState(0);
  const slug = trends[open].visual;
  return (
    <div className="grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
      <div>
        {trends.map((t, i) => (
          <details key={t.trend} name="trends" open={i === 0} onToggle={(e) => e.currentTarget.open && setOpen(i)} className="trend ruled">
            <summary className="flex min-h-[3.75rem] cursor-pointer items-center justify-between gap-6 py-3.5">
              <h3 className="text-h3">{t.trend}</h3>
              <span className="plus" aria-hidden="true" />
            </summary>
            <div className="max-w-text pb-7">
              <p>
                {t.now}{" "}
                <span className="text-quiet">
                  Source:{" "}
                  <AppLink href={t.source.href} className="link">
                    {t.source.label}
                  </AppLink>
                  .
                </span>
              </p>
              <div className="mt-4 rounded-lg bg-accent-soft px-5 py-4">
                <p>
                  <strong>My work.</strong> {t.mine}
                </p>
                <p className="mt-2 font-medium">
                  <LinkList links={t.links} />
                </p>
              </div>
            </div>
          </details>
        ))}
      </div>
      <div className="max-lg:hidden">
        <div className="sticky top-24">
          <VizStage slug={slug} />
          <p className="mt-3 text-small text-quiet">
            From my work:{" "}
            <AppLink href={`/work/${slug}`} className="link">
              {splitTitle(workBySlug(slug)!.title)[0]}
            </AppLink>
          </p>
        </div>
      </div>
    </div>
  );
}
