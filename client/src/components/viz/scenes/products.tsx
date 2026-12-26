import { FileSpreadsheet, FileText, Image, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { B, Cursor, dice, Mark, Svg, type Scene } from "../kit";

/** Words that arrive one after the other, the way a model writes. */
const Words = ({ a, children }: { a: string; children: string }) => (
  <>
    {children.split(" ").map((w, i) => (
      <span key={i} data-a={a}>
        {w}{" "}
      </span>
    ))}
  </>
);

/* ---- ActionBridge: a shop's buttons, the requests they send, the action they teach, and a person who approves it ---- */
const bookings = [
  { who: "Maya", day: "Thu", y: 7.4, does: "Move", request: "PATCH", path: "/bookings/", id: "7f21" },
  { who: "Oren", day: "Fri", y: 11.6, does: "Move", request: "PATCH", path: "/bookings/", id: "9c02" },
  { who: "Ines", day: "Sun", y: 15.8, does: "Find", request: "GET", path: "/bikes/", id: "gravel" },
];
export const actionbridge: Scene = {
  draw: () => (
    <>
      <B x={1.6} y={1.8} w={19} h={17.2} className="v-paper" />
      <B x={2.8} y={2.7} className="v-ink v-bold v-nowrap">Harbor Bikes</B>
      <B x={1.6} y={5.2} w={19} h={0.08} style={{ background: "#14161b" }} />
      <B x={1.6} y={5.3} w={19} h={4.2} a="flash" style={{ background: "rgb(156 192 255 / .5)" }} />
      {bookings.map((b, i) => (
        <div key={b.who}>
          {i > 0 && <B x={2.8} y={b.y - 2.1} w={16.6} h={0.06} style={{ background: "#dbdfe6" }} />}
          <B x={2.8} y={b.y - 0.95} className="v-ink v-bold">{b.who}</B>
          <B x={9.2} y={b.y - 0.95} a={i ? undefined : "before"} className="v-ink-quiet" style={i ? undefined : { opacity: 0 }}>{b.day}</B>
          {!i && <B x={9.2} y={b.y - 0.95} a="after" className="v-ink v-bold">Sat</B>}
          <B x={14} y={b.y - 1.45} w={5.4} h={2.9} a={`key${i}`} className="v-chip v-ink" style={{ boxShadow: "inset 0 0 0 1.25px #14161b88" }}>{b.does}</B>
        </div>
      ))}

      <B x={22} y={1.8} w={24.4} h={10} className="v-panel" />
      <B x={23.2} y={2.5} className="tx kq">What the browser sends</B>
      {bookings.map((b, i) => (
        <B key={b.id} x={23.2} y={4.9 + i * 2.25} a={`line${i}`} className="v-nowrap">
          <b className="v-bold">{b.request}</b> {b.path}
          <span className={i < 2 ? "v-id" : undefined} data-a={i < 2 ? "id" : undefined}>{b.id}</span>
        </B>
      ))}

      <B x={22} y={12.8} w={24.4} h={6.2} a="learned" className="bg k4" style={{ borderRadius: "calc(var(--u)*.8)" }} />
      <B x={23.2} y={13.7} a="learned" className="v-bold v-nowrap">Move a booking</B>
      <B x={23.2} y={16} a="learned" className="v-nowrap">
        PATCH /bookings/<span className="v-id">{"{id}"}</span>
      </B>
      <B x={45.4} y={13.7} a="proven" className="v-flex v-bold !gap-[0.3em]" style={{ transform: "translateX(-100%)" }}>
        <Mark className="!text-white" />
        Proven
      </B>

      <B x={1.6} y={20.4} w={19} h={3.8} a="ask" className="v-bubble bg k1 v-bold v-nowrap justify-center !px-0">Move Maya to Saturday</B>
      <B x={1.8} y={24.9} w={18.8} a="ask" className="tx kq">The agent asks. A person approves.</B>
      <B x={22} y={20.4} w={24.4} h={8} a="card" className="v-panel edge kw" />
      <B x={23.4} y={21.7} a="card" className="v-bold v-nowrap">Move a booking</B>
      <B x={23.4} y={24.4} a="card" className="tx kq v-nowrap">Maya to Saturday</B>
      <B x={37.9} y={22.8} w={7.5} h={3.3} a="card approve" className="v-chip bg kw">Approve</B>
      <Cursor x={42.4} y={25} />
    </>
  ),
  play: ({ tl, $, u, ux }) => {
    const go = (x: number, y: number) => ({ x: (x - 42.4) * ux, y: (y - 25) * u });
    const press = (name: string) => tl.to($(name), { scale: 0.88, duration: 0.09, repeat: 1, yoyo: true, ease: "none" });
    const move = (x: number, y: number, duration = 0.55) => tl.to($("cursor"), { ...go(x, y), duration, ease: "power2.inOut" });
    tl.set($("cursor"), go(11, 21), 0).set($("before"), { opacity: 1 }, 0).set([...$("after"), ...$("flash")], { opacity: 0 }, 0).addLabel("start", 0.35);
    bookings.forEach((b, i) => {
      tl.to($("cursor"), { ...go(17.2, b.y + 0.4), duration: i ? 0.42 : 0.7, ease: "power2.inOut" }, i ? ">" : "start");
      press(`key${i}`);
      tl.from($(`line${i}`), { x: (14 - 23.2) * ux, y: (b.y - 5.4 - i * 2.25) * u, opacity: 0, duration: 0.55 }, "<0.05");
    });
    tl.from($("id"), { backgroundColor: "rgb(156 192 255 / 0)", color: "#f0f2f6", duration: 0.35, ease: "none" }, "+=0.15")
      .from($("learned"), { x: 3 * u, opacity: 0, duration: 0.55 }, "<0.2")
      .from($("proven"), { opacity: 0, duration: 0.35, ease: "none" }, "<0.35")
      .from($("ask"), { x: -3 * u, opacity: 0, duration: 0.5, stagger: 0.12 }, "+=0.25")
      .from($("card"), { y: 2.5 * u, opacity: 0, duration: 0.5 }, "+=0.35");
    move(42.4, 25, 0.75);
    press("approve");
    tl.addLabel("moved")
      .to($("before"), { opacity: 0, duration: 0.2, ease: "none" }, "moved+=0.15")
      .fromTo($("after"), { opacity: 0, y: 1.2 * u }, { opacity: 1, y: 0, duration: 0.45, immediateRender: false }, "moved+=0.25")
      .set($("flash"), { opacity: 1 }, "moved+=0.15")
      .fromTo($("flash"), { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 0.5, immediateRender: false }, "moved+=0.15");
  },
};

/* ---- SyncX: passages scored two ways, then an answer that carries its sources ---- */
const passages = [
  { name: "Rental terms", words: 1, meaning: 1, was: 2 },
  { name: "Refunds", words: 0.77, meaning: 0.92, was: 4 },
  { name: "Damage cover", words: 0.12, meaning: 0.32, was: 1 },
  { name: "Opening hours", words: 0.05, meaning: 0.16, was: 0 },
  { name: "Bike sizes", words: 0.09, meaning: 0.05, was: 3 },
];
const ROW = 4.35;
export const syncx: Scene = {
  draw: () => (
    <>
      <B x={3.6} y={1.8} w={18} h={3.9} a="question" className="v-bubble bg k1 v-bold v-nowrap">Can I still cancel?</B>
      <B x={1.6} y={7.2} w={20} h={14.6} a="reply" className="v-panel" />
      <B x={2.9} y={8.4} w={18.5} className="v-m">
        <Words a="say1">Yes, up to 24 hours before pickup.</Words>
        <span className="v-id" data-a="cite1">1</span>
      </B>
      <B x={2.9} y={14.9} w={18.5} className="v-m">
        <Words a="say2">The money is back in 5 working days.</Words>
        <span className="v-id" data-a="cite2">2</span>
      </B>
      <B x={1.8} y={23.2} w={19.8} a="held" className="v-flex !items-start">
        <Mark className="mt-[0.1em]" />
        <span>Both quotes were found in their sources</span>
      </B>

      <B x={24} y={2.6} className="tx kq v-nowrap">Passages, scored in two ways</B>
      {passages.map((p, i) => (
        <div key={p.name} className="v-b" data-a={`row${i} rows`} style={{ left: 0, top: 0, width: "100%", height: "100%" }}>
          <B x={23.6} y={5.4 + i * ROW} w={22.8} h={3.7} className={cn("v-panel", i < 2 && "edge k1")} a={i < 2 ? "best" : undefined} style={i < 2 ? undefined : { opacity: 0.45 }} />
          {i < 2 && (
            <B x={24.4} y={6.25 + i * ROW} a="best">
              <span className="v-id">{i + 1}</span>
            </B>
          )}
          <B x={i < 2 ? 26.7 : 24.8} y={6.3 + i * ROW} className={cn("v-nowrap", i < 2 ? "v-bold" : "tx kq")}>{p.name}</B>
          <B x={37.8} y={6.35 + i * ROW} w={7.6 * p.words} h={0.7} a="bar" className="bg k3 rounded-full" />
          <B x={37.8} y={7.6 + i * ROW} w={7.6 * p.meaning} h={0.7} a="bar" className="bg k1 rounded-full" />
        </div>
      ))}
      <B x={46.4} y={27.4} className="v-flex tx kq v-nowrap !gap-[0.35em]" style={{ transform: "translateX(-100%)" }}>
        <span className="bg k3 h-[0.55em] w-[1.1em] rounded-full" /> By words
        <span className="bg k1 ml-[0.45em] h-[0.55em] w-[1.1em] rounded-full" /> By meaning
      </B>
    </>
  ),
  play: ({ tl, $, u }) => {
    tl.from($("question"), { x: 3 * u, opacity: 0, duration: 0.5 }, 0.3)
      .from($("rows"), { opacity: 0, duration: 0.3, stagger: 0.07, ease: "none" }, "+=0.1")
      .from($("bar"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.7, stagger: 0.05 }, "<0.15")
      .addLabel("rank", "+=0.35");
    passages.forEach((p, i) => tl.from($(`row${i}`), { y: (p.was - i) * ROW * u, duration: 0.85, ease: "power3.inOut" }, "rank"));
    tl.from($("best"), { opacity: 0, duration: 0.3, ease: "none" }, ">-0.1")
      .from($("reply"), { opacity: 0, y: 1.5 * u, duration: 0.45 }, "+=0.1")
      .from($("say1"), { opacity: 0, duration: 0.05, stagger: 0.085, ease: "none" }, "<0.25")
      .from($("cite1"), { scale: 0, opacity: 0, duration: 0.3, ease: "back.out(2)", display: "inline-block" }, ">")
      .from($("say2"), { opacity: 0, duration: 0.05, stagger: 0.085, ease: "none" }, ">0.05")
      .from($("cite2"), { scale: 0, opacity: 0, duration: 0.3, ease: "back.out(2)", display: "inline-block" }, ">")
      .from($("held"), { opacity: 0, y: 1 * u, duration: 0.45 }, "+=0.25");
  },
};

/* ---- The phone agent: two voices on one time line, and the moment the agent gives way ---- */
const START = 8.6;
const STEP = 0.6;
const turns = [
  { who: "caller", from: 8.6, to: 17.4, says: "I need to see the doctor." },
  { who: "agent", from: 20, to: 32.4, unsaid: 36.4, says: "I have Wednesday at" },
  { who: "caller", from: 30.6, to: 37, says: "Thursday, please." },
  { who: "agent", from: 39.4, to: 46.2, says: "Thursday at ten is free." },
] as const;
const voices = (() => {
  const roll = dice(11);
  return turns.flatMap((t) => {
    const end = "unsaid" in t ? t.unsaid : t.to;
    const count = Math.floor((end - t.from) / STEP);
    return Array.from({ length: count }, (_, i) => {
      const x = t.from + i * STEP;
      // Syllables: a slow swell with a quick one on it, and never quite silent.
      const swell = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.62 + t.from));
      return { x, h: 0.9 + 6.6 * swell * (0.45 + 0.55 * roll()), who: t.who, unsaid: x > t.to };
    });
  });
})();
const lane = { caller: 6.6, agent: 15.4 };
export const voice: Scene = {
  draw: () => (
    <>
      <B x={1.6} y={5.7} className="tx kw v-bold">Caller</B>
      <B x={1.6} y={14.5} className="tx k1 v-bold">Agent</B>
      <Svg>
        {[lane.caller, lane.agent].map((y) => (
          <path key={y} d={`M${START * 10} ${y * 10}H464`} className="ln thin kl" />
        ))}
        {voices.map((v) => (
          <rect key={`${v.who}${v.x}`} data-a="bar" data-x={v.x} x={v.x * 10} y={(lane[v.who] - v.h / 2) * 10} width={3.4} height={v.h * 10} rx={1.7} className={cn("fi", v.unsaid ? "kl" : v.who === "caller" ? "kw" : "k2")} />
        ))}
        <path d="M464 12V205" className="ln ki" data-a="head" />
      </Svg>
      {turns.map((t, i) => (
        <B key={i} x={t.from - 0.1} y={21.6} w={i === 1 ? 10.2 : i === 2 ? 8.4 : 8.8} a={`say${i}`} className={cn("tx", t.who === "caller" ? "kw" : "k1")}>
          {t.says}
        </B>
      ))}
      <B x={19.6} y={9.7} a="route" className="tx kq v-nowrap">Routed in under 60 ms</B>
      <B x={45.9} y={9.7} a="yield" className="tx kq v-nowrap" style={{ transform: "translateX(-100%)" }}>Gives way</B>
    </>
  ),
  play: ({ tl, $, u }) => {
    const LENGTH = 8;
    const when = (x: number) => 0.3 + ((x - START) / (46.4 - START)) * LENGTH;
    tl.fromTo($("head"), { x: (START - 46.4) * 10 }, { x: 0, duration: LENGTH, ease: "none" }, 0.3);
    for (const bar of $("bar") as SVGElement[]) tl.from(bar, { scaleY: 0.06, opacity: 0.15, transformOrigin: "50% 50%", duration: 0.35, ease: "power2.out" }, when(Number(bar.dataset.x)));
    turns.forEach((t, i) => tl.from($(`say${i}`), { opacity: 0, y: 0.8 * u, duration: 0.4 }, when(t.from) + 0.35));
    tl.from($("route"), { opacity: 0, duration: 0.3, ease: "none" }, when(19.2))
      .from($("yield"), { opacity: 0, duration: 0.3, ease: "none" }, when(32.6));
  },
};

