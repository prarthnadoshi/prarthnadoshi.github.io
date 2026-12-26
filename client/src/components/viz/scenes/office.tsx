import { Building2, CalendarDays, Clock, ListChecks, MapPin, MessageSquareText, ReceiptText, ScanFace, SquareKanban, ThumbsUp, Timer, User, WalletCards, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { B, Cursor, Dot, Mark, Svg, type Scene } from "../kit";

/* ---- OM365: one person's day on the phone, and what each step of it sets off in the office ---- */
const day = [
  { at: "9:02", did: "Clocked in", Icon: ScanFace, k: "k1" },
  { at: "11:30", did: "Task done", Icon: ListChecks, k: "k2" },
  { at: "15:10", did: "Day off", Icon: CalendarDays, k: "kw" },
  { at: "Payday", did: "Payslip", Icon: ReceiptText, k: "k1" },
];
const step = (i: number) => 17 + i * 2.8;
/** What the camera finds in the face. */
const points = [[73, 74], [87, 74], [80, 80], [74.5, 86], [85.5, 86], [80, 95], [66, 84], [94, 84]];

const TILE = { w: 14.15, h: 7.1 };
/** A module of the office, two to a row. */
const spot = (column: number, row: number) => ({ x: 16.7 + column * 14.65, y: 5.2 + row * 7.6 });
const at = {
  projects: spot(0, 0),
  attendance: spot(1, 0),
  messages: spot(0, 1),
  timesheets: spot(1, 1),
  leave: spot(0, 2),
  payroll: spot(1, 2),
};
type Module = keyof typeof at;
const modules: { id: Module; name: string; Icon: LucideIcon; figure?: [was: string, now: string] }[] = [
  { id: "projects", name: "Projects", Icon: SquareKanban, figure: ["50%", "75%"] },
  { id: "attendance", name: "Attendance", Icon: ScanFace, figure: ["5 in", "6 in"] },
  { id: "messages", name: "Messages", Icon: MessageSquareText },
  { id: "timesheets", name: "Timesheets", Icon: Timer, figure: ["32 h", "40 h"] },
  { id: "leave", name: "Leave", Icon: CalendarDays },
  { id: "payroll", name: "Payroll", Icon: WalletCards },
];
/** The way of a signal, from its first point to its last. */
const signals: Record<string, [from: [number, number], to: [number, number]]> = {
  in: [[3.6, step(0) + 1.2], [at.attendance.x + 1.6, at.attendance.y + 1.6]],
  task: [[3.6, step(1) + 1.2], [at.projects.x + 1.6, at.projects.y + 1.6]],
  ask: [[3.6, step(2) + 1.2], [at.leave.x + 1.6, at.leave.y + 1.6]],
  yes: [[at.leave.x + 9.8, at.leave.y + 4.7], [3.6, step(2) + 1.2]],
  hours: [[at.timesheets.x + 11.9, at.timesheets.y + 5], [at.payroll.x + 3, at.payroll.y + 3.8]],
  days: [[at.leave.x + 10, at.leave.y + 4.8], [at.payroll.x + 1.2, at.payroll.y + 3.8]],
  slip: [[at.payroll.x + 1.6, at.payroll.y + 5.4], [3.6, step(3) + 1.2]],
};
const people = [0, 1, 2, 3, 4, 5];
const hours = [2.55, 2.9, 2.45, 2.8, 2.7];
const CHIP = { x: at.leave.x + 4.65, y: at.leave.y + 3.35, w: 8.6, h: 2.75 };

/** A card on the board. The one with a name is the one that moves. */
const Task = ({ lane, slot, a }: { lane: number; slot: number; a?: string }) => (
  <B x={at.projects.x + 1.25 + lane * 4.2} y={at.projects.y + 3.35 + slot * 1.5} w={3.25} h={1.2} a={a} className={cn("bg", a ? "k1" : "kl")} style={{ borderRadius: "calc(var(--u)*.3)" }}>
    <B x={5} y={11.5} w={a ? 30 : [26, 32, 22][lane]} h={7} className="rounded-full bg-current opacity-40" />
  </B>
);

export const office: Scene = {
  draw: () => (
    <>
      <B x={1.6} y={1.6} w={12.8} h={26.8} className="v-panel edge kl" style={{ borderRadius: "calc(var(--u)*1.7)" }} />
      <B x={6.8} y={2.5} w={2.4} h={0.45} className="bg kl rounded-full" />
      <Svg>
        <g className="v-true">
          <circle cx={80} cy={78} r={17} className="ln k1" />
          <path d="M53 121C55 104 66 100 80 100S105 104 107 121" className="ln k1" />
          {points.map(([x, y]) => (
            <circle key={`${x} ${y}`} cx={x} cy={y} r={1.7} className="fi kw" data-a="point" />
          ))}
          <path d="M44 50V42H52M108 42H116V50M44 122V130H52M108 130H116V122" className="ln kw" data-a="frame" />
          <path d="M47 86H113" className="ln kw bold" data-a="scan" style={{ opacity: 0 }} />
        </g>
      </Svg>
      {[ScanFace, MapPin, Clock].map((Icon, i) => (
        <Dot key={i} x={4.7 + i * 3.3} y={15} d={2.3} a="check" className="bg k1 grid place-items-center">
          <Icon className="h-[62%] w-[62%]" strokeWidth={2.25} />
        </Dot>
      ))}
      {day.map(({ at: when, did, Icon, k }, i) => (
        <B key={did} x={2.5} y={step(i)} w={11} h={2.4} a={`step${i}`} className="v-flex v-nowrap">
          <span className={cn("v-tag bg", k)} data-a={`tag${i}`}>
            <Icon className="h-[66%] w-[66%]" strokeWidth={2.25} />
          </span>
          <span className="v-bold">{did}</span>
          <span className="v-wide tx kq ml-auto">{when}</span>
        </B>
      ))}

      <B x={15.8} y={1.6} w={30.6} h={26.8} className="edge kl" style={{ borderRadius: "calc(var(--u)*1.1)" }} />
      {[0, 1, 2, 3, 4].map((i) => (
        <B key={i} x={16.7 + i * 2.3} y={2.35} w={1.95} h={2.1} className="v-chip kl bg !rounded-[calc(var(--u)*.45)]">
          <B x={0} y={0} w={48} h={30} a={i ? "org" : undefined} className={cn("v-chip bg !rounded-[calc(var(--u)*.45)]", i ? "k4" : "k1")}>
            <Building2 className="h-[68%] w-[68%]" strokeWidth={2.25} />
          </B>
        </B>
      ))}
      <B x={28.7} y={2.35} h={2.1} a="orgs" className="v-flex v-wide v-nowrap tx kq">Five organizations</B>
      <B x={45.5} y={2.35} h={2.1} className="v-flex v-nowrap !gap-[0.35em]" style={{ transform: "translateX(-100%)" }}>
        <Clock className="v-mark tx kq" />
        <span className="v-stack v-bold justify-items-end">
          {day.map((d, i) => (
            <span key={d.at} data-a={`time time${i}`} style={i < 3 ? { opacity: 0 } : undefined}>{d.at}</span>
          ))}
        </span>
      </B>

      {modules.map(({ id, name, Icon, figure }) => {
        const { x, y } = at[id];
        return (
          <div key={id}>
            <B x={x} y={y} {...TILE} className="v-panel" />
            <B x={x} y={y} {...TILE} a={`light-${id}`} className="edge k1" style={{ opacity: 0, borderRadius: "calc(var(--u)*.8)" }} />
            <B x={x + 0.9} y={y + 0.75} className="v-flex v-nowrap !gap-[0.4em]">
              <Icon className="v-mark tx k1" />
              <span className="v-bold">{name}</span>
            </B>
            {figure && (
              <B x={x + TILE.w - 0.9} y={y + 0.75} className="v-wide" style={{ transform: "translateX(-100%)" }}>
                <span className="v-stack justify-items-end tx kq v-nowrap">
                  <span data-a={`was-${id}`} style={{ opacity: 0 }}>{figure[0]}</span>
                  <span data-a={`now-${id}`}>{figure[1]}</span>
                </span>
              </B>
            )}
          </div>
        );
      })}

      {[0, 1, 2].map((lane) => (
        <div key={lane}>
          <B x={at.projects.x + 0.9 + lane * 4.2} y={at.projects.y + 3} w={3.95} h={3.35} style={{ background: "rgb(var(--c-screen) / .6)", borderRadius: "calc(var(--u)*.45)" }} />
          <Task lane={lane} slot={0} />
        </div>
      ))}
      <Task lane={0} slot={1} />
      <Task lane={2} slot={1} a="card" />

      {people.map((i) => (
        <Dot key={i} x={at.attendance.x + 1.85 + i * 2.09} y={at.attendance.y + 4.75} d={1.85} a={i === 5 ? "new" : undefined} className={cn("bg grid place-items-center", i === 5 ? "k1" : "k4")}>
          <User className="h-[66%] w-[66%]" strokeWidth={2.5} />
        </Dot>
      ))}

      <B x={at.messages.x + 0.9} y={at.messages.y + 3.15} h={3.05} a="bubble" className="v-bubble bg k4 v-nowrap" style={{ borderBottomLeftRadius: "calc(var(--u)*.3)" }}>It’s ready</B>
      <Dot x={at.messages.x + 12.3} y={at.messages.y + 4.7} d={2} a="thumb" className="bg k1 grid place-items-center">
        <ThumbsUp className="h-[62%] w-[62%]" strokeWidth={2.25} />
      </Dot>

      {hours.map((h, i) => (
        <B key={i} x={at.timesheets.x + 1.1 + i * 2.5} y={at.timesheets.y + 6.2 - h} w={1.95} h={h} a={i === 4 ? "today" : undefined} className={cn("bg", i === 4 ? "k1" : "k4")} style={{ borderRadius: "calc(var(--u)*.3) calc(var(--u)*.3) 0 0" }} />
      ))}

      <B x={at.leave.x + 0.9} y={CHIP.y} h={2.75} a="request" className="v-flex v-nowrap">Fri</B>
      <B {...CHIP} a="request">
        <B x={0} y={0} w={48} h={30} a="chip was-leave" className="v-chip bg kw" style={{ opacity: 0 }}>Approve</B>
        <B x={0} y={0} w={48} h={30} a="chip now-leave" className="v-chip bg k1">Approved</B>
      </B>

      <B x={at.payroll.x + 0.9} y={at.payroll.y + 3.3} w={12.35} h={0.95} className="bg kl rounded-full" />
      <B x={at.payroll.x + 0.9} y={at.payroll.y + 3.3} w={10.9} h={0.95} a="paid" className="bg k2" style={{ borderRadius: "calc(var(--u)*.5) 0 0 calc(var(--u)*.5)" }} />
      <B x={at.payroll.x + 11.8} y={at.payroll.y + 3.3} w={1.45} h={0.95} a="paidoff" className="bg kw" style={{ borderRadius: "0 calc(var(--u)*.5) calc(var(--u)*.5) 0" }} />
      <B x={at.payroll.x + 0.9} y={at.payroll.y + 4.7} a="sent" className="v-flex v-nowrap !gap-[0.35em]">
        <Mark />
        Payslips sent
      </B>

      {Object.entries(signals).map(([name, [, [x, y]]]) => (
        <Dot key={name} x={x} y={y} d={1.15} a={`go-${name}`} className={cn("bg z-[2]", name === "ask" || name === "days" ? "kw" : "k1")} style={{ opacity: 0, boxShadow: "0 0 calc(var(--u)*1.3) calc(var(--u)*.2) rgb(var(--k)/.75)" }} />
      ))}
      <Cursor x={CHIP.x + 6.6} y={CHIP.y + 1.6} gone />
    </>
  ),
  play: ({ tl, $, u, ux }) => {
    /** A step of the day: the time on the wall, then the line on the phone. */
    const begin = (i: number, when = "+=0.15") => {
      tl.addLabel(`day${i}`, when);
      if (i) tl.to($(`time${i - 1}`), { opacity: 0, y: -0.9 * u, duration: 0.22, ease: "none" }, `day${i}`).fromTo($(`time${i}`), { opacity: 0, y: 0.9 * u }, { opacity: 1, y: 0, duration: 0.3, immediateRender: false }, `day${i}+=0.12`);
    };
    const line = (i: number, when: string) => tl.from($(`step${i}`), { opacity: 0, x: -1.4 * u, duration: 0.4 }, when);
    const send = (name: string, when = ">-0.1") => {
      const [[x0, y0], [x, y]] = signals[name];
      tl.fromTo($(`go-${name}`), { x: (x0 - x) * ux, y: (y0 - y) * u, scale: 0.5, opacity: 1 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.5, ease: "power2.inOut", immediateRender: false }, when).to($(`go-${name}`), { scale: 2.6, opacity: 0, duration: 0.28, ease: "none" }, ">");
    };
    const light = (id: Module) => tl.fromTo($(`light-${id}`), { opacity: 1 }, { opacity: 0, duration: 1.1, ease: "power1.in", immediateRender: false }, "<");
    const turn = (id: string, when = "<0.1") => tl.to($(`was-${id}`), { opacity: 0, duration: 0.15, ease: "none" }, when).fromTo($(`now-${id}`), { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none", immediateRender: false }, "<0.1");

    tl.set([...$("time"), ...$("cursor"), ...["projects", "attendance", "timesheets", "leave"].flatMap((id) => $(`now-${id}`))], { opacity: 0 }, 0).set([...$("time0"), ...["projects", "attendance", "timesheets", "leave"].flatMap((id) => $(`was-${id}`))], { opacity: 1 }, 0);

    // Clocks in: the face, the place and the time are checked.
    begin(0, "0.35");
    tl.from($("frame"), { scale: 1.3, opacity: 0, transformOrigin: "50% 50%", duration: 0.4 }, "day0")
      .fromTo($("scan"), { y: -38, opacity: 1 }, { y: 38, opacity: 1, duration: 0.7, ease: "power1.inOut", immediateRender: false }, "<0.2")
      .to($("scan"), { opacity: 0, duration: 0.15, ease: "none" })
      .from($("point"), { opacity: 0, scale: 0, transformOrigin: "50% 50%", duration: 0.2, stagger: 0.05 }, "<-0.45")
      .from($("check"), { scale: 0, duration: 0.35, stagger: 0.12, ease: "back.out(2.4)" }, "<0.2");
    line(0, "<0.25");
    send("in");
    tl.from($("new"), { scale: 0, duration: 0.45, ease: "back.out(2.6)" }, "<");
    light("attendance");
    turn("attendance");
    tl.addLabel("working");

    // Finishes a task: the board moves, and the team reads it.
    begin(1);
    line(1, "day1+=0.1");
    send("task");
    tl.fromTo($("card"), { x: -4.2 * ux }, { x: 0, duration: 0.65, ease: "power3.inOut" }, "<");
    light("projects");
    turn("projects", "<0.3");
    tl.from($("bubble"), { scale: 0.5, opacity: 0, transformOrigin: "0% 100%", duration: 0.4, ease: "back.out(1.8)" }, ">-0.15").from($("thumb"), { scale: 0, rotation: -40, duration: 0.45, ease: "back.out(3)" }, ">0.15");

    // Asks for a day off: a manager approves it.
    begin(2);
    line(2, "day2+=0.1");
    send("ask");
    tl.from($("request"), { opacity: 0, y: 0.9 * u, duration: 0.35 }, "<");
    light("leave");
    tl.fromTo($("cursor"), { x: 7 * ux, y: 6 * u, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.55, ease: "power2.inOut", immediateRender: false }, "<0.15").to($("chip"), { scale: 0.88, duration: 0.09, repeat: 1, yoyo: true, ease: "none" });
    turn("leave", "<0.09");
    tl.addLabel("home").to($("cursor"), { opacity: 0, duration: 0.3, ease: "none" }, "home+=0.15");
    send("yes", "home+=0.1");
    tl.to($("tag2"), { scale: 1.22, duration: 0.14, repeat: 1, yoyo: true, ease: "power1.inOut" }, "<");
    // The hours of the day add up while all of that happens.
    tl.from($("today"), { scaleY: 0, transformOrigin: "50% 100%", duration: tl.labels.home - tl.labels.working, ease: "none" }, "working");
    turn("timesheets", "home-=0.3");

    // Payday: hours and leave meet in payroll, and the payslip comes back to the phone.
    begin(3, "home+=0.75");
    send("hours", "day3+=0.1");
    send("days", "day3+=0.2");
    tl.from($("paid"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.55, ease: "power2.inOut" }, "day3+=0.5").from($("paidoff"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.2, ease: "none" }, ">-0.05");
    light("payroll");
    tl.from($("sent"), { opacity: 0, duration: 0.3, ease: "none" }, "<0.1");
    send("slip");
    line(3, "<");
    // The same for every organization on it.
    tl.from($("org"), { scale: 0, duration: 0.4, stagger: 0.1, ease: "back.out(2)" }, ">0.1").from($("orgs"), { opacity: 0, x: -1 * u, duration: 0.45 }, "<0.25");
  },
};
