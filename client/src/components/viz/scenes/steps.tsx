import { cn } from "@/lib/utils";
import { B, Cursor, Dot, Mark, Svg, type Scene } from "../kit";

/*
 * The six stages of ActionBridge, one drawing each, on the bike shop of the live model (shared/lab/discovery.ts): the
 * same three customers, the same requests and the fingerprint that the model computes for them.
 */
const round = { borderRadius: "calc(var(--u)*.6)" };
/** One line of text, centered on its height: it stands in the middle of its strip at every size of the frame. */
const Line = ({ className, style, ...rest }: Parameters<typeof B>[0]) => <B {...rest} className={cn("v-nowrap", className)} style={{ transform: "translateY(-50%)", ...style }} />;
/** The same, ending at its place. */
const End = ({ style, ...rest }: Parameters<typeof B>[0]) => <Line {...rest} style={{ transform: "translate(-100%, -50%)", ...style }} />;

/* ---- 1: two roles see two menus, and one plan holds what both can do ---- */
const menus = [
  { who: "Front desk", y: 1.8, ink: "k1", rows: ["Bookings", "Bikes", "Ask for a discount"] },
  { who: "Manager", y: 15.6, ink: "kw", rows: ["Bookings", "Reports", "Approve a discount"] },
];
const plan = ["Bookings", "Bikes", "Reports", "Discount, both"];
const planned = (row: string) => (row.includes("discount") ? 3 : plan.indexOf(row));
const rowY = (menu: number, i: number) => menus[menu].y + 5.1 + i * 2.75;
const planY = (i: number) => 9.9 + i * 4.5;
export const roles: Scene = {
  draw: () => (
    <>
      {menus.map((m, k) => (
        <div key={m.who} data-a={`menu${k}`} className="v-b inset-0">
          <B x={1.6} y={m.y} w={19} h={12.6} className="v-paper" />
          <Dot x={3.4} y={m.y + 2} d={1.1} className={cn("bg", m.ink)} style={{ boxShadow: "0 0 0 1.5px #14161b" }} />
          <Line x={4.8} y={m.y + 2} className="v-ink v-bold">{m.who}</Line>
          {m.rows.map((r, i) => (
            <div key={r}>
              <B x={2.2} y={rowY(k, i) - 1.3} w={17.8} h={2.6} a={`seen${k}${i}`} style={{ ...round, background: k ? "rgb(255 190 92 / .55)" : "rgb(156 192 255 / .55)" }} />
              <Line x={2.9} y={rowY(k, i)} className="v-ink">{r}</Line>
            </div>
          ))}
        </div>
      ))}
      <Svg>
        {menus.map((m, k) =>
          m.rows.map((r, i) => {
            const [from, to] = [rowY(k, i) * 10, planY(planned(r)) * 10 + (k ? 7 : -7)];
            return <path key={m.who + r} d={`M206 ${from}C254 ${from} 242 ${to} 288 ${to}`} pathLength={1000} className={cn("ln draw", m.ink)} data-a={`wire${k}${i}`} />;
          }),
        )}
      </Svg>
      <B x={27.6} y={3.4} w={18.8} h={23.2} className="v-panel" />
      <Line x={29} y={5.7} className="v-bold">One plan</Line>
      {plan.map((p, i) => {
        const inks = menus.filter((m) => m.rows.some((r) => planned(r) === i)).map((m) => m.ink);
        return (
          <div key={p}>
            <B x={28.8} y={planY(i) - 1.8} w={16.4} h={3.6} a={`part${i}`} className="bg kl" style={round} />
            {i === 3 && <B x={28.8} y={planY(i) - 1.8} w={16.4} h={3.6} a="both" className="bg k4" style={round} />}
            <Line x={29.8} y={planY(i)} a={`part${i}`} className={cn(i === 3 && "v-bold")}>{p}</Line>
            {inks.map((ink, n) => (
              <Dot key={ink} x={43.9 - (inks.length - 1 - n) * 1.3} y={planY(i)} d={1} a={`dot${ink}`} className={cn("bg", ink)} />
            ))}
          </div>
        );
      })}
    </>
  ),
  play: ({ tl, $, u, ux }) => {
    const there = new Set<number>();
    menus.forEach((m, k) => {
      tl.from($(`menu${k}`), { x: -2.5 * ux, opacity: 0, duration: 0.5 }, k ? "+=0.25" : 0.3);
      m.rows.forEach((r, i) => {
        const to = planned(r);
        tl.from($(`seen${k}${i}`), { scaleX: 0, transformOrigin: "0 50%", duration: 0.3 }, i ? "<0.4" : ">-0.1");
        tl.fromTo($(`wire${k}${i}`), { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" }, "<0.1");
        if (!there.has(to)) tl.from($(`part${to}`), { x: -1.6 * ux, opacity: 0, duration: 0.45 }, "<0.35");
        tl.from($(`dot${m.ink}`)[menus[k].rows.map(planned).sort().indexOf(to)], { scale: 0, duration: 0.3, ease: "back.out(2.4)" }, "<0.15");
        there.add(to);
      });
    });
    tl.from($("both"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.5, ease: "power2.inOut" }, "+=0.1").to($("both"), { y: -0.35 * u, duration: 0.14, repeat: 1, yoyo: true, ease: "sine.inOut" }, ">-0.05");
  },
};

/* ---- 2: a proxy between the browser and the server writes down what matters ---- */
const traffic: { text: string; out?: string }[] = [
  { text: "GET /bookings" },
  { text: "GET /fonts/shop.woff2", out: "Left out: a font" },
  { text: "PATCH /bookings/7f21" },
  { text: "POST /collect", out: "Left out: analytics" },
  { text: "PATCH /bookings/9c02" },
];
const lineY = (i: number) => 5.9 + i * 4.6;
export const capture: Scene = {
  draw: () => (
    <>
      <Line x={1.6} y={3.05} className="v-bold">The browser sends</Line>
      <Line x={25.8} y={3.05} className="v-bold">The proxy writes down</Line>
      <B x={23.85} y={5} w={0.3} h={23.4} className="bg k2 rounded-full" />
      <Dot x={24} y={3.05} d={1.3} a="live" className="bg ka" />
      {traffic.map(({ text, out }, i) => (
        <div key={text}>
          <B x={1.6} y={lineY(i)} w={20.6} h={3.6} a={`sent${i}`} className="v-panel" style={out ? { opacity: 0.6 } : undefined} />
          <Line x={2.5} y={lineY(i) + 1.8} a={`sent${i}`} className={cn(out && "tx kq")}>
            {text}
            {out && <span data-a={`cut${i}`} className="bg ki absolute inset-x-[-0.2em] top-[calc(50%-0.5px)] h-[1.5px]" />}
          </Line>
          {out ? (
            <Line x={26.7} y={lineY(i) + 1.8} a={`out${i}`} className="tx kq">{out}</Line>
          ) : (
            <>
              <B x={25.8} y={lineY(i)} w={20.6} h={3.6} a={`kept${i}`} className="bg k4" style={round} />
              <Line x={26.7} y={lineY(i) + 1.8} a={`kept${i}`} className="v-bold">{text}</Line>
            </>
          )}
        </div>
      ))}
    </>
  ),
  play: ({ tl, $, ux }) => {
    tl.fromTo($("live"), { opacity: 0.25 }, { opacity: 1, duration: 0.4, repeat: 11, yoyo: true, ease: "sine.inOut" }, 0.2);
    traffic.forEach(({ out }, i) => {
      tl.from($(`sent${i}`), { x: -3 * ux, opacity: 0, duration: 0.4 }, 0.4 + i * 0.85);
      if (out) tl.from($(`cut${i}`), { scaleX: 0, transformOrigin: "0 50%", duration: 0.35, ease: "power2.inOut" }, ">-0.05").from($(`out${i}`), { opacity: 0, duration: 0.35, ease: "none" }, "<0.15");
      else tl.from($(`kept${i}`), { x: (1.6 - 25.8) * ux, opacity: 0, duration: 0.65, ease: "power2.inOut" }, ">-0.1");
    });
  },
};

/* ---- 3: what stays and what varies in two requests, and the operation they prove ---- */
const seen = [
  { id: "7f21", who: "Maya’s booking", y: 1.8 },
  { id: "9c02", who: "Oren’s booking", y: 5.9 },
];
export const pattern: Scene = {
  draw: () => (
    <>
      {seen.map((s, i) => (
        <div key={s.id} data-a={`row${i}`} className="v-b inset-0">
          <B x={1.6} y={s.y} w={7.4} h={3.5} className="v-panel" />
          <Line x={2.5} y={s.y + 1.75} className="v-bold">PATCH</Line>
          <B x={9.6} y={s.y} w={10.6} h={3.5} className="v-panel" />
          <Line x={10.5} y={s.y + 1.75}>/bookings</Line>
          <B x={20.8} y={s.y} w={7.4} h={3.5} className="v-panel edge kw" />
          <Line x={21.7} y={s.y + 1.75} className="v-bold">/{s.id}</Line>
          <Line x={30} y={s.y + 1.75} className="tx kq">{s.who}</Line>
        </div>
      ))}
      <Svg>
        {[149, 245].map((x) => (
          <path key={x} d={`M${x} 98V106M${x} 133V141`} pathLength={1000} className={cn("ln draw", x > 200 ? "kw" : "k2")} data-a="down" />
        ))}
      </Svg>
      <B x={14.9} y={11.95} a="stays" className="v-mid tx kq">stays</B>
      <B x={24.5} y={11.95} a="varies" className="v-mid tx kw v-bold">varies</B>

      <B x={1.6} y={14.2} w={7.4} h={3.7} a="one0" className="v-panel" />
      <Line x={2.5} y={16.05} a="one0" className="v-bold">PATCH</Line>
      <B x={9.6} y={14.2} w={10.6} h={3.7} a="one1" className="v-panel" />
      <Line x={10.5} y={16.05} a="one1">/bookings</Line>
      <B x={20.8} y={14.2} w={13.6} h={3.7} a="one2" className="bg k1" style={round} />
      <Line x={21.7} y={16.05} a="one2" className="v-bold" style={{ color: "#0e1424" }}>/{"{bookingId}"}</Line>
      <Line x={35.8} y={16.05} a="any" className="tx kq">Any booking</Line>

      <B x={1.6} y={19.6} w={44.8} h={8.7} a="found" className="bg k4" style={{ borderRadius: "calc(var(--u)*.8)" }} />
      <Line x={3} y={22} a="found" className="v-m v-bold">Move a booking</Line>
      <End x={45} y={22} a="found">OpenAPI 3.1</End>
      <Line x={3} y={25.7} a="takes">
        <span className="v-id">bookingId</span> <span className="v-id">day</span>
      </Line>
      <End x={45} y={25.7} a="proof" className="v-flex !gap-[0.35em]">
        <Mark className="!text-white" />
        Requests 2 and 3
      </End>
    </>
  ),
  play: ({ tl, $, u, ux }) => {
    seen.forEach((_, i) => tl.from($(`row${i}`), { x: -3 * ux, opacity: 0, duration: 0.5 }, i ? "+=0.15" : 0.35));
    tl.fromTo($("down"), { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 0.55, stagger: 0.25, ease: "power1.inOut" }, "+=0.25")
      .from($("stays"), { opacity: 0, duration: 0.25, ease: "none" }, "<0.1")
      .from($("varies"), { opacity: 0, duration: 0.25, ease: "none" }, "<0.25");
    [0, 1, 2].forEach((i) => tl.from($(`one${i}`), { y: (seen[1].y - 14.2) * u, opacity: 0, duration: 0.7, ease: "power3.inOut" }, i ? "<0.14" : "+=0.05"));
    tl.from($("any"), { opacity: 0, duration: 0.3, ease: "none" }, ">-0.15")
      .from($("found"), { y: 2 * u, opacity: 0, duration: 0.5 }, "+=0.2")
      .from($("takes"), { y: 1 * u, opacity: 0, duration: 0.4 }, "<0.25")
      .from($("proof"), { opacity: 0, duration: 0.4, ease: "none" }, "<0.25");
  },
};

/* ---- 4: a tag typed into a field comes back in the request, and an ID leads back to a name ---- */
const TAG = "Test4";
const NOTE = `${TAG} Workshop note`;
const people = [
  { name: "Maya Lind", id: 318 },
  { name: "Oren Adu", id: 204 },
  { name: "Ines Roca", id: 377 },
];
const personY = (i: number) => 17.6 + i * 3.7;
export const fields: Scene = {
  draw: () => (
    <>
      <Line x={1.6} y={2.5} className="tx kq">On the screen</Line>
      <Line x={26.4} y={2.5} className="tx kq">In the request</Line>
      <B x={1.6} y={4} w={20.6} h={7.9} className="v-paper" />
      <Line x={2.8} y={5.75} className="v-ink v-bold">Workshop note</Line>
      <B x={2.6} y={7.3} w={18.8} h={3.7} style={{ ...round, boxShadow: "inset 0 0 0 1.25px #14161b88" }} />
      <Line x={3.4} y={9.15} className="v-ink">
        {[...NOTE].map((c, i) => (
          <span key={i} data-a="type" className={cn(i < TAG.length && "v-bold")}>
            {c}
          </span>
        ))}
        <span data-a="caret" className="ml-[0.08em] inline-block h-[1em] w-[1.5px] translate-y-[0.15em]" style={{ background: "#14161b" }} />
      </Line>
      <Svg>
        <path d="M226 91H257" pathLength={1000} className="ln draw bold k1" data-a="out" />
        <path d="M251 85L258 91L251 97" className="ln bold k1" data-a="outtip" />
        <path d="M260 193H229" pathLength={1000} className="ln draw bold kw" data-a="back" />
        <path d="M235 187L228 193L235 199" className="ln bold kw" data-a="backtip" />
      </Svg>
      <B x={26.4} y={4} w={20} h={7.9} a="memo" className="bg k4" style={{ borderRadius: "calc(var(--u)*.8)" }} />
      <Line x={27.8} y={5.75} a="memo" className="v-bold">memo</Line>
      <Line x={27.8} y={9.15} a="memo">
        <span className="v-id">{TAG}</span>{NOTE.slice(TAG.length)}
      </Line>

      <Line x={1.6} y={14.5} className="tx kq">GET /bookings answered</Line>
      <B x={1.6} y={16.1} w={20.6} h={12.2} className="v-panel" />
      <B x={2.2} y={personY(0) - 0.8} w={19.4} h={3.4} a="match" className="bg kw" style={round} />
      {people.map((p, i) => (
        <div key={p.id}>
          <Line x={3} y={personY(i) + 0.9} a={i ? undefined : "person"} className={cn(!i && "v-bold")} style={i ? undefined : { color: "#0e1424" }}>{p.name}</Line>
          <End x={20.8} y={personY(i) + 0.9} a={i ? undefined : "person"} className={cn("tabular", !i && "v-bold")} style={i ? undefined : { color: "#0e1424" }}>{p.id}</End>
        </div>
      ))}
      <B x={26.4} y={16.1} w={20} h={7.2} a="need" className="v-panel edge kw" />
      <Line x={27.8} y={18.1} a="need" className="v-bold">customerId</Line>
      <Line x={27.8} y={21.2} a="need" className="tabular">318</Line>
      <Line x={26.6} y={26.2} a="traced" className="v-flex !gap-[0.35em]">
        <Mark />
        318 is Maya Lind
      </Line>
    </>
  ),
  play: ({ tl, $, u, ux }) => {
    const dark = "#0e1424";
    tl.fromTo($("caret"), { opacity: 1 }, { opacity: 0, duration: 0.01, repeat: 9, yoyo: true, repeatDelay: 0.28 }, 0.2)
      .from($("type"), { display: "none", duration: 0.01, stagger: 0.055 }, 0.6)
      .fromTo($("out"), { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 0.35, ease: "power2.inOut" }, "+=0.2")
      .from($("outtip"), { opacity: 0, duration: 0.15, ease: "none" }, ">-0.05")
      .from($("memo"), { x: -1.6 * ux, opacity: 0, duration: 0.5 }, "<")
      .from($("need"), { y: 1.6 * u, opacity: 0, duration: 0.5 }, "+=0.55")
      .fromTo($("back"), { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 0.35, ease: "power2.inOut" }, "+=0.2")
      .from($("backtip"), { opacity: 0, duration: 0.15, ease: "none" }, ">-0.05")
      .from($("match"), { scaleX: 0, transformOrigin: "100% 50%", duration: 0.45, ease: "power2.inOut" }, "<")
      .fromTo($("person"), { color: "#f0f2f6" }, { color: dark, duration: 0.25, ease: "none" }, "<0.15")
      .from($("traced"), { y: 1 * u, opacity: 0, duration: 0.4 }, "+=0.15");
  },
};

/* ---- 5: every action sits an exam, and one made-up value is enough to fail it ---- */
const exam = [
  { ask: "Move Maya to Sunday", invented: 0 },
  { ask: "Cancel the city bike", invented: 0 },
  { ask: "Book a cargo bike", invented: 1 },
];
const columns = [
  { name: "Understood", x: 26 },
  { name: "Action", x: 34.6 },
  { name: "Invented", x: 42.4 },
];
const askY = (i: number) => 7.4 + i * 4;
export const trial: Scene = {
  draw: () => (
    <>
      <Line x={1.6} y={2.9} className="tx kq">The exam</Line>
      {columns.map((c) => (
        <B key={c.name} x={c.x} y={2.9} className="v-mid tx kq">{c.name}</B>
      ))}
      {exam.map(({ ask, invented }, i) => (
        <div key={ask}>
          <B x={1.6} y={askY(i) - 2} w={44.8} h={0.08} className="bg kl" />
          <Line x={1.6} y={askY(i)} a={`ask${i}`} className="v-bold">{ask}</Line>
          {[0, 1].map((n) => (
            <B key={n} x={columns[n].x} y={askY(i)} className="v-mid">
              <span data-a={`mark${i}`} className="v-flex v-m">
                <Mark />
              </span>
            </B>
          ))}
          {invented > 0 && <Dot x={columns[2].x} y={askY(i)} d={3.3} a={`mark${i}`} className="edge ka" />}
          <B x={columns[2].x} y={askY(i)} className="v-mid">
            <span data-a={`mark${i}`} className={cn("v-m v-bold tabular block", invented > 0 && "tx ka")}>
              {invented}
            </span>
          </B>
        </div>
      ))}
      <B x={1.6} y={18.4} w={44.8} h={9.9} a="off" className="v-panel edge ka" />
      <Line x={3.1} y={20.9} a="off" className="v-bold">book_bike</Line>
      <Line x={17.6} y={20.9} a="off" className="tx kq">Versions</Line>
      {[1, 2, 3].map((v) => (
        <B key={v} x={19.4 + v * 6.6} y={19.4} w={5.8} h={3} a={`try${v}`} className="v-chip bg kl !gap-[0.3em]">
          {v}
          <Mark ok={false} />
        </B>
      ))}
      <Line x={3.1} y={25.5} a="why">
        <b className="v-bold">Out of use.</b> It made up the price.
      </Line>
    </>
  ),
  play: ({ tl, $, u, ux }) => {
    exam.forEach((_, i) => {
      tl.from($(`ask${i}`), { x: -2.5 * ux, opacity: 0, duration: 0.4 }, i ? "+=0.12" : 0.35).from($(`mark${i}`), { scale: 0, opacity: 0, duration: 0.32, stagger: 0.16, ease: "back.out(2.2)" }, "<0.25");
    });
    tl.from($("off"), { y: 2 * u, opacity: 0, duration: 0.5 }, "+=0.2");
    [1, 2, 3].forEach((v) => tl.from($(`try${v}`), { scale: 0.6, opacity: 0, duration: 0.3, ease: "back.out(2)" }, v > 1 ? "+=0.16" : ">-0.1"));
    tl.from($("why"), { opacity: 0, x: -1.2 * ux, duration: 0.45 }, "+=0.15");
  },
};

/* ---- 6: a person approves one request, and that one is sent through the user's own browser ---- */
const list = [
  { who: "Maya", day: "Sat", y: 12.8 },
  { who: "Oren", day: "Fri", y: 16.2 },
  { who: "Ines", day: "Sat", y: 19.6 },
];
export const act: Scene = {
  draw: () => (
    <>
      <B x={1.6} y={1.6} h={3.9} a="said" className="v-bubble bg k1 v-bold v-nowrap">Move Maya’s booking to Saturday</B>

      <B x={1.6} y={7.2} w={24.8} h={15.4} a="card" className="v-panel edge kw" />
      <Line x={3.1} y={9.3} a="card" className="v-bold">Move a booking</Line>
      <Line x={3.1} y={11.9} a="card">Maya Lind, gravel bike</Line>
      <Line x={3.1} y={14.3} a="card">Thursday to Saturday</Line>
      <Line x={3.1} y={16.7} a="card" className="tx kq tabular">Fingerprint 8991b177</Line>
      <B x={3.1} y={18.7} w={9.4} h={3} a="card yes" className="v-chip bg kw">Confirm</B>
      <B x={13.4} y={18.7} w={6.4} h={3} a="card" className="v-chip edge kq">Edit</B>

      <B x={29} y={7.2} w={17.4} h={15.4} className="v-paper" />
      <Line x={30.2} y={9.1} className="v-ink v-bold">User’s browser</Line>
      <B x={29} y={11} w={17.4} h={0.08} style={{ background: "#14161b" }} />
      <B x={29} y={11.1} w={17.4} h={3.5} a="flash" style={{ background: "rgb(156 192 255 / .6)" }} />
      {list.map((r, i) => (
        <div key={r.who}>
          {i > 0 && <B x={30.2} y={r.y - 1.75} w={15} h={0.06} style={{ background: "#dbdfe6" }} />}
          <Line x={30.2} y={r.y} className="v-ink v-bold">{r.who}</Line>
          {!i && <Line x={40} y={r.y} a="before" className="v-ink-quiet" style={{ opacity: 0 }}>Thu</Line>}
          <Line x={40} y={r.y} a={i ? undefined : "after"} className={i ? "v-ink-quiet" : "v-ink v-bold"}>{r.day}</Line>
        </div>
      ))}

      <B x={1.6} y={24.4} w={44.8} h={3.9} a="sent" className="bg k4" style={round} />
      <Line x={3.1} y={26.35} a="sent" className="v-bold">PATCH /bookings/7f21</Line>
      <End x={45} y={26.35} a="same" className="v-flex !gap-[0.35em]">
        <Mark className="!text-white" />
        Same fingerprint
      </End>
      <Cursor x={11.3} y={20.5} />
    </>
  ),
  play: ({ tl, $, u, ux }) => {
    tl.set($("before"), { opacity: 1 }, 0)
      .set([...$("after"), ...$("flash")], { opacity: 0 }, 0)
      .set($("cursor"), { x: 14 * ux, y: 7 * u, opacity: 0 }, 0)
      .from($("said"), { x: 3 * ux, opacity: 0, duration: 0.5 }, 0.35)
      .from($("card"), { y: 2 * u, opacity: 0, duration: 0.55 }, "+=0.35")
      .to($("cursor"), { opacity: 1, duration: 0.15, ease: "none" }, "+=0.35")
      .to($("cursor"), { x: 0, y: 0, duration: 0.75, ease: "power2.inOut" }, "<")
      .to($("yes"), { scale: 0.88, duration: 0.09, repeat: 1, yoyo: true, ease: "none" })
      .from($("sent"), { y: -5 * u, opacity: 0, duration: 0.55 }, "+=0.05")
      .from($("same"), { opacity: 0, duration: 0.3, ease: "none" }, "+=0.1")
      .addLabel("moved", "+=0.2")
      .to($("before"), { opacity: 0, duration: 0.2, ease: "none" }, "moved")
      .fromTo($("after"), { opacity: 0, marginTop: 1.2 * u }, { opacity: 1, marginTop: 0, duration: 0.45, immediateRender: false }, "moved+=0.1")
      .set($("flash"), { opacity: 1 }, "moved")
      .fromTo($("flash"), { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 0.5, immediateRender: false }, "moved");
  },
};
