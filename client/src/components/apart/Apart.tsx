import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useLocation } from "wouter";
import { siteTools } from "@shared/content/apart";
import { apartWords } from "@shared/content/apart-words";
import { asked, requestText, type Asked, type Option, type SiteTool } from "@shared/lab/site";
import { usePrefs } from "@/app/providers";
import { Button, iconButtonClass } from "@/components/ui/button";
import { copyText } from "@/lib/copy";
import { motionAllowed } from "@/lib/motion";
import { AppLink, navigateTo } from "@/lib/nav";
import { hasWebMcp, outcome, sha256, type Found } from "@/lib/site-tools";
import { cn, many } from "@/lib/utils";
import { readPage, type Reading } from "./read-page";
import "@/components/lab/discovery.css";
import "./apart.css";

const TURN = 30;
const SQUASH = 0.54;
const cos = Math.cos((TURN * Math.PI) / 180);
const sin = Math.sin((TURN * Math.PI) / 180);

/** How far the page takes to lie back down; the scene waits for it (apart.css has the same number). */
const CLOSE_MS = 560;

interface Place {
  w: number;
  h: number;
  x: number;
  y: number;
  scale: number;
  gap: number;
}

/** Room beside the layers for their names, in pixels. Narrow windows show a number there and the name in the panel. */
const NAMES = 236;

/** Fits four tilted layers the size of the window, and their names, into the space the panel leaves free. */
function place(w: number, h: number): Place {
  const wide = window.innerWidth >= 1024;
  const names = wide ? NAMES : 44;
  const free = wide ? { w: w - Math.min(496, window.innerWidth * 0.4) - names, h } : { w: w - names, h: h * 0.4 };
  const across = w * cos + h * sin;
  const down = (w * sin + h * cos) * SQUASH;
  const apart = 0.42; // Distance between two layers, as a share of a layer's height on the screen
  const scale = Math.min((free.w * 0.92) / across, (free.h * 0.9) / (down * (1 + 3 * apart)));
  const gap = down * scale * apart;
  return { w, h, scale, gap, x: free.w / 2 - w / 2, y: (free.h - 3 * gap) / 2 - h / 2 };
}
const turn = -TURN + "deg";
const tilt = (p: Place, i = 0) => `translate(${p.x}px, ${p.y + i * p.gap}px) scale(${p.scale}, ${p.scale * SQUASH}) rotate(${turn})`;

/** Where a corner of the layers lands in the window. */
const corner = (p: Place, right: number, low: number) => {
  const u = (right * p.w) / 2;
  const v = (low * p.h) / 2;
  return { x: p.w / 2 + p.x + p.scale * (u * cos + v * sin), y: p.h / 2 + p.y + p.scale * SQUASH * (v * cos - u * sin) };
};