/* ---- Workmate: two questions, two ways to an answer, and no way out to the internet ---- */
const files = [
  { name: "Lease.pdf", Icon: FileText },
  { name: "Costs.xlsx", Icon: FileSpreadsheet },
  { name: "Notes.docx", Icon: FileText },
  { name: "Scan.png", Icon: Image },
];
const asks = [
  { y: 5, ask: "When does the lease end?", tool: "Search by meaning", answer: "At the end of March", from: "Lease.pdf, page 4", file: 0 },
  { y: 17.2, ask: "What did we spend in May?", tool: "SQL on the table", answer: "8,240 in total", from: "Costs.xlsx, 14 rows", file: 1 },
];
const fileY = (i: number) => 7.2 + i * 5.3;
export const workmate: Scene = {
  draw: () => (
    <>
      <B x={1.8} y={1.5} className="v-bold">One case, its files</B>
      <B x={32.4} y={0.95} w={14} h={3} a="offline" className="v-chip bg kw !gap-[0.4em]">
        <WifiOff className="v-mark" />
        No internet
      </B>
      <Svg>
        {asks.map((q, i) => (
          <g key={q.ask} className="ln k2">
            <path data-a={`wire${i}`} pathLength={1000} d={`M146 ${fileY(q.file) * 10}C162 ${fileY(q.file) * 10} 156 ${(q.y + 7.4) * 10} 174 ${(q.y + 7.4) * 10}`} className="ln draw k2" />
            <path data-a={`wire${i}`} pathLength={1000} d={`M282 ${(q.y + 7.4) * 10}H300`} className="ln draw k2" />
          </g>
        ))}
      </Svg>
      {files.map(({ name, Icon }, i) => (
        <div key={name}>
          <B x={1.6} y={fileY(i) - 2} w={13} h={4} className="v-panel" />
          {i < 2 && <B x={1.6} y={fileY(i) - 2} w={13} h={4} a={`file${i}`} className="v-panel edge k1 !bg-transparent" />}
          <B x={2.3} y={fileY(i) - 0.95} className="v-flex v-nowrap !gap-[0.35em]">
            <Icon className="v-mark tx k1" />
            {name}
          </B>
        </div>
      ))}
      {asks.map((q, i) => (
        <div key={q.ask}>
          <B x={22.4} y={q.y} w={24} h={3.7} a={`ask${i}`} className="v-bubble bg k1 v-bold v-nowrap justify-center">{q.ask}</B>
          <B x={17.4} y={q.y + 5.1} w={10.8} h={4.6} a={`tool${i}`} className="v-panel v-flex justify-center px-[0.4em] text-center leading-[1.15]">{q.tool}</B>
          <B x={30} y={q.y + 5.1} w={16.4} h={5.4} a={`answer${i}`} className="v-panel" />
          <B x={30.9} y={q.y + 5.8} a={`answer${i}`} className="v-bold v-nowrap">{q.answer}</B>
          <B x={30.9} y={q.y + 8} a={`answer${i}`} className="tx kq v-nowrap">{q.from}</B>
        </div>
      ))}
    </>
  ),
  play: ({ tl, $, u }) => {
    tl.from($("offline"), { scale: 0.7, opacity: 0, duration: 0.5, ease: "back.out(1.8)" }, 0.5);
    asks.forEach((_, i) => {
      tl.from($(`ask${i}`), { x: 3 * u, opacity: 0, duration: 0.5 }, i ? "+=0.7" : "+=0.2")
        .from($(`file${i}`), { opacity: 0, duration: 0.25, ease: "none" }, "+=0.2")
        .from($(`tool${i}`), { scale: 0.85, opacity: 0, duration: 0.4 }, "<0.2")
        .fromTo($(`wire${i}`), { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 0.45, stagger: 0.35, ease: "power2.inOut" }, "<")
        .from($(`answer${i}`), { x: -1.5 * u, opacity: 0, duration: 0.5 }, ">-0.1");
    });
  },
};

