import type { circuit } from "@shared/content/home";
import { cn } from "@/lib/utils";

/** Height of the thickest line, for the largest current. The others are drawn to the same scale. */
const THICKEST = 76;
const amps = (text: string) => Number(text.replace(/[^\d.]/g, ""));

/** One conductor from the rack to the processor, as thick as the current it has to carry at each voltage. */
export function PowerPath({ path, className }: { path: (typeof circuit)["path"]; className?: string }) {
  const most = Math.max(...path.steps.map((s) => amps(s.amps)));
  return (
    <figure className={cn("m-0", className)}>
      <h3 className="text-h3">{path.title}</h3>
      <ol className="mt-4 grid grid-cols-3">
        {path.steps.map((s) => (
          <li key={s.volts}>
            <span aria-hidden="true" className="flex items-center" style={{ height: THICKEST + 16 }}>
              <span className="power-line" style={{ height: Math.max(2, (THICKEST * amps(s.amps)) / most) }} />
            </span>
            <span className="tabular mt-2 block text-reading font-semibold leading-none">{s.volts}</span>
            <span className="mt-2 block pr-3 leading-snug">
              <span className="tabular font-semibold">{s.amps}</span> {s.name}
            </span>
          </li>
        ))}
      </ol>
      <figcaption className="mt-6 max-w-text text-small text-quiet">{path.note} The lines are drawn to scale, except the first, which would be too thin to see.</figcaption>
    </figure>
  );
}
