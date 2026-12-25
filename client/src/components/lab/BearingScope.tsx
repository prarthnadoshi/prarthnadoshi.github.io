import { useDeferredValue, useMemo, useState } from "react";
import { envelope, FAULT_RATIO, faultLine, features, HZ_PER_BIN, outerRaceHz, SAMPLE_RATE, vibration } from "@shared/lab/bearing";
import { Choice, Instrument, line, LineKey, Reading, ScreenHead, Slider } from "./kit";

const SECONDS = 0.1;
const COLUMNS = 420;
const MAX_HZ = 450;

/** The signal as the lowest and highest sample in each column, as an oscilloscope draws it. */
function strip(x: Float64Array) {
  const n = Math.round(SECONDS * SAMPLE_RATE);
  const scale = 84 / Math.max(1.5, ...x.slice(0, n).map(Math.abs));
  let d = "";
  for (let c = 0; c < COLUMNS; c++) {
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = Math.floor((c * n) / COLUMNS); i <= Math.floor(((c + 1) * n) / COLUMNS); i++) {
      lo = Math.min(lo, x[i]);
      hi = Math.max(hi, x[i]);
    }
    const px = (1000 * (c + 0.5)) / COLUMNS;
    const y = (v: number) => Math.max(2, Math.min(198, 100 - v * scale)).toFixed(1);
    d += `${c ? "L" : "M"}${px.toFixed(1)} ${y(hi)}L${px.toFixed(1)} ${y(lo)}`;
  }
  return d;
}

/** Vibration of a ball bearing and the spectrum of its envelope, computed from shared/lab/bearing.ts. */
export function BearingScope({ caption }: { caption?: React.ReactNode }) {
  const [state, setState] = useState<"healthy" | "worn">("worn");
  const [noise, setNoise] = useState(40);
  const dn = useDeferredValue(noise);
  const f0 = outerRaceHz();

  const run = useMemo(() => {
    const x = vibration(state === "worn" ? 1 : 0, dn / 100);
    const line_ = faultLine(envelope(x));
    const s = line_.spectrum;
    const from = Math.round(8 / HZ_PER_BIN);
    const bins = Math.round(MAX_HZ / HZ_PER_BIN);
    const top = Math.max(0.05, ...s.slice(from, bins));
    return {
      wave: strip(x),
      spectrum: line(Array.from({ length: bins - from }, (_, i) => ({ x: ((i + from) * HZ_PER_BIN * 1000) / MAX_HZ, y: 196 - (170 * s[i + from]) / top }))),
      ratio: line_.ratio,
      kurtosis: features(x).kurtosis,
    };
  }, [state, dn]);
  const found = run.ratio > FAULT_RATIO;

  return (
    <Instrument
      label="Live model of a bearing fault"
      caption={caption}
      screen={
        <div>
          <ScreenHead title="Vibration, one tenth of a second" />
          <div className="graticule relative h-[130px] sm:h-[150px]">
            <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label="One tenth of a second of simulated vibration.">
              <path d={run.wave} className="trace stroke-trace-2" style={{ strokeWidth: 1.25 }} />
            </svg>
          </div>
          <div className="border-t border-screen-line">
            <ScreenHead title="Envelope spectrum">
              <LineKey stroke="stroke-trace-warm" dashed>Strike rate and its multiples</LineKey>
            </ScreenHead>
          </div>
          <div className="graticule relative h-[170px] sm:h-[200px]">
            <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label={`Spectrum of the envelope from 0 to ${MAX_HZ} Hz. The line at the outer-ring strike rate is ${run.ratio.toFixed(0)} times the background.`}>
              {[1, 2, 3, 4].map((k) => (
                <line key={k} x1={(k * f0 * 1000) / MAX_HZ} x2={(k * f0 * 1000) / MAX_HZ} y1={0} y2={200} className="stroke-trace-warm" strokeWidth={1.25} strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
              ))}
              <path d={run.spectrum} className="trace stroke-screen-ink" />
            </svg>
          </div>
          <div aria-hidden="true" className="flex justify-between border-t border-screen-line px-3 py-1.5 text-small text-screen-quiet">
            <span>0 Hz</span>
            <span>{MAX_HZ} Hz</span>
          </div>
        </div>
      }
      readings={
        <>
          <Reading label="what the envelope says" wide>{found ? "Outer ring damaged" : "No fault found"}</Reading>
          <Reading label="strike rate for this bearing">{f0.toFixed(0)} Hz</Reading>
          <Reading label="fault line against the background">{run.ratio.toFixed(0)}×</Reading>
          <Reading label="kurtosis, above 3 when it knocks">{run.kurtosis.toFixed(1)}</Reading>
        </>
      }
      controls={
        <>
          <Choice label="Bearing" value={state} onChange={setState} options={[{ value: "healthy", label: "Healthy" }, { value: "worn", label: "Damaged outer ring" }]} />
          <Slider label="Background noise" min={5} max={130} step={5} value={noise} onChange={setNoise} text={`${noise}% of a strike`} />
        </>
      }
    />
  );
}