/* ---- Document AI: a photographed card becomes a record, and what cannot be read stays empty ---- */
const fields = [
  { label: "Company", value: "Blue Harbor Tiles", at: [3.6, 6.9], w: 15, y: 4.9 },
  { label: "Name", value: "Nina Rao", at: [3.6, 10.7], w: 8.6, y: 10 },
  { label: "Phone", value: "", at: [3.6, 14.2], w: 12.4, y: 15.1 },
  { label: "Website", value: "blueharbor.example", at: [3.6, 17.7], w: 17, y: 20.2 },
] as const;
export const documentAi: Scene = {
  draw: () => (
    <>
      <B x={1.8} y={4.6} w={20.6} h={17} className="v-paper" />
      {fields.map((f) => (
        <div key={f.label}>
          {f.value ? (
            <B x={f.at[0]} y={f.at[1]} className={cn("v-nowrap v-ink", f.label === "Company" && "v-bold")}>{f.value}</B>
          ) : (
            <B x={f.at[0]} y={f.at[1]} className="v-nowrap v-ink" style={{ filter: "blur(calc(var(--u)*.22))", opacity: 0.75 }}>+91 8 88 88 88</B>
          )}
          <B x={f.at[0] - 0.6} y={f.at[1] - 0.45} w={f.w} h={2.7} a="found" className={cn("edge", f.value ? "k3" : "kw")} style={{ borderRadius: "calc(var(--u)*.35)" }} />
        </div>
      ))}
      <B x={1.8} y={4.6} w={20.6} h={0.28} a="scan" className="bg k3" style={{ opacity: 0 }} />
      <B x={1.9} y={23.2} w={20.6} className="tx kq">English, Hindi and Gujarati. It never guesses.</B>

      <B x={26} y={1.8} w={20.4} h={24.6} className="v-panel" />
      {fields.map((f, i) => (
        <div key={f.label}>
          {i > 0 && <B x={27.4} y={f.y - 1.25} w={17.6} h={0.07} className="bg kl" />}
          <B x={27.4} y={f.y - 0.6} className="tx kq">{f.label}</B>
          {f.value ? (
            <B x={27.4} y={f.y + 1.45} a={`value${i}`} className="v-bold v-nowrap">{f.value}</B>
          ) : (
            <B x={27.4} y={f.y + 1.45} a={`value${i}`} className="tx kw v-bold v-nowrap">Could not be read</B>
          )}
        </div>
      ))}
    </>
  ),
  play: ({ tl, $, u, ux }) => {
    const found = $("found");
    tl.fromTo($("scan"), { y: 0, opacity: 0.9 }, { y: 16.7 * u, duration: 1.9, ease: "power1.inOut" }, 0.5).to($("scan"), { opacity: 0, duration: 0.2, ease: "none" });
    fields.forEach((f, i) => tl.from(found[i], { opacity: 0, scale: 1.12, duration: 0.3 }, 0.5 + 1.9 * (0.16 + i * 0.22)));
    fields.forEach((f, i) => {
      if (f.value) tl.from($(`value${i}`), { x: (f.at[0] - 27.4) * ux, y: (f.at[1] - f.y - 1.45) * u, opacity: 0, duration: 0.8, ease: "power3.inOut" }, i ? "+=0.05" : "+=0.2");
      else tl.from($(`value${i}`), { opacity: 0, duration: 0.45, ease: "none" }, "+=0.2");
    });
  },
};
