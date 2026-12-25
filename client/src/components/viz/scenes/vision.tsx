import { Building2, Clock, MapPin, ScanFace, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { B, dice, Mark, path, Svg, type P, type Scene } from "../kit";

/* ---- Hand hygiene: each frame gets a score per step, a threshold turns scores into steps, a person's labels check them ---- */
const steps = [
  { name: "Palms", from: 0.02, to: 0.2, k: "k1" },
  { name: "Backs", from: 0.23, to: 0.42, k: "k2" },
  { name: "Fingers", from: 0.45, to: 0.67, k: "k3" },
  { name: "Thumbs", from: 0.71, to: 0.95, k: "k1" },
] as const;
const X0 = 12.6;
const XW = 33.6;
const onTime = (t: number) => X0 + t * XW;
const row = (i: number) => 4 + i * 3.9;
const scores = (() => {
  const roll = dice(29);
  return steps.map((s) =>
    Array.from({ length: 68 }, (_, i): P => {
      const t = i / 67;
      const rise = 1 / (1 + Math.exp(-(t - s.from) * 85));
      const fall = 1 / (1 + Math.exp((t - s.to) * 85));
      const p = Math.min(0.97, Math.max(0.03, rise * fall * (0.86 + 0.12 * roll()) + 0.09 * roll()));
      return [onTime(t) * 10, p];
    }),
  );
})();
export const handHygiene: Scene = {
  draw: () => (
    <>
      <B x={X0} y={0.9} className="tx kq v-nowrap">How sure the model is, frame by frame</B>
      {steps.map((s, i) => (
        <div key={s.name}>
          <B x={1.6} y={row(i) + 0.5} w={10.6} a={`name${i}`} className="leading-[1.15]">{s.name}</B>
        </div>
      ))}
      <Svg>
        {steps.map((s, i) => {
          const y = (p: number) => (row(i) + 3 - p * 2.7) * 10;
          const top = path(scores[i].map(([x, p]) => [x, y(p)]));
          return (
            <g key={s.name}>
              <path d={`M${X0 * 10} ${(row(i) + 3) * 10}H${(X0 + XW) * 10}`} className="ln thin kl" />
              <path d={`${top}L${(X0 + XW) * 10} ${(row(i) + 3) * 10}L${X0 * 10} ${(row(i) + 3) * 10}Z`} className={cn("fi", s.k)} opacity={0.22} />
              <path d={top} className={cn("ln", s.k)} />
              <path d={`M${X0 * 10} ${y(0.5)}H${(X0 + XW) * 10}`} className="ln thin dash kw" data-a="cut" />
            </g>
          );
        })}
        <path d={`M${onTime(1) * 10} 30V266`} className="ln ki" data-a="head" />
      </Svg>
      <B x={1.6} y={20.1} className="v-bold v-nowrap">Model</B>
      <B x={1.6} y={23.9} className="tx kq v-nowrap">Labels</B>
      {steps.map((s, i) => (
        <div key={s.name}>
          <B x={onTime(s.from + 0.006)} y={19.6} w={(s.to - s.from + 0.004) * XW} h={2.6} a={`seg${i}`} className={cn("bg", s.k)} style={{ borderRadius: "calc(var(--u)*.35)" }} />
          <B x={onTime(s.from)} y={23.4} w={(s.to - s.from) * XW} h={2.6} a="label" className="edge kq" style={{ borderRadius: "calc(var(--u)*.35)" }} />
        </div>
      ))}
      <B x={X0} y={27.3} className="v-flex tx kq v-nowrap !gap-[0.4em]">
        <span className="h-0 w-[1.6em] border-t-[1.5px] border-dashed" style={{ borderColor: "rgb(var(--t-warm))" }} />
        One threshold for all
      </B>
      <B x={46.4} y={27.1} a="match" className="v-flex v-bold v-nowrap" style={{ transform: "translateX(-100%)" }}>
        <Mark />
        They match
      </B>
    </>
  ),
  play: ({ tl, $, u }) => {
    const LENGTH = 5;
    tl.fromTo($("head"), { x: -XW * 10 }, { x: 0, duration: LENGTH, ease: "none" }, 0.7).from($("cut"), { opacity: 0, duration: 0.4, ease: "none" }, 0.3);
    steps.forEach((s, i) => {
      const [start, end] = [0.7 + s.from * LENGTH, 0.7 + s.to * LENGTH];
      tl.from($(`seg${i}`), { scaleX: 0, transformOrigin: "0 50%", duration: end - start, ease: "none" }, start + 0.05)
        .to($(`name${i}`), { color: "rgb(156 192 255)", duration: 0.15, ease: "none" }, start)
        .to($(`name${i}`), { color: "rgb(240 242 246)", duration: 0.25, ease: "none" }, end);
    });
    tl.from($("label"), { opacity: 0, y: 1.2 * u, duration: 0.4, stagger: 0.09 }, 0.7 + LENGTH + 0.15).from($("match"), { opacity: 0, duration: 0.4, ease: "none" }, ">0.1");
  },
};

/* ---- Vehicle tracking: a plate read by vote, then a route that has to be possible in the time it took ---- */
const reads = [
  { text: "TN 01 A8 123", off: true },
  { text: "TN 01 AB 123" },
  { text: "TN 01 AB 123" },
  { text: "TN 01 AB 1Z34", off: true },
  { text: "TN 01 AB 123" },
];
const cameras = [
  { name: "A", x: 21.4, y: 24.4, at: "9:02" },
  { name: "B", x: 28.4, y: 13.6, at: "9:07" },
  { name: "C", x: 38.8, y: 17.8, at: "9:15" },
  { name: "D", x: 43.6, y: 6.4, at: "9:08" },
];
export const vehicle: Scene = {
  draw: () => (
    <>
      <B x={1.6} y={1.6} className="tx kq v-nowrap">Five frames</B>
      {reads.map((r, i) => (
        <B key={i} x={1.6} y={4.2 + i * 2.7} w={14.6} h={2.3} a="read" className={cn("v-panel v-flex justify-between px-[0.6em] v-nowrap", r.off && "tx kq")}>
          <span className={r.off ? "line-through decoration-1" : undefined}>{r.text}</span>
          {!r.off && <Mark />}
        </B>
      ))}
      <B x={1.6} y={18.9} w={14.6} h={4.2} a="plate" className="v-chip v-ink v-m" style={{ background: "#fff", boxShadow: "inset 0 0 0 1.5px #14161b" }}>TN 01 AB 123</B>
      <B x={1.6} y={24} w={15} a="plate" className="tx kq leading-[1.2]">Three of five frames agree</B>

      <B x={18.4} y={1.6} w={28} h={26.8} className="v-panel" />
      <Svg>
        <g className="ln thin kl">
          <path d="M184 244H464M184 136H330L388 178H464M214 16V284M284 16V284M388 16V284M330 16L330 136M436 16V178" />
        </g>
        <path d={path([[214, 244], [284, 244], [284, 136], [330, 136], [388, 178]])} pathLength={1000} className="ln draw bold k1" data-a="route" />
        <path d={path([[388, 178], [436, 64]])} className="ln dash ka" data-a="jump" />
      </Svg>
      {cameras.map((c, i) => (
        <div key={c.name}>
          <B x={c.x - 1.15} y={c.y - 1.15} w={2.3} h={2.3} a={`cam${i}`} className={cn("v-chip bg !rounded-full", i < 3 ? "k1" : "ka")}>{c.name}</B>
          <B x={c.x + 1.5} y={i === 3 ? c.y - 3.1 : c.y - 2.9} a={`cam${i}`} className="v-nowrap" style={i === 3 ? { transform: "translateX(-110%)" } : undefined}>{c.at}</B>
        </div>
      ))}
      <B x={27.6} y={4.8} w={12.6} a="no" className="v-flex !items-start tx ka v-bold leading-[1.2]">Too far for one minute</B>
    </>
  ),
  play: ({ tl, $, u }) => {
    tl.from($("read"), { opacity: 0, x: -1.4 * u, duration: 0.3, stagger: 0.24 }, 0.4)
      .from($("plate"), { opacity: 0, scale: 0.92, transformOrigin: "0 50%", duration: 0.45, stagger: 0.12 }, "+=0.2")
      .from($("cam0"), { opacity: 0, scale: 0.4, duration: 0.35, ease: "back.out(2)" }, "+=0.2")
      .addLabel("go")
      .fromTo($("route"), { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 2, ease: "power1.inOut" }, "go")
      .from($("cam1"), { opacity: 0, scale: 0.4, duration: 0.3, ease: "back.out(2)" }, "go+=1.15")
      .from($("cam2"), { opacity: 0, scale: 0.4, duration: 0.3, ease: "back.out(2)" }, "go+=1.9")
      .from($("cam3"), { opacity: 0, scale: 0.4, duration: 0.3, ease: "back.out(2)" }, "+=0.35")
      .from($("jump"), { opacity: 0, duration: 0.25, ease: "none" }, "<0.1")
      .from($("no"), { opacity: 0, duration: 0.3, ease: "none" }, "<0.2");
  },
};

/* ---- OM365: three checks on every punch, while five organizations move to the new platform together ---- */
const checks = [
  { name: "Face", say: "Matches the stored one", Icon: ScanFace },
  { name: "Place", say: "Inside the fence", Icon: MapPin },
  { name: "Time", say: "Within the shift", Icon: Clock },
];
const GAP = 16.2;
export const hr: Scene = {
  draw: () => (
    <>
      <B x={1.6} y={1.8} w={12.6} h={21.4} className="v-panel" />
      <B x={2.8} y={3.2} className="v-flex v-nowrap">
        <Smartphone className="v-mark tx k1" />
        <span className="v-bold">Same app</span>
      </B>
      <Svg>
        <circle cx={79} cy={106} r={26} className="ln k1" />
        <path d="M37 172C40 145 58 140 79 140S118 145 121 172" className="ln k1" />
        <path d="M38 66V56H50M108 56H120V66M38 180V190H50M108 190H120V180" className="ln kw" data-a="frame" />
      </Svg>
      <B x={2.8} y={19.9} w={10.2} h={2.4} a="punch" className="v-chip bg k1">Punched in</B>

      {checks.map(({ name, say, Icon }, i) => (
        <div key={name} className="v-b" data-a="check" style={{ left: 0, top: 0, width: "100%", height: "100%" }}>
          <B x={16.6} y={1.8 + i * 4.4} w={29.8} h={3.6} className="v-panel" />
          <B x={17.8} y={2.75 + i * 4.4} className="v-flex v-nowrap">
            <Icon className="v-mark tx k1" />
            <span className="v-bold">{name}</span>
          </B>
          <B x={25.2} y={2.75 + i * 4.4} className="tx kq v-nowrap">{say}</B>
          <B x={43.6} y={2.75 + i * 4.4} a="pass">
            <Mark />
          </B>
        </div>
      ))}

      <B x={16.6} y={15.5} w={13.6} h={9} className="edge kl" style={{ borderRadius: "calc(var(--u)*.8)" }} />
      <B x={16.6 + GAP} y={15.5} w={13.6} h={9} className="edge k1" style={{ borderRadius: "calc(var(--u)*.8)" }} />
      <B x={17.7} y={16.3} className="tx kq v-nowrap">Old platform</B>
      <B x={17.7 + GAP} y={16.3} className="v-nowrap v-bold">New platform</B>
      {Array.from({ length: 5 }, (_, i) => (
        <B key={i} x={17.7 + GAP + i * 2.32} y={19.7} w={2.05} h={3.4} a="org" className="v-chip bg k2 !rounded-[calc(var(--u)*.3)]">
          <Building2 className="v-mark" strokeWidth={2.25} />
        </B>
      ))}
      <B x={1.6} y={25.5} w={44.8} className="tx kq v-nowrap">Five organizations moved in one cutover</B>
    </>
  ),
  play: ({ tl, $, u }) => {
    tl.from($("frame"), { scale: 1.25, opacity: 0, transformOrigin: "50% 50%", duration: 0.5 }, 0.4)
      .from($("check"), { opacity: 0.25, duration: 0.3, stagger: 0.55, ease: "none" }, "+=0.1")
      .from($("pass"), { scale: 0, opacity: 0, duration: 0.3, stagger: 0.55, ease: "back.out(2.4)" }, "<0.3")
      .from($("punch"), { opacity: 0, y: 0.8 * u, duration: 0.4 }, "+=0.15")
      .from($("org"), { x: -GAP * u, duration: 0.95, stagger: { each: 0.09, from: "end" }, ease: "power3.inOut" }, "+=0.45");
  },
};

/* ---- Travel CRM: one trip, one state at a time, and a request sent twice that counts once ---- */
const states = [
  { name: "Inquiry", x: 6.4 },
  { name: "Quoted", x: 15.2 },
  { name: "Approved", x: 24 },
  { name: "Booked", x: 32.8 },
  { name: "Billed", x: 41.6 },
];
const roles = ["Sales", "Manager", "Bookings", "Finance"];
const events = [
  { text: "Quote sent", n: 1 },
  { text: "Discount approved", n: 2 },
  { text: "Every leg booked", n: 3 },
  { text: "Every leg booked", n: 0 },
  { text: "Bill issued", n: 4 },
];
export const travel: Scene = {
  draw: () => (
    <>
      <Svg>
        <path d="M64 62H416" className="ln kl bold" />
        <path d="M64 62H416" pathLength={1000} className="ln draw k1 bold" data-a="line" />
      </Svg>
      {states.map((s, i) => (
        <div key={s.name}>
          <B x={s.x - 1.1} y={5.1} w={2.2} h={2.2} className="bg kp rounded-full" style={{ boxShadow: "inset 0 0 0 2px rgb(var(--c-screen-line))" }} />
          <B x={s.x - 1.1} y={5.1} w={2.2} h={2.2} a={`dot${i}`} className="bg k1 rounded-full" />
          <B x={s.x} y={3.1} className="v-mid v-bold">{s.name}</B>
          {i < 4 && <B x={(s.x + states[i + 1].x) / 2} y={9} className="v-mid tx kq">{roles[i]}</B>}
        </div>
      ))}
      <B x={1.6} y={12} className="tx kq v-nowrap">What happened, each stored once</B>
      {events.map((e, i) => (
        <div key={i} className="v-b" data-a={`event${i}`} style={{ left: 0, top: 0, width: "100%", height: "100%" }}>
          <B x={1.6} y={14.6 + i * 2.85} w={44.8} h={2.45} className={cn("v-panel", !e.n && "edge kw !bg-transparent")} />
          <B x={2.9} y={15.05 + i * 2.85} className={cn("v-nowrap", e.n ? "v-bold" : "tx kq line-through decoration-1")}>{e.text}</B>
          <B x={26.4} y={15.05 + i * 2.85} className={cn("v-flex v-nowrap", e.n ? "tx kq" : "tx kw v-bold")}>{e.n ? `Trip is now ${states[e.n].name.toLowerCase()}` : "Sent twice, dropped"}</B>
        </div>
      ))}
    </>
  ),
  play: ({ tl, $, u }) => {
    tl.fromTo($("line"), { strokeDashoffset: 1000 }, { strokeDashoffset: 1000, duration: 0.01 }, 0).from($("dot0"), { scale: 0, duration: 0.4, ease: "back.out(2)" }, 0.4);
    events.forEach((e, i) => {
      tl.from($(`event${i}`), { opacity: 0, y: 1.6 * u, duration: 0.4 }, i ? "+=0.4" : "+=0.2");
      if (e.n) tl.to($("line"), { strokeDashoffset: 1000 - e.n * 250, duration: 0.45, ease: "power2.inOut" }, "<0.15").from($(`dot${e.n}`), { scale: 0, duration: 0.35, ease: "back.out(2)" }, ">-0.1");
      else tl.to($(`event${i}`), { x: 0.5 * u, duration: 0.07, repeat: 5, yoyo: true, ease: "none" }, "<0.35");
    });
  },
};