const kb = (bytes: number) => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1e3)} KB`);

/** An address with its changing part set apart. */
const Address = ({ children }: { children: string }) => (
  <>
    {children.split(/(\{\w+\})/).map((p, i) => (p.startsWith("{") ? <b key={i} className="disco-id">{p}</b> : <span key={i}>{p}</span>))}
  </>
);

const Lines = ({ rows }: { rows: { key: string; left: ReactNode; right?: ReactNode }[] }) => (
  <ul className="apart-lines">
    {rows.map((r) => (
      <li key={r.key}>
        <span className="min-w-0 [overflow-wrap:anywhere]">{r.left}</span>
        {r.right !== undefined && <span className="tabular flex-none text-quiet">{r.right}</span>}
      </li>
    ))}
  </ul>
);

interface Card {
  tool: SiteTool;
  option?: Option;
  value: string;
  print: string;
}
type Answer = { kind: "card"; card: Card } | { kind: "question"; asked: Asked } | { kind: "found"; words: string; found: Found[] } | { kind: "said"; text: string } | null;

/** What an action will do, in one line. */
function plainly(tool: SiteTool, option?: Option) {
  switch (tool.name) {
    case "open_page":
    case "open_project":
    case "open_model":
      return `Opens ${option!.label}`;
    case "show_projects":
      return `Shows the projects from ${option!.label}`;
    case "get_document":
      return `Opens ${option!.label} as a PDF`;
    case "switch_theme":
      return `Turns the site ${option!.label.toLowerCase()}`;
    default:
      return tool.title;
  }
}

function Ask({ go }: { go: (href: string) => void }) {
  const { theme, toggleTheme } = usePrefs();
  const [draft, setDraft] = useState("");
  const [answer, setAnswer] = useState<Answer>(null);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  // An answer below the edge of the panel would look like no answer.
  useEffect(() => {
    if (answer) box.current?.scrollIntoView({ block: "nearest", behavior: motionAllowed() ? "smooth" : "auto" });
  }, [answer]);

  const input = (tool: SiteTool, value: string): Record<string, string> => (tool.input ? { [tool.input.name]: value } : {});
  const card = async (tool: SiteTool, option?: Option) => {
    const value = option?.value ?? "";
    setAnswer({ kind: "card", card: { tool, option, value, print: await sha256(requestText(tool.name, input(tool, value))) } });
  };
  const ask = (sentence: string) => {
    const a = asked(sentence, siteTools);
    if (!a) return setAnswer({ kind: "said", text: apartWords.none });
    if (a.tool.name === "find") {
      const result = outcome("find", sentence);
      const found = result && "found" in result ? result.found : [];
      return setAnswer(found.length ? { kind: "found", words: sentence, found } : { kind: "said", text: apartWords.none });
    }
    if (a.tool.input && !a.option) return setAnswer({ kind: "question", asked: a });
    void card(a.tool, a.option);
  };
  const run = async ({ tool, value, print }: Card) => {
    // The check an agent's request goes through: it has to be the request the card was made from.
    if ((await sha256(requestText(tool.name, input(tool, value)))) !== print) return;
    const result = outcome(tool.name, value);
    if (!result) return;
    if ("go" in result) return go(result.go);
    if ("theme" in result) {
      if (result.theme !== theme) toggleTheme();
      return setAnswer({ kind: "said", text: `The site is ${result.theme} now.` });
    }
    if ("copy" in result) {
      await copyText(result.copy, "Email address copied");
      setAnswer({ kind: "said", text: "The email address is copied." });
    }
  };

  return (
    <div ref={box} className="mt-6 scroll-my-4 rounded-xl bg-accent-soft p-5">
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (draft.trim()) ask(draft.trim());
        }}
      >
        <label htmlFor={id} className="text-h3 font-semibold">
          {apartWords.ask.label}
        </label>
        <p id={`${id}-hint`} className="mt-1 text-[1rem]">
          {apartWords.ask.hint}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input id={id} aria-describedby={`${id}-hint`} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type a request" autoComplete="off" className="disco-input basis-56" />
          <Button type="submit" size="small" className="min-h-[2.75rem]" disabled={!draft.trim()}>
            {apartWords.ask.button}
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {apartWords.ask.try.map((t) => (
            <button
              key={t}
              type="button"
              className="disco-chip bg-sheet"
              onClick={() => {
                setDraft(t);
                ask(t);
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </form>
      <div aria-live="polite">
        {answer && (
          <div key={answer.kind === "card" ? answer.card.print : answer.kind} className="apart-answer">
            {answer.kind === "said" && <p>{answer.text}</p>}
            {answer.kind === "found" && (
              <ul className="space-y-3">
                {answer.found.map((f) => (
                  <li key={f.address}>
                    <button type="button" className="link text-left font-semibold" onClick={() => go(f.address)}>
                      {f.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {answer.kind === "question" && (
              <>
                <p className="font-semibold">{answer.asked.tool.input!.ask}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {answer.asked.tool.input!.options!.map((o) => (
                    <button key={o.value} type="button" className="disco-chip" onClick={() => void card(answer.asked.tool, o)}>
                      {o.label}
                    </button>
                  ))}
                </div>
              </>
            )}
            {answer.kind === "card" && (
              <>
                <p className="text-[1.125rem] font-semibold leading-snug">{plainly(answer.card.tool, answer.card.option)}</p>
                <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-small">
                  <dt className="text-quiet">Action</dt>
                  <dd className="font-semibold">{answer.card.tool.name}</dd>
                  {answer.card.tool.input && (
                    <>
                      <dt className="text-quiet">{answer.card.tool.input.name}</dt>
                      <dd className="font-semibold [overflow-wrap:anywhere]">{answer.card.value}</dd>
                    </>
                  )}
                  <dt className="text-quiet">Fingerprint</dt>
                  <dd className="tabular font-semibold">{answer.card.print.slice(0, 24).replace(/(.{4})(?=.)/g, "$1 ")}</dd>
                </dl>
                <p className="mt-3 text-small text-quiet">{apartWords.card.note}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="small" className="min-h-[2.75rem]" onClick={() => void run(answer.card)}>
                    {apartWords.card.yes}
                  </Button>
                  <Button size="small" variant="outline" className="min-h-[2.75rem]" onClick={() => setAnswer(null)}>
                    {apartWords.card.no}
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * How an AI agent sees the page in front of the visitor, which is how ActionBridge looks at a whole application. The page
 * itself tilts and shrinks, with everything on it still in place. The three layers under it come out one by one: the
 * files it loaded, its addresses and the actions an agent can use. Each has its name beside it, the panel explains it
 * in a sentence, and a box at the end really runs those actions.
 */
export default function Apart({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [at, setAt] = useState<Place | null>(null);
  const [apart, setApart] = useState(false);
  const [lit, setLit] = useState<number | null>(null);
  const [reading, setReading] = useState<Reading | null>(null);
  const [location] = useLocation();
  const down = useRef<ReturnType<typeof setTimeout>>();
  const next = useRef<string | null>(null);
  const from = useRef(location);
  const opener = useRef<Element | null>(null);
  /** The page the overlay was opened on. */
  const left = useRef(location);
  const panel = useRef<HTMLDivElement>(null);

  // Cut the window's part out of the page and tilt it in place: the document keeps its length and its scroll position.
  const lay = () => {
    const page = document.getElementById("page")!;
    const [w, h, top] = [page.offsetWidth, window.innerHeight, window.scrollY];
    const p = place(w, h);
    Object.assign(page.style, {
      transformOrigin: `50% ${top + h / 2}px`,
      // Measured from the top, so the sheet keeps its size when something further down arrives late.
      clipPath: `inset(${top}px 0 calc(100% - ${top + h}px) 0 round ${Math.round(w / 60)}px)`,
    });
    setAt(p);
    return { page, p };
  };

  useLayoutEffect(() => {
    if (!open) return;
    clearTimeout(down.current);
    const { page, p } = lay();
    page.dataset.apart = "open";
    setReading(readPage(page));
    page.getBoundingClientRect(); // The tilt starts from the flat page, so its first position has to be known.
    page.style.transform = tilt(p);
    setApart(true);
    const fit = () => {
      const now = lay();
      now.page.style.transform = tilt(now.p);
    };
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      setApart(false);
      setLit(null);
      page.dataset.apart = "closing";
      page.style.transform = "none";
      const flat = () => {
        delete page.dataset.apart;
        Object.assign(page.style, { transform: "", transformOrigin: "", clipPath: "" });
        const href = next.current;
        next.current = null;
        if (href) navigateTo(href);
      };
      if (motionAllowed()) down.current = setTimeout(flat, CLOSE_MS);
      else flat();
    };
  }, [open]);

  // An action opened another page: it takes its place on the tilted sheet, then the sheet lies down.
  useEffect(() => {
    if (from.current === location) return;
    from.current = location;
    if (!open) return;
    const { page, p } = lay();
    page.style.transform = tilt(p);
    const t = setTimeout(() => onOpenChange(false), motionAllowed() ? 420 : 0);
    return () => clearTimeout(t);
  }, [location, open, onOpenChange]);

  const go = (href: string) => {
    if (href.endsWith(".pdf")) return void window.open(href, "_blank");
    const [path, hash] = href.split("#");
    if (!hash && path !== location) return navigateTo(path);
    next.current = href;
    onOpenChange(false);
  };

  const rows = useMemo(() => {
    if (!reading) return [];
    const { page, files, addresses, actions } = apartWords;
    const pick = (list: { address: string; seen: number }[]) => list.slice(0, 9).map((p) => ({ key: p.address, left: <Address>{p.address}</Address>, right: p.seen > 1 ? p.seen : undefined }));
    return [
      { ...page, sum: `${many(reading.headings.length, "heading")}, ${many(reading.links, "link")}, ${many(reading.buttons, "control")}`, lines: reading.headings.slice(0, 9).map((h, i) => ({ key: `${i}`, left: h })), print: [] },
      { ...files, sum: `${many(reading.fileCount, "file")}, ${kb(reading.size)}, ${reading.elsewhere ? `${many(reading.elsewhere, "other server")}` : "all from one server"}`, lines: pick(reading.files), print: reading.files.map((f) => f.address) },
      { ...addresses, sum: reading.addresses.length < reading.addressCount ? `${many(reading.addressCount, "address")}, ${many(reading.addresses.length, "pattern")}` : many(reading.addressCount, "address"), lines: pick(reading.addresses), print: reading.addresses.map((a) => a.address) },
      { ...actions, sum: many(siteTools.length, "action"), lines: siteTools.map((t) => ({ key: t.name, left: t.name, right: t.effect === "none" ? "only answers" : "opens or changes" })), print: siteTools.map((t) => `${t.name}(${t.input?.name ?? ""})`) },
    ];
  }, [reading]);

  const over = (i: number) => lit !== null && i < lit;
  useEffect(() => {
    const page = document.getElementById("page");
    if (page) page.dataset.dim = open && lit !== null && lit > 0 ? "true" : "";
  }, [lit, open]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="apart-scene" aria-hidden="true">
          {at &&
            rows.map((r, i) => (
              <div key={r.name} className={`apart-layer apart-layer-${i + 1}`} data-over={over(i) || undefined} style={{ "--i": i, width: at.w, height: at.h, transform: tilt(at, apart ? i : 0) } as CSSProperties}>
                {i > 0 && (
                  <ul>
                    {r.print.slice(0, 8).map((t, k) => (
                      <li key={t} data-hot={k === 0 || undefined}>
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          {at && (
            <>
              <svg className="apart-guides" data-apart={apart || undefined} width="100%" height="100%">
                {[corner(at, 1, 1), corner(at, -1, -1), corner(at, -1, 1)].map((c, i) => (
                  <line key={i} x1={c.x} y1={c.y} x2={c.x} y2={c.y + 3 * at.gap} />
                ))}
              </svg>
              {rows.map((r, i) => {
                const c = corner(at, 1, 1);
                return (
                  <div key={r.name} className="apart-name" data-apart={apart || undefined} data-on={lit === i || undefined} style={{ "--i": i, left: c.x, top: c.y + i * at.gap } as CSSProperties}>
                    <b>{i + 1}</b>
                    <span className="max-lg:hidden">
                      <span className="block font-semibold leading-snug">{r.name}</span>
                      <span className="block text-small text-screen-quiet">{r.sum}</span>
                    </span>
                  </div>
                );
              })}
            </>
          )}
        </Dialog.Overlay>
        <Dialog.Content
          ref={panel}
          className="apart-panel"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            opener.current = document.activeElement;
            left.current = location;
            panel.current?.focus();
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            // Back to the button, or to the start of the page an action opened. A target inside a page gets focus on arrival.
            const target = left.current === window.location.pathname ? opener.current : document.getElementById("main");
            if (!next.current && target instanceof HTMLElement) target.focus({ preventScroll: true });
          }}
        >
          <div className="apart-head">
            <Dialog.Title className="text-h3 max-[359px]:text-[1.1875rem]">{apartWords.title}</Dialog.Title>
            <Dialog.Close className={cn(iconButtonClass, "flex-none")} aria-label={apartWords.close} title={apartWords.close}>
              <X className="h-6 w-6" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-1">{apartWords.lead}</Dialog.Description>
          <ol className="mt-5" onPointerLeave={(e) => e.pointerType === "mouse" && setLit(null)}>
            {rows.map((r, i) => (
              <li key={r.name} className="apart-told" style={{ "--i": i } as CSSProperties} onPointerEnter={(e) => e.pointerType === "mouse" && setLit(i)}>
                <b aria-hidden="true">{i + 1}</b>
                <div className="min-w-0">
                  <h3 className="leading-snug">{r.name}</h3>
                  <p className="mt-1 text-[1rem] leading-normal text-quiet">{r.text}</p>
                  <details className="mt-1.5 text-[1rem]" onToggle={(e) => setLit(e.currentTarget.open ? i : null)}>
                    <summary className="inline-flex min-h-[2rem] cursor-pointer items-center gap-2 font-medium">
                      <span className="plus" aria-hidden="true" />
                      <span>
                        <span className="whitespace-nowrap">{apartWords.details}</span>
                        <span className="sr-only">: {r.name}</span> <span className="font-normal text-quiet">({r.sum})</span>
                      </span>
                    </summary>
                    <Lines rows={r.lines} />
                  </details>
                </div>
              </li>
            ))}
          </ol>
          <Ask go={go} />
          <p className="mt-4 text-small text-quiet">
            {hasWebMcp() ? apartWords.agents.on : apartWords.agents.off} {apartWords.live}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Dialog.Close asChild>
              <Button size="small" variant="outline" className="min-h-[2.75rem]">
                {apartWords.close}
              </Button>
            </Dialog.Close>
            <AppLink
              href="/work/actionbridge"
              className="link font-medium"
              onClick={(e) => {
                e.preventDefault();
                go("/work/actionbridge");
              }}
            >
              {apartWords.more}
            </AppLink>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
