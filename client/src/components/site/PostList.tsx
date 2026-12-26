import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { PostHead } from "@shared/content/model";
import { AppLink } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { unbroken } from "./parts";
import { nodes, Sketch } from "./Sketch";
import "./selected.css";

/** Posts as cards, each with its drawing, its field and what it is about. The first one runs across the page. */
export function PostCards({ posts }: { posts: PostHead[] }) {
  return (
    <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p, i) => (
        <li key={p.slug} data-area={p.area} className={cn("picked picked-post group", i === 0 && "post-first sm:col-span-full")}>
          <PostSketch post={p} />
          <div className={cn("flex flex-1 flex-col p-5", i === 0 && "lg:p-9")}>
            <div className="flex items-start justify-between gap-3">
              <h2 className={i === 0 ? "text-title" : "mt-1.5 font-sans text-h3 font-semibold"}>
                <AppLink href={`/blogs/${p.slug}`} className="title-link after:absolute after:inset-0 after:content-['']">
                  {p.title}
                </AppLink>
              </h2>
              <span className="round-go" aria-hidden="true">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </div>
            <p className={cn("mb-5 mt-3 text-quiet", i === 0 && "text-lead")}>{unbroken(p.summary)}</p>
            <p className="mt-auto flex justify-between gap-5 border-t border-rule pt-4 text-small text-quiet">
              <span className="text-[rgb(var(--area))]">{p.field}</span>
              <span>{p.minutes} min read</span>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Posts between thin lines, without the drawings: number, field and reading time, title and what it is about. */
export function NoteList({ posts }: { posts: PostHead[] }) {
  return (
    <ol className="border-b border-rule">
      {posts.map((p, i) => (
        <li key={p.slug} data-area={p.area} className="group relative flex items-center gap-x-5 border-t border-rule py-8 md:gap-x-8 md:py-10">
          <p className="tabular text-small text-quiet max-sm:hidden">{`0${i + 1}`}</p>
          <div className="min-w-0 flex-1">
            <p className="text-small text-quiet">
              <span className="text-[rgb(var(--area))]">{p.field}</span> / {p.minutes} min read
            </p>
            <h3 className="mt-2 text-h3">
              <AppLink href={`/blogs/${p.slug}`} className="title-link after:absolute after:inset-0 after:content-['']">
                {p.title}
              </AppLink>
            </h3>
            <p className="mt-2 text-quiet">{unbroken(p.summary)}</p>
          </div>
          <span className="round-go" aria-hidden="true">
            <ArrowRight className="h-5 w-5" />
          </span>
        </li>
      ))}
    </ol>
  );
}

export function PostSketch({ post, className }: { post: PostHead; className?: string }) {
  return (
    <Sketch area={post.area} className={className}>
      {sketches[post.slug]}
    </Sketch>
  );
}

const gate = (x: number) => (
  <g key={x}>
    <rect x={x - 37} y="86" width="74" height="112" rx="9" className="chip" />
    <path d={`M${x - 14} 143l10 11 20-24`} />
  </g>
);

const sketches: Record<string, ReactNode> = {
  /* Four gates in a row. What does not pass falls out. */
  "what-an-ai-agent-has-to-prove": (
    <>
      <path className="faint dashed" d="M298 206v40M574 206v40" />
      <path className="faint" d="M289 254l18 18M307 254l-18 18M565 254l18 18M583 254l-18 18" />
      <path className="lead strong" pathLength="1" d="M60 142h614" />
      {[160, 298, 436, 574].map(gate)}
      {nodes([
        [60, 142],
        [674, 142],
      ])}
    </>
  ),
  /* Points in any order above, and the three trips they belong to below. */
  "from-gps-points-to-whole-trips": (
    <>
      <g className="faint">
        {nodes(
          [
            [112, 62],
            [176, 38],
            [231, 84],
            [288, 44],
            [343, 76],
            [402, 36],
            [446, 82],
            [512, 50],
            [571, 88],
            [634, 56],
          ],
          6,
        )}
      </g>
      <path className="faint" d="M60 252h614M291 240v24M457 240v24" />
      <path className="lead strong" pathLength="1" d="M90 218c30-96 130-96 160 0" />
      <path className="lead strong" pathLength="1" d="M332 218c14-58 70-58 84 0" />
      <path className="lead strong" pathLength="1" d="M500 218c30-96 130-96 160 0" />
      {nodes([
        [90, 218],
        [130, 218],
        [170, 218],
        [210, 218],
        [250, 218],
        [332, 218],
        [374, 218],
        [416, 218],
        [500, 218],
        [540, 218],
        [580, 218],
        [620, 218],
        [660, 218],
      ])}
    </>
  ),
  /* Four currents that take turns, and what is left of their ripple in the sum. */
  "why-interleave-a-buck-converter": (
    <>
      <path className="faint" d="M60 235L125 161L214 235L279 161L368 235L433 161L522 235L587 161L676 235M60 203L98 235L163 161L252 235L317 161L406 235L471 161L560 235L625 161L676 203M60 172L137 235L202 161L291 235L356 161L445 235L510 161L599 235L664 161L676 172M60 191L86 161L176 235L240 161L330 235L394 161L484 235L548 161L638 235L676 191" />
      <path className="lead strong" pathLength="1" d="M60 90L86 74L98 90L125 74L137 90L163 74L176 90L202 74L214 90L240 74L252 90L279 74L291 90L317 74L330 90L356 74L368 90L394 74L406 90L433 74L445 90L471 74L484 90L510 74L522 90L548 74L560 90L587 74L599 90L625 74L638 90L664 74L676 90" />
    </>
  ),
  /* A page of text, and the one line that answers the question under a lens. */
  "when-a-rag-answer-is-wrong": (
    <>
      <rect x="96" y="36" width="262" height="230" rx="10" className="faint" />
      <path className="faint" d="M128 80h178M128 116h126M128 188h146M128 224h92" />
      <path className="lead strong" pathLength="1" d="M128 152h198h122" />
      <circle cx="524" cy="140" r="76" className="chip" />
      <path className="strong" d="M580 196l56 56" />
      <path className="lead strong" pathLength="1" d="M484 152h80" />
      <path className="faint" d="M496 116h56" />
    </>
  ),
  /* Stated confidence against how often the model was right. */
  "what-90-percent-confidence-means": (
    <>
      <path className="faint" d="M206 36v226h330" />
      <path className="faint dashed" d="M206 262L536 40" />
      <path className="faint" d="M236 262v-46M276 262v-66M316 262v-82M356 262v-94M396 262v-104M436 262v-114M476 262v-126M516 262v-144" />
      <path className="lead strong" pathLength="1" d="M236 216L276 196L316 180L356 168L396 158L436 148L476 136L516 118" />
      {nodes([
        [236, 216],
        [276, 196],
        [316, 180],
        [356, 168],
        [396, 158],
        [436, 148],
        [476, 136],
        [516, 118],
      ])}
    </>
  ),
  /* The same power into two racks: thick copper at a low voltage, a thin wire at a high one. */
  "why-ai-data-centers-move-to-800-volts": (
    <>
      <rect x="76" y="58" width="382" height="54" rx="7" className="chip" />
      <path className="faint dashed" d="M98 85h340" />
      <path className="lead strong" pathLength="1" d="M76 216h382" />
      {[34, 165].map((y) => (
        <g key={y}>
          <rect x="458" y={y} width="150" height="102" rx="8" className="chip" />
          <path className="faint" d={`M480 ${y + 28}h106M480 ${y + 51}h106M480 ${y + 74}h106`} />
        </g>
      ))}
    </>
  ),
  /* A ripple that grows with age, until it crosses the limit. */
  "can-a-model-hear-a-converter-age": (
    <>
      <path className="faint dashed" d="M60 130h614" />
      <path className="lead strong" pathLength="1" d="M60 188L84 164L107 189L131 162L154 191L178 160L202 194L225 157L249 197L273 153L296 201L320 149L343 205L367 145L391 210L414 140L438 215L461 135L485 220L509 129L532 226L556 123L580 232L603 116L627 239L650 110L674 246" />
      {nodes([
        [556, 123],
        [603, 116],
        [650, 110],
      ])}
    </>
  ),
};
