import { useCallback, useEffect, useId, useMemo, useReducer, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { MousePointer2 } from "lucide-react";
import { fingerprint } from "@shared/lab/agent";
import { actions, apply, bookings, days, isId, isNoise, operations, plan, sends, type Booking, type Call, type Given } from "@shared/lab/discovery";
import { Button } from "@/components/ui/button";
import { useBrowserLayoutEffect } from "@/hooks/use-browser-layout-effect";
import { motionAllowed } from "@/lib/motion";
import { cn, many } from "@/lib/utils";
import "./discovery.css";

interface Recorded extends Call {
  key: number;
  /** Where on the page it came from, so its row can start there. */
  from?: { x: number; y: number };
}
interface State {
  list: Booking[];
  calls: Recorded[];
  /** False on the test copy, true once somebody asks for something. */
  live: boolean;
  sentence: string;
  given: Given;
  done: string;
  changed: string;
  next: number;
}
type Event = { type: "send"; calls: Call[]; from?: Recorded["from"] } | { type: "change" } | { type: "ask"; sentence: string } | { type: "answer"; given: Given } | { type: "confirm"; call: Call; done: string } | { type: "reset" };

const record = (calls: Call[], next: number, from?: Recorded["from"]): Recorded[] => calls.map((c, i) => ({ ...c, key: next + i, from }));
const start = (): State => ({ list: bookings, calls: record(sends.open(bookings), 0), live: false, sentence: "", given: {}, done: "", changed: "", next: 3 });

function reduce(s: State, e: Event): State {
  switch (e.type) {
    case "send":
      return { ...s, calls: [...s.calls, ...record(e.calls, s.next, e.from)], next: s.next + e.calls.length, list: e.calls.reduce((l, c) => apply(c, l), s.list), changed: e.calls[0].path.split("/")[2] ?? "" };
    // Other words in the field: what stood under it answered the words before.
    case "change":
      return s.sentence || s.done ? { ...s, sentence: "", given: {}, done: "", changed: "" } : s;
    // The run is over, so its test records are gone and the real list is back.
    case "ask":
      return { ...s, list: s.live ? s.list : bookings, live: true, sentence: e.sentence, given: {}, done: "", changed: "" };
    case "answer":
      return { ...s, given: { ...s.given, ...e.given } };
    case "confirm":
      return { ...s, list: apply(e.call, s.list), done: e.done, changed: e.call.path.split("/")[2] ?? "", sentence: "" };
    case "reset":
      return start();
  }
}

/** The tour the tool takes through the shop: which control it presses, and what the shop sends. */
const tour: { at: string; calls: (list: Booking[]) => Call[] }[] = [
  { at: "move-7f21", calls: (l) => [sends.move(l[0], "Friday")] },
  { at: "move-9c02", calls: (l) => [sends.move(l[1], "Sunday")] },
  { at: "cancel-b5e8", calls: (l) => [sends.cancel(l[2])] },
  { at: "find", calls: () => [sends.find("Gravel")] },
  { at: "assign-7f21", calls: (l) => [sends.assign(l[0], 55)] },
];
const suggestions = ["Move Maya’s booking to Saturday", "Cancel the city bike for Oren", "Give Ines a mechanic"];

/** An address with its IDs, or the parameters they became, set apart. */
const Address = ({ path }: { path: string }) => (
  <>
    {path.split("/").map((p, i) => (
      <span key={i}>
        {i > 0 && "/"}
        {isId(p) || p.startsWith("{") ? <b className="disco-id">{p}</b> : p}
        <wbr />
      </span>
    ))}
  </>
);

const Panel = ({ actions, title, count, children }: { /** The last step, in blue. */ actions?: boolean; title: string; count: string; children: ReactNode }) => (
  <div className={cn("disco-panel", actions && "disco-actions")}>
    <p className="disco-panel-head">
      <span>{title}</span>
      <span className="tabular font-normal">{count}</span>
    </p>
    <ul>{children}</ul>
  </div>
);

/**
 * ActionBridge in miniature: press the buttons of a small shop, watch its API and its actions appear, then ask for something.
 * With `auto` it explores by itself, once, when it comes into view on a wide screen with motion on. It leaves that to
 * a visitor who is already pressing or tabbing through its buttons, since the tour would disable the one in focus.
 */
export function DiscoveryRun({ caption, auto = false }: { caption?: ReactNode; auto?: boolean }) {
  const [s, send] = useReducer(reduce, undefined, start);
  const [step, setStep] = useState(-1);
  const [cursor, setCursor] = useState<{ x: number; y: number; down: boolean } | null>(null);
  const [draft, setDraft] = useState("");
  const app = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const log = useRef<HTMLDivElement>(null);
  const asking = useRef<HTMLButtonElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const reply = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLParagraphElement>(null);
  const place = useRef({ width: 0, height: 0 });
  const id = useId();

  const ops = useMemo(() => operations(s.calls), [s.calls]);
  const all = useMemo(() => actions(ops), [ops]);
  const useful = s.calls.filter((c) => !isNoise(c));
  /** What still lacks something stands last, with the way to close the gap. */
  const listed = [...all].sort((a, b) => Number(!!a.off) - Number(!!b.off));
  const next = s.sentence ? plan(s.sentence, all, s.list, s.given) : null;
  const exploring = step >= 0;

  /** The distance from a control to the list of requests, for the row that flies there. */
  const offset = useCallback((at: string) => {
    const from = app.current?.querySelector(`[data-at="${at}"]`)?.getBoundingClientRect();
    const to = log.current?.getBoundingClientRect();
    return from && to ? { x: Math.round(from.left - to.left), y: Math.round(from.top - to.top) } : undefined;
  }, []);
  const press = (at: string, calls: Call[]) => send({ type: "send", calls, from: offset(at) });

  // The tour: move the pointer to a control, press it, wait for the row to arrive, go on.
  useEffect(() => {
    if (step < 0) return;
    if (step >= tour.length) {
      setStep(-1);
      setCursor(null);
      return;
    }
    const { at, calls } = tour[step];
    const target = app.current?.querySelector(`[data-at="${at}"]`)?.getBoundingClientRect();
    const box = app.current?.getBoundingClientRect();
    if (target && box) setCursor({ x: target.left - box.left + target.width * 0.6, y: target.top - box.top + target.height * 0.55, down: false });
    const down = setTimeout(() => {
      setCursor((c) => c && { ...c, down: true });
      send({ type: "send", calls: calls(bookings), from: offset(at) });
    }, 520);
    const on = setTimeout(() => setStep(step + 1), 980);
    return () => {
      clearTimeout(down);
      clearTimeout(on);
    };
  }, [step, offset]);

  useEffect(() => {
    if (!auto || !motionAllowed() || !window.matchMedia("(min-width: 1024px)").matches) return;
    const watch = new IntersectionObserver(
      ([seen]) => {
        if (!seen.isIntersecting) return;
        watch.disconnect();
        if (!touched.current) setStep(0);
      },
      { rootMargin: "-35% 0px -35% 0px" },
    );
    watch.observe(app.current!);
    return () => watch.disconnect();
  }, [auto]);

  const stop = () => {
    setStep(-1);
    setCursor(null);
  };
  const explore = () => {
    send({ type: "reset" });
    if (motionAllowed()) setStep(0);
    else send({ type: "send", calls: tour.flatMap((t) => t.calls(bookings)) });
  };
  /** The request is only written down. Its answer opens with the Ask button. */
  const write = (text: string) => {
    setDraft(text);
    send({ type: "change" });
  };
  const ask = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    flushSync(() => send({ type: "ask", sentence: draft.trim() }));
    // An answer below the edge of the window would look like no answer.
    reply.current?.scrollIntoView({ block: "nearest", behavior: motionAllowed() ? "smooth" : "auto" });
  };

  // The answer opens and closes at the foot of the frame, which glides to its new height with it.
  useBrowserLayoutEffect(() => {
    const box = answer.current!;
    const gliding = box.getAnimations();
    const from = gliding.length ? box.offsetHeight : place.current.height;
    gliding.forEach((g) => g.cancel());
    const { offsetWidth: width, offsetHeight: height } = box;
    if (from !== height && width === place.current.width && motionAllowed()) box.animate([{ height: `${from}px` }, { height: `${height}px` }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    place.current = { width, height };
  }, [s.sentence, s.given, s.done]);

  const button = "disco-key";
  return (
    <figure
      className="m-0 overflow-hidden rounded-xl border border-screen-line bg-sheet text-ink"
      aria-label="A website turned into an API and into actions an agent can use"
      onPointerDown={() => (touched.current = true)}
      onFocus={() => (touched.current = true)}
    >
      <div className="screen dark disco rounded-none">
        <div className="disco-side">
          <div ref={app} className="disco-app light">
            <p className="disco-bar">
              <span className="font-semibold">Harbor Bikes</span>
              <span className="text-small text-quiet">{s.live ? "The live shop" : "Test copy"}</span>
            </p>
            <ul>
              {s.list.map((b) => (
                <li key={b.id} className="disco-row" data-changed={s.changed === b.id || undefined}>
                  <span className={cn("disco-who", b.canceled && "line-through opacity-60")}>
                    <span className="font-semibold">{b.customerName}</span>
                    <span className="block text-small text-quiet">
                      {b.bike}, {b.canceled ? "canceled" : b.day}
                      {b.mechanic && `, ${b.mechanic}`}
                    </span>
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    <button type="button" className={button} data-at={`move-${b.id}`} disabled={exploring || s.live || b.canceled} aria-label={`Move ${b.customerName}’s booking`} onClick={() => press(`move-${b.id}`, [sends.move(b, days[(days.indexOf(b.day) + 1) % days.length])])}>
                      Move
                    </button>
                    <button type="button" className={button} data-at={`cancel-${b.id}`} disabled={exploring || s.live || b.canceled} aria-label={`Cancel ${b.customerName}’s booking`} onClick={() => press(`cancel-${b.id}`, [sends.cancel(b)])}>
                      Cancel
                    </button>
                    <button type="button" className={button} data-at={`assign-${b.id}`} disabled={exploring || s.live || b.canceled || !!b.mechanic} aria-label={`Assign a mechanic to ${b.customerName}`} onClick={() => press(`assign-${b.id}`, [sends.assign(b, 55)])}>
                      Assign
                    </button>
                  </span>
                </li>
              ))}
            </ul>
            <p className="disco-foot">
              <span>Is a gravel bike free?</span>
              <button type="button" className={button} data-at="find" disabled={exploring || s.live} aria-label="Find a gravel bike" onClick={() => press("find", [sends.find("Gravel")])}>
                Find
              </button>
            </p>
            {cursor && <MousePointer2 className="disco-cursor" data-down={cursor.down || undefined} style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }} aria-hidden="true" />}
          </div>
          <div className="grid justify-items-start gap-2.5">
            <Button size="small" onClick={exploring ? stop : explore}>
              {exploring ? "Stop exploring" : s.calls.length > 3 ? "Explore again" : "Let it explore"}
            </Button>
            <p className="text-small text-quiet">{exploring ? `Control ${Math.min(step + 1, tour.length)} of ${tour.length}` : s.calls.length > 3 ? "Now ask for something." : "Or press the shop’s buttons yourself."}</p>
          </div>
        </div>

        <div className="disco-lists">
          <div ref={log} className="disco-panel">
            <p className="disco-panel-head">
              <span>What the browser sent</span>
              <span className="tabular font-normal">{useful.length} kept</span>
            </p>
            <ul className="disco-log">
              {s.calls.slice(-8).map((c) => (
                <li key={c.key} className="disco-line disco-call disco-new" data-flies={!!c.from || undefined} style={c.from && ({ "--fx": `${c.from.x}px`, "--fy": `${c.from.y}px` } as CSSProperties)}>
                  <span className="disco-method">{c.method}</span>
                  <span className={cn(isNoise(c) && "line-through")}>
                    <Address path={c.path} />
                  </span>
                  {isNoise(c) && <span className="disco-note">left out</span>}
                  {c.body?.memo && <span className="disco-note">memo: “{c.body.memo}”</span>}
                </li>
              ))}
            </ul>
          </div>
          <Panel title="The API behind the screens" count={`${ops.length} found`}>
            {ops.map((o) => {
              const label = o.fields.find((f) => f.label);
              return (
                <li key={o.key} className="disco-line disco-call disco-new">
                  <span className="disco-method">{o.method}</span>
                  <span>
                    <Address path={o.address} />
                  </span>
                  {o.seen > 1 && <span className="disco-note">seen {o.seen} times</span>}
                  {label && (
                    <span className="disco-note">
                      {label.name} is the field “{label.label}”
                    </span>
                  )}
                </li>
              );
            })}
          </Panel>
          <Panel actions title="What an agent can do" count={`${all.filter((a) => !a.off).length} proven`}>
            {listed.length ? (
              listed.map((a) => (
                <li key={a.operation.key} className="disco-line disco-new" data-off={!!a.off || undefined}>
                  <span className="font-semibold">{a.name}</span>
                  <span className="disco-note">{a.off ? "off" : a.writes ? "asks a person first" : "reads only"}</span>
                  {a.off && <span className="disco-why">{a.off}.</span>}
                  {a.off && !exploring && (
                    <button
                      type="button"
                      className={cn(button, "disco-key-dark")}
                      onClick={() => {
                        flushSync(() => send({ type: "send", calls: [sends.staff()] }));
                        // Where a request waits for this, it goes on from here.
                        reply.current?.focus({ preventScroll: true });
                      }}
                    >
                      Open the staff screen to close the gap
                    </button>
                  )}
                </li>
              ))
            ) : (
              <li className="disco-line">Nothing yet. Press a button in the shop.</li>
            )}
          </Panel>
        </div>

      </div>

      <div className="disco-ask">
        <form onSubmit={ask}>
          <label htmlFor={id} className="text-h3 font-semibold">
            Now ask for something
          </label>
          <div className="flex min-w-0 gap-2">
            <input id={id} value={draft} onChange={(e) => write(e.target.value)} disabled={!all.length || exploring} placeholder={all.length ? "Type a request" : "Let it explore first"} autoComplete="off" className="disco-input" />
            <Button ref={asking} type="submit" size="small" className="min-h-[2.75rem]" disabled={!all.length || exploring || !draft.trim()}>
              Ask
            </Button>
          </div>
          <div className="disco-chips">
            {suggestions.map((t) => (
              <button
                key={t}
                type="button"
                className="disco-chip"
                disabled={!all.length || exploring}
                onClick={() => {
                  flushSync(() => write(t));
                  asking.current?.focus({ preventScroll: true });
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </form>

        <div ref={answer} className="disco-answer">
          {!next && !s.done && <p className="text-quiet">The model may name an action and repeat your words. Finding the record, building the request and sending it are left to code.</p>}
          {s.done && (
            <p ref={done} tabIndex={-1} className="disco-reply text-lead font-semibold">
              {s.done}
            </p>
          )}
          <div aria-live="polite">
            {next && (
              <div key={next.kind === "question" ? next.need : next.kind} ref={reply} tabIndex={-1} role="group" aria-label="Answer" className="disco-reply">
                {next.kind === "none" && <p>No action it has learned fits that, so it does nothing. It can {all.map((a) => a.operation.by!.toLowerCase()).join(", ")}.</p>}
                {next.kind === "off" && (
                  <p>
                    <b>{next.action.name}</b> is still off. {next.action.off}, so the tool will not guess one.
                  </p>
                )}
                {next.kind === "question" && (
                  <>
                    <p className="font-semibold">{next.ask}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {next.options.map((o) => (
                        <button
                          key={o.value}
                          type="button"
                          className="disco-chip"
                          onClick={() => {
                            flushSync(() => send({ type: "answer", given: { [next.need]: o.value } }));
                            reply.current?.focus({ preventScroll: true });
                          }}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {next.kind === "ready" && (
                  <div className="disco-card">
                    <dl>
                      <div>
                        <dt>The model said</dt>
                        <dd>
                          {next.action.name}, {next.said.join(", ")}
                        </dd>
                      </div>
                      {next.lines.map((l) => (
                        <div key={l.name}>
                          <dt>{l.name}</dt>
                          <dd>{l.text}</dd>
                        </div>
                      ))}
                      <div>
                        <dt>Code will send</dt>
                        <dd>
                          {next.call.method} <Address path={next.call.path} />
                          <span className="block text-small text-quiet">Fingerprint {fingerprint({ method: next.call.method, path: next.call.path, ...next.call.body, ...next.call.query })}</span>
                        </dd>
                      </div>
                    </dl>
                    <Button
                      size="small"
                      onClick={() => {
                        flushSync(() => send({ type: "confirm", call: next.call, done: next.done }));
                        done.current?.focus({ preventScroll: true });
                      }}
                    >
                      {next.action.writes ? "Confirm this request" : "Look it up"}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {exploring ? "" : `${many(useful.length, "request")} kept, ${many(ops.length, "address")} found, ${many(all.filter((a) => !a.off).length, "action")} proven.`}
      </p>
      {caption && <figcaption className="border-t border-rule bg-bench px-4 py-3.5 text-small text-quiet md:px-6">{caption}</figcaption>}
    </figure>
  );
}
