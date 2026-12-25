import { useState } from "react";
import { useOnScreen } from "@/hooks/use-on-screen";
import { limitOf, rippleOf, rippleShape, type Rule, type Unit } from "@shared/lab/notes";
import { Choice, Instrument, line, LineKey, Reading, Slider } from "@/components/lab/kit";
import { MovingHead, useSettings } from "./kit";

const SHOWN = 5;
const W = 1000;
const shape = rippleShape(SHOWN + 1);
/** 300 units for 290 millivolts, enough for a worn capacitor at freezing point. */
const units = (millivolts: number) => (300 / 290) * millivolts;

/** The ripple on a converter's output against the limit of an alarm that knows more or less about it. */
export function RippleNote({ scene }: { scene: { wear: number; celsius: number; unit: Unit; rule: Rule } }) {
  const [{ wear, celsius, unit, rule }, change] = useSettings(scene, ["wear", "celsius"]);
  const [paused, setPaused] = useState(false);
  const [scope, onScreen] = useOnScreen<SVGSVGElement>();
  const ripple = rippleOf(unit, wear, celsius);
  const limit = limitOf(rule, unit, celsius);
  const alarm = ripple >= limit;
  const worn = wear >= 50;
  return (
    <Instrument
      label="Ripple of an aging converter against the limit of an alarm"
      caption="Computed for two invented converters. At 100% wear the resistance has doubled."
      screen={
        <>
          <MovingHead paused={paused} onPause={setPaused}>
            <LineKey stroke="stroke-trace-warm" dashed>
              Limit of the alarm
            </LineKey>
          </MovingHead>
          <div className="graticule relative h-[190px] sm:h-[220px] lg:h-[clamp(160px,25svh,280px)]">
            <svg ref={scope} viewBox={`0 0 ${W} 320`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label={`Ripple of ${ripple.toFixed(0)} millivolts against a limit of ${limit.toFixed(0)}.`}>
              <rect y={160 - units(limit) / 2} width={W} height={units(limit)} className="fill-trace-warm/10" />
              <g className="sweep" data-paused={paused || !onScreen} style={{ "--sweep": `${-W / SHOWN}px` } as React.CSSProperties}>
                <path d={line(shape.map((p) => ({ x: (p.t / SHOWN) * W, y: 160 - p.i * units(ripple) })))} className={`trace ${alarm ? "stroke-trace-alert" : "stroke-trace-1"}`} style={{ strokeWidth: 3 }} />
              </g>
              <path d={`M0 ${160 - units(limit) / 2}H${W}M0 ${160 + units(limit) / 2}H${W}`} className="trace stroke-trace-warm" strokeDasharray="9 7" />
            </svg>
          </div>
        </>
      }
      readings={
        <>
          <Reading label="says the alarm">{alarm === worn ? (alarm ? "Worn" : "Healthy") : <span className="text-trace-alert">{alarm ? "Worn" : "Healthy"}</span>}</Reading>
          <Reading label="is the truth">{worn ? "Worn" : "Healthy"}</Reading>
          <Reading label="of ripple">{ripple.toFixed(0)} mV</Reading>
        </>
      }
      controls={
        <>
          <Choice
            className="sm:col-span-2"
            label="What the alarm knows"
            value={rule}
            onChange={(v) => change({ rule: v })}
            options={[
              { value: "fixed", label: "One limit" },
              { value: "temperature", label: "The temperature too" },
              { value: "own", label: "And its own first day" },
            ]}
          />
          <Slider label="Wear" min={0} max={100} value={wear} onChange={(v) => change({ wear: v })} text={wear === 0 ? "New" : `${wear}%`} />
          <Slider label="Temperature" min={0} max={60} value={celsius} onChange={(v) => change({ celsius: v })} text={`${celsius} °C`} />
          <Choice
            className="sm:col-span-2"
            label="Converter"
            value={unit}
            onChange={(v) => change({ unit: v })}
            options={[
              { value: "first", label: "The one it was set on" },
              { value: "next", label: "The next one" },
            ]}
          />
        </>
      }
    />
  );
}
