import { arrival, fixes, legs, stops, tripsOf, ways } from "@shared/lab/notes";
import { Choice, Instrument, MapLabel, Reading, Slider } from "@/components/lab/kit";
import { cn } from "@/lib/utils";
import { useSettings } from "./kit";

type View = "arrive" | "map" | "sorted";
const W = 620;
const H = 314;
const FILES = 3;
const each = Math.ceil(fixes.length / FILES);
/** Where the k-th row of the table stands: three files side by side, seven positions to a line. */
const slot = (k: number) => [27 + Math.floor(k / each) * 206 + (k % each % 7) * 25, 60 + Math.floor((k % each) / 7) * 30];
const end = legs[legs.length - 1].to;
const at = (minutes: number) => 12 + (596 * minutes) / end;
const miles = legs.reduce((sum, l) => sum + l.miles, 0);
/** Where each stop has its name: above or below its point, to the left or to the right. */
const names = [["below", false], ["above", true], ["above", false], ["below", true], ["above", true]] as const;
/** Neighboring trips have different colors, so every change of color is a cut. */
const fill = (trip: number) => (trip % 2 ? "fill-trace-warm" : "fill-trace-1");
const stroke = (trip: number) => (trip % 2 ? "stroke-trace-warm" : "stroke-trace-1");

/** The same 141 positions as rows in three files, as drives on a map, and as whole trips. */
export function TripsNote({ scene }: { scene: { view: View; gap: number } }) {
  const [{ view, gap }, change] = useSettings(scene, ["gap"]);
  const trips = tripsOf(gap);
  const count = trips[trips.length - 1] + 1;
  const onMap = view === "map";
  return (
    <Instrument
      label="GPS positions of one morning, cut into trips"
      caption="An invented morning of errands. Every change of color starts a new trip."
      screen={
        <>
          <div className="relative">
            <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full lg:max-h-[max(16rem,calc(100svh-29rem))]" role="img" aria-label={view === "arrive" ? "141 positions in three files, in the order they arrived. No trip can be seen." : `141 positions in ${count} ${count === 1 ? "trip" : "trips"}. The driver made four.`}>
              <g className={cn("note-fade", !onMap && "opacity-0")} fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M0 52H620M0 92H620M0 128H620M0 168H620M0 208H620M0 254H620M60 0V274M150 0V274M232 0V274M300 0V274M352 0V274M436 0V274M520 0V274M560 0V274" className="stroke-screen-line" strokeWidth="5" strokeOpacity="0.55" />
                {ways.map((d, i) => (
                  <path key={d} d={d} className={cn("note-ink", stroke(trips[i]))} strokeWidth="13" strokeOpacity="0.24" />
                ))}
                {stops.map((s) => (
                  <circle key={s.name} cx={s.at[0]} cy={s.at[1]} r="9" className={cn("note-ink", s.minutes >= gap ? "fill-screen-ink stroke-screen-ink" : "fill-screen stroke-screen-quiet")} strokeWidth="2.5" />
                ))}
              </g>
              <g className={cn("note-fade", onMap && "opacity-0")}>
                {Array.from({ length: FILES }, (_, f) => (
                  <rect key={f} x={8 + 206 * f} y="38" width="192" height="226" rx="9" className="fill-screen-panel" />
                ))}
              </g>
              {fixes.map((p, i) => {
                const [x, y] = onMap ? p.at : slot(view === "arrive" ? arrival[i] : i);
                return <circle key={i} r="4.6" className={cn("note-dot", fill(trips[p.leg]))} style={{ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`, transitionDelay: `${2 * i}ms` }} />;
              })}
              {/* The morning as a line of time: a bar for every drive, joined where the stop does not end the trip. */}
              <path d="M12 294H608" className="stroke-screen-line" strokeWidth="3" strokeLinecap="round" />
              <g className={cn("note-fade", view === "arrive" && "opacity-0")} strokeLinecap="round">
                {legs.map((l, i) => (
                  <g key={l.from} className={cn("note-ink", stroke(trips[i]))}>
                    {i > 0 && trips[i] === trips[i - 1] && <path d={`M${at(legs[i - 1].to).toFixed(1)} 294H${at(l.from).toFixed(1)}`} strokeWidth="3" />}
                    <path d={`M${(at(l.from) + 5).toFixed(1)} 294H${(at(l.to) - 5).toFixed(1)}`} strokeWidth="12" />
                  </g>
                ))}
              </g>
            </svg>
            <div className={cn("note-fade", !onMap && "opacity-0")} aria-hidden={!onMap}>
              {stops.map((s, i) => (
                <MapLabel key={s.name} x={(100 * s.at[0]) / W} y={(100 * (s.at[1] + (names[i][0] === "above" ? -9 : 9))) / H} on={names[i][0]} end={names[i][1]}>
                  {s.name}
                  <span className="max-sm:hidden">, {s.minutes} min</span>
                </MapLabel>
              ))}
            </div>
            <div className={cn("note-fade", onMap && "opacity-0")} aria-hidden={onMap}>
              {Array.from({ length: FILES }, (_, f) => (
                <MapLabel key={f} x={(100 * (8 + 206 * f)) / W} y={(100 * 38) / H} on="above">
                  File {f + 1}
                </MapLabel>
              ))}
            </div>
          </div>
          <div className="flex justify-between px-3 pb-1.5 text-small text-screen-quiet">
            <span>8:00</span>
            <span>9:40</span>
          </div>
        </>
      }
      readings={
        view === "arrive" ? (
          <>
            <Reading label="positions, 20 s apart">{fixes.length}</Reading>
            <Reading label="files, out of order">{FILES}</Reading>
            <Reading label="trips you can see">0</Reading>
          </>
        ) : (
          <>
            <Reading label={count === 1 ? "trip with this limit" : "trips with this limit"}>{count}</Reading>
            <Reading label="trips the driver made">4</Reading>
            <Reading label="miles in an average trip">{(miles / count).toFixed(1)}</Reading>
          </>
        )
      }
      controls={
        <>
          <Choice
            className="sm:col-span-2"
            label="The same positions"
            value={view}
            onChange={(v) => change({ view: v })}
            options={[
              { value: "arrive", label: "As they arrive" },
              { value: "map", label: "On the road" },
              { value: "sorted", label: "Stored by trip" },
            ]}
          />
          <div className="sm:col-span-2">
            <Slider label="A stop this long ends the trip" min={1} max={35} value={gap} onChange={(v) => change({ gap: v })} text={`${gap} min`} />
          </div>
        </>
      }
    />
  );
}
