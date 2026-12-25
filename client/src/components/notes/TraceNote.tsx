import { Choice, Instrument, Reading } from "@/components/lab/kit";
import { cn } from "@/lib/utils";
import { useSettings } from "./kit";

type Failure = "missing" | "ranked" | "cut" | "skipped";

/** How far the right passage gets: its place in the results and in the prompt, counted from 0. */
const failures: Record<Failure, { label: string; rank?: number; fits: number; repair: string }> = {
  missing: { label: "Never written", fits: 5, repair: "Repair the documents. Somebody has to write the page." },
  ranked: { label: "Ranked ninth", rank: 8, fits: 5, repair: "Repair the search, so that the right passage moves up." },
  cut: { label: "Cut for space", rank: 3, fits: 3, repair: "Repair the ranking or the limit, so that it still fits." },
  skipped: { label: "Overlooked", rank: 1, fits: 5, repair: "Repair the prompt or the model. The search did its work." },
};
const READ = 5;
const row = (i: number) => 14 + 18 * i;
/** The passage that holds the answer, among 28 in the documents. */
const HOME = 19;
const doc = (i: number) => ({ x: 14 + 64 * (i % 2), y: row(Math.floor(i / 2)) });
const width = (rank: number) => 124 - 7 * rank;
const curve = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;

/** One question and its wrong answer. The amber passage would have answered it, and the drawing shows where it was lost. */
export function TraceNote({ scene }: { scene: { failure: Failure } }) {
  const [{ failure }, change] = useSettings(scene);
  const { rank, fits, repair } = failures[failure];
  const found = rank !== undefined && rank < READ;
  const sent = found && rank < fits;
  const from = doc(HOME);
  const way = [
    ...(rank === undefined ? [] : [curve(from.x + 56, from.y + 5, 180, row(rank) + 5)]),
    ...(found ? [curve(180 + width(rank!), row(rank!) + 5, 346, row(rank!) + 5)] : []),
    ...(sent ? [curve(446, row(rank!) + 5, 480, 132)] : []),
  ];
  const lost = rank === undefined ? { x: from.x + 28, y: from.y + 5 } : !found ? { x: 180 + width(rank) + 16, y: row(rank) + 5 } : !sent ? { x: 346, y: row(rank) + 5 } : { x: 480, y: 132 };
  const yes = (ok: boolean) => (ok ? "Yes" : <span className="text-trace-alert">No</span>);
  return (
    <Instrument
      label="Where the right passage was lost"
      caption="An invented shop. The answer is the same in all four cases."
      screen={
        <>
          <p className="border-b border-screen-line px-5 py-2 text-small md:px-7">“How long do I have to return an opened item?”</p>
          <div className="grid grid-cols-[2.2%_25.9%_24.1%_24.3%_1fr] pt-3 text-small text-screen-quiet">
            <span className="col-start-2">Documents</span>
            <span>Search</span>
            <span>Prompt</span>
            <span>Answer</span>
          </div>
          <div className="relative">
            <svg viewBox="0 0 640 268" className="block h-auto w-full" role="img" aria-label={`The right passage: ${failures[failure].label.toLowerCase()}. ${repair}`} fill="none">
              {Array.from({ length: 28 }, (_, i) => {
                const { x, y } = doc(i);
                const right = i === HOME;
                return <rect key={i} x={x} y={y} width="56" height="10" rx="3" className={right ? (rank === undefined ? "stroke-trace-alert" : "fill-trace-warm") : "fill-screen-line"} strokeWidth="1.5" strokeDasharray="4 3" />;
              })}
              {Array.from({ length: 13 }, (_, i) => (
                <rect key={i} x="180" y={row(i)} width={width(i)} height="10" rx="3" className={i === rank ? "fill-trace-warm" : i < READ ? "fill-trace-3" : "fill-screen-line"} />
              ))}
              <path d={`M172 ${row(READ) - 4}H312`} className="stroke-screen-ink" strokeWidth="1.5" strokeDasharray="6 5" />
              <rect x="334" y="4" width="124" height={18 * fits + 6} rx="7" className="note-ink fill-screen-panel stroke-screen-quiet" strokeWidth="1.5" />
              {Array.from({ length: READ }, (_, i) => (
                <rect key={i} x="346" y={row(i)} width="100" height="10" rx="3" className={cn(i === rank ? "fill-trace-warm" : "fill-trace-3", i >= fits && "opacity-25")} />
              ))}
              <g key={failure} strokeLinecap="round">
                {way.map((d, i) => (
                  <path key={d} d={d} pathLength={1} className="note-draw stroke-trace-warm" strokeWidth="2.5" style={{ animationDelay: `${420 * i}ms` }} />
                ))}
                <path d={`M${lost.x - 7} ${lost.y - 7}l14 14m0-14l-14 14`} className="note-mark stroke-trace-alert" strokeWidth="4" style={{ animationDelay: `${420 * way.length}ms` }} />
              </g>
            </svg>
            <p className="absolute left-[76.5%] top-[49%] -translate-y-1/2 leading-snug">
              <span className="inline-block rounded-xl rounded-bl-sm bg-trace-4 px-2 py-1.5 text-[1rem] font-medium text-white sm:px-4">30 days.</span>
              <span className="mt-1.5 block text-small text-screen-quiet">{"Correct: 14\u00a0days"}</span>
            </p>
          </div>
          <p className="border-t border-screen-line px-5 py-2.5 text-small md:px-7">{repair}</p>
        </>
      }
      readings={
        <>
          <Reading label="in the documents">{yes(rank !== undefined)}</Reading>
          <Reading label="among the first five">{yes(found)}</Reading>
          <Reading label="in the prompt">{yes(sent)}</Reading>
        </>
      }
      controls={<Choice className="sm:col-span-2" label="What happened to the right passage" value={failure} onChange={(v) => change({ failure: v })} options={(Object.keys(failures) as Failure[]).map((f) => ({ value: f, label: failures[f].label }))} />}
    />
  );
}
