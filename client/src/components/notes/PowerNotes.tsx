import { useState } from "react";
import { useOnScreen } from "@/hooks/use-on-screen";
import { amperes, conversions, copperFor, lossAgainst800 } from "@shared/lab/notes";
import { Choice, Instrument, percent, Reading, Slider } from "@/components/lab/kit";
import { MovingHead, useSettings } from "./kit";

/** Three figures that count, the rest zeros: 18,519 becomes 18,500. */
const three = (n: number) => Number(n.toPrecision(3)).toLocaleString("en-US");

/* ---- The bar that carries the current ---- */

/** Pixels for a millimeter, so that the thickest bar still fits. */
const MM = 1.1;
const FLOOR = 246;

/** The copper bar of a rack, cut open and drawn to scale beside a credit card. */
export function BusbarNote({ scene }: { scene: { kilowatts: number; volts: 12 | 54 | 800 } }) {
  const [{ kilowatts, volts }, change] = useSettings(scene, ["kilowatts"]);
  const [paused, setPaused] = useState(false);
  const [bar, onScreen] = useOnScreen<SVGSVGElement>();
  const amps = amperes(kilowatts, volts);
  const side = Math.sqrt(copperFor(amps));
  const px = Math.max(4, side * MM);
  const lanes = Math.max(1, Math.round(px / 24));
  return (
    <Instrument
      label="The copper a rack needs at three voltages"
      caption="To scale, with one square millimeter of copper for every 2 amperes."
      screen={
        <>
          <MovingHead paused={paused} onPause={setPaused}>
            {`${three(kilowatts)} kilowatts at ${volts} volts`}
          </MovingHead>
          <div className="relative">
            <svg ref={bar} viewBox="0 0 640 262" className="block h-auto w-full" role="img" aria-label={`${three(amps)} amperes need a copper bar of ${side.toFixed(0)} by ${side.toFixed(0)} millimeters.`} fill="none">
              <path d={`M0 ${FLOOR}H640`} className="stroke-screen-line" strokeWidth="2" />
              <rect x="22" y={FLOOR - 54 * MM} width={86 * MM} height={54 * MM} rx="5" className="fill-screen-panel stroke-screen-quiet" strokeWidth="1.5" />
              <path d={`M22 ${FLOOR - 40 * MM}h${86 * MM}`} className="stroke-screen-quiet" strokeWidth="8" strokeOpacity="0.5" />
              <rect x={170 + px} y={FLOOR - px} width={470 - px} height={px} className="fill-trace-warm/40" />
              <g className="note-flow stroke-screen-ink" data-paused={paused || !onScreen} strokeWidth={Math.min(5, px / 2)} strokeLinecap="round">
                {Array.from({ length: lanes }, (_, i) => (
                  <path key={i} d={`M${176 + px} ${(FLOOR - px + (px * (i + 0.5)) / lanes).toFixed(1)}H640`} strokeDasharray="0.1 27.9" strokeDashoffset={i % 2 ? 14 : 0} />
                ))}
              </g>
              <rect x="170" y={FLOOR - px} width={px} height={px} className="fill-trace-warm" />
            </svg>
            <span className="absolute left-[3.4%] top-[70%] -translate-y-full text-small text-screen-quiet">Credit card</span>
          </div>
        </>
      }
      readings={
        <>
          <Reading label="amperes">{three(amps)}</Reading>
          <Reading label="copper bar, across">{side.toFixed(0)} mm</Reading>
          <Reading label="heat in the same bar as at 800 V">{volts === 800 ? "1×" : `${three(lossAgainst800(volts))}×`}</Reading>
        </>
      }
      controls={
        <>
          <Choice label="Voltage" value={volts} onChange={(v) => change({ volts: v })} options={([12, 54, 800] as const).map((v) => ({ value: v, label: `${v} V` }))} />
          <Slider label="Power of the rack" min={50} max={1000} step={50} value={kilowatts} onChange={(v) => change({ kilowatts: v })} text={`${three(kilowatts)} kW`} />
        </>
      }
    />
  );
}

/* ---- From the grid to the chip ---- */

/** The power on its way to the chip: a band that gets thinner, and what leaves it as heat at every step. */
export function StagesNote({ scene }: { scene: { rack: "54" | "800"; keeps: number } }) {
  const [{ rack, keeps }, change] = useSettings(scene, ["keeps"]);
  const [paused, setPaused] = useState(false);
  const [band, onScreen] = useOnScreen<SVGSVGElement>();
  const volts = conversions[rack];
  const steps = volts.length - 1;
  const left = (i: number) => (keeps / 100) ** i;
  const stop = (i: number) => 14 + ((i + 1) * 612) / volts.length;
  const edge = (i: number) => (i < 0 ? 14 : i >= steps ? 626 : stop(i));
  return (
    <Instrument
      label="What is left of the power after every conversion"
      caption={rack === "54" ? "Simplified: every step keeps the same share. The step that stays at 415 V is the backup supply." : "Simplified: every step keeps the same share. Real converters and real buildings differ."}
      screen={
        <>
          <MovingHead paused={paused} onPause={setPaused}>
            {`From the grid to the chip in ${steps} steps`}
          </MovingHead>
          <div className="flex px-[2.2%] pt-3 text-center text-small">
            {volts.map((v, i) => (
              <span key={i} className="flex-1 basis-0">
                {v}
              </span>
            ))}
          </div>
          <svg ref={band} viewBox="0 0 640 212" className="block h-auto w-full" role="img" aria-label={`${percent(left(steps))} of the power reaches the chip after ${steps} conversions.`} fill="none">
            {volts.map((_, i) => {
              const h = 110 * left(i);
              return <rect key={`${rack}${i}`} x={edge(i - 1)} y={66 - h / 2} width={edge(i) - edge(i - 1)} height={h} className="fill-trace-3" fillOpacity={0.9 - 0.1 * i} />;
            })}
            <path d="M48 66H626" className="note-flow stroke-screen-ink" data-paused={paused || !onScreen} strokeWidth="5" strokeLinecap="round" strokeDasharray="0.1 27.9" />
            {Array.from({ length: steps }, (_, i) => {
              const lost = 110 * (left(i) - left(i + 1));
              return (
                <g key={`${rack}${i}`}>
                  <path d={`M${stop(i)} ${66 + 55 * left(i) - lost / 2}C${stop(i) + 26} ${66 + 55 * left(i)} ${stop(i) + 30} 150 ${stop(i) + 30} 200`} className="stroke-trace-alert" strokeWidth={Math.max(2, lost)} />
                  <rect x={stop(i) - 9} y="2" width="18" height="128" rx="6" className="fill-screen-panel stroke-screen-quiet" strokeWidth="1.5" />
                </g>
              );
            })}
          </svg>
        </>
      }
      readings={
        <>
          <Reading label="of the power reaches the chip">{percent(left(steps))}</Reading>
          <Reading label="turns into heat in a megawatt rack">{(1000 * (1 - left(steps))).toFixed(0)} kW</Reading>
        </>
      }
      controls={
        <>
          <Choice
            label="The rack runs at"
            value={rack}
            onChange={(v) => change({ rack: v })}
            options={[
              { value: "54", label: "54 V" },
              { value: "800", label: "800 V" },
            ]}
          />
          <Slider label="Every step keeps" min={92} max={99} value={keeps} onChange={(v) => change({ keeps: v })} text={`${keeps}%`} />
        </>
      }
    />
  );
}
