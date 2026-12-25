import type { CSSProperties } from "react";
import type { WorkStory } from "@shared/content/model";
import { Container } from "@/components/site/parts";
import { Scene } from "./scenes";

/** How it works, step by step: the text on the left, and beside it a frame whose scene changes with the step. */
export function Steps({ title, intro, items }: NonNullable<WorkStory["steps"]>) {
  return (
    <section id="how" aria-labelledby="how-title" className="py-16 md:py-24">
      <Container>
        <h2 id="how-title" className="text-h2">
          {title}
        </h2>
        <p className="mt-4 max-w-text text-lead text-quiet">{intro}</p>
        <ol className="steps mt-10 md:mt-16" style={{ "--count": items.length } as CSSProperties}>
          {items.map((s, i) => (
            <li key={s.title} className="step" style={{ "--i": i } as CSSProperties}>
              <div className="step-text">
                <h3 className="text-h3">
                  <span className="tabular mr-3 text-accent">{i + 1}</span>
                  {s.title}
                </h3>
                <p className="mt-4 max-w-text">{s.text}</p>
              </div>
              <div className="step-place">
                <Scene id={s.scene} title={`Step ${i + 1} of ${items.length}`} className="step-scene" />
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
