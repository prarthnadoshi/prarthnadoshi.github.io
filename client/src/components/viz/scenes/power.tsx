import { outputWave, phaseWave, rippleRatio } from "@shared/lab/buck";
import { cn } from "@/lib/utils";
import { B, dice, path, Svg, type P, type Scene } from "../kit";

/** Hides what is still to come on a screen that is being written from left to right. */
const Curtain = ({ x, y, h }: { x: number; y: number; h: number }) => <B x={x} y={y} w={48 - x} h={h} a="curtain" className="bg" style={{ background: "rgb(var(--c-screen))", opacity: 0 }} />;

/* ---- The multiphase buck: more phases, less ripple. Waves and percentages come from the converter's equations, at the
   design point of the one on the project's page: from 15 V to 10 V its diodes and switches ask for a duty cycle of about
   70%, a little above the ideal two thirds, and four phases then leave the 19% that its simulation showed ---- */
const DUTY = 0.7;
const PERIODS = 3;
const shades = ["k1", "k2", "k3", "k4"] as const;
const px = (t: number) => (7 + (t / PERIODS) * 25.6) * 10;
const wave = (points: { t: number; i: number }[], middle: number, height: number) => path(points.map(({ t, i }): P => [px(t), (middle - (i / (DUTY * (1 - DUTY))) * height) * 10]));
const steps = [
  { n: 1, name: "One phase" },
  { n: 2, name: "Two" },
  { n: 4, name: "Four" },
];
export const buck: Scene = {
  draw: () => (
    <>
      <B x={1.6} y={1.4} className="v-bold v-nowrap">Four currents, taking turns</B>
      {[0, 1, 2, 3].map((k) => (
        <B key={k} x={1.6} y={4.9 + k * 3.5} a={`phase${k}`} className={cn("tx v-nowrap", k === 3 ? "k3" : shades[k])}>
          {k + 1}
        </B>
      ))}
      <B x={1.6} y={22.6} className="tx kw v-bold">Sum</B>
      <Svg>
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={wave(phaseWave(DUTY, k / 4, PERIODS), 5.7 + k * 3.5, 2.3)} className={cn("ln", shades[k])} data-a={`phase${k}`} />
        ))}
        <path d="M16 193H326" className="ln thin kl" />
        <path d={wave(outputWave(1, DUTY, PERIODS), 23.4, 6.4)} className="ln dash kq" data-a="alone" />
        <path d={wave(outputWave(1, DUTY, PERIODS), 23.4, 6.4)} className="ln bold kw" data-a="sum1" opacity={0} />
        <path d={wave(outputWave(2, DUTY, PERIODS), 23.4, 6.4)} className="ln bold kw" data-a="sum2" opacity={0} />
        <path d={wave(outputWave(4, DUTY, PERIODS), 23.4, 6.4)} className="ln bold kw" data-a="sum4" />
      </Svg>
      <B x={34.6} y={1.4} w={11.8} h={26.6} className="v-panel" />
      <B x={35.8} y={2.6} className="tx kq">Ripple left</B>
      {steps.map(({ n, name }, i) => (
        <div key={n}>
          <B x={35.8} y={6.2 + i * 7.1} a={`step${n}`} className={cn("v-nowrap", n === 4 && "v-bold")}>{name}</B>
          <B x={35.8} y={8.5 + i * 7.1} a={`step${n}`} className={cn("v-l v-bold tabular", n === 4 && "tx kw")}>{Math.round(rippleRatio(n, DUTY) * 100)}%</B>
          <B x={35.8} y={11.5 + i * 7.1} w={9.4} h={0.6} className="bg kl rounded-full" />
          <B x={35.8} y={11.5 + i * 7.1} w={9.4 * rippleRatio(n, DUTY)} h={0.6} a={`bar${n}`} className={cn("bg rounded-full", n === 4 ? "kw" : "kq")} />
        </div>
      ))}
    </>
  ),
  play: ({ tl, $ }) => {
    const show = (names: string[], when: string | number) => tl.from(names.flatMap((n) => $(n)), { opacity: 0, duration: 0.45, ease: "none" }, when);
    const swap = (from: string, to: string) => tl.fromTo($(from), { opacity: 1 }, { opacity: 0, duration: 0.35, ease: "none" }, "<").fromTo($(to), { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "none" }, "<");
    const bar = (n: number) => tl.from($(`bar${n}`), { scaleX: 0, transformOrigin: "0 50%", duration: 0.55 }, "<");
    tl.set([...$("sum2"), ...$("sum4")], { opacity: 0 }, 0);
    show(["phase0"], 0.4);
    tl.fromTo($("sum1"), { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "none" }, "+=0.1");
    show(["step1"], "<");
    bar(1);
    show(["phase2"], "+=0.9");
    swap("sum1", "sum2");
    show(["step2", "alone"], "<");
    bar(2);
    show(["phase1", "phase3"], "+=0.9");
    swap("sum2", "sum4");
    show(["step4"], "<");
    bar(4);
  },
};

/* ---- The thyristor controller: firing earlier in each half wave raises the output, and a fault stops the pulses ---- */
const SEG = 27;
const FAULT = 21;
const LEFT = 9.6;
const WIDE = 36.8;
const tx = (seg: number) => (LEFT + (seg / SEG) * WIDE) * 10;
const alpha = (seg: number) => (seg < 13 ? 96 - (seg / 13) * 66 : 30);
const rad = (deg: number) => (deg * Math.PI) / 180;
// The output of a six-pulse bridge: within one firing it follows the line voltage from the firing angle on.
const bridge: P[] = (() => {
  const out: P[] = [];
  for (let s = 0; s < FAULT; s++) for (let i = 0; i <= 8; i++) out.push([s + i / 8, Math.max(0, Math.sin(rad(alpha(s) + 60 + (60 * i) / 8)))]);
  for (let i = 0; i <= 8; i++) out.push([FAULT + i / 8, Math.max(0, Math.sin(rad(30 + 120 + (60 * i) / 8)))]);
  out.push([SEG, 0]);
  return out;
})();
const average: P[] = Array.from({ length: FAULT + 1 }, (_, s) => [s, (3 / Math.PI) * Math.max(0, Math.cos(rad(alpha(s))))]);
export const thyristor: Scene = {
  draw: () => (
    <>
      <Svg>
        {[0, 1, 2].map((ph) => (
          <path key={ph} d={path(Array.from({ length: 163 }, (_, i): P => [tx((i / 162) * SEG), (5.6 - Math.sin(rad((i / 162) * SEG * 60 - ph * 120)) * 2.5) * 10]))} className={cn("ln", shades[ph])} />
        ))}
        <path d={`M${LEFT * 10} 134H464M${LEFT * 10} 250H464`} className="ln thin kl" />
        {Array.from({ length: FAULT }, (_, s) => (
          <path key={s} d={`M${tx(s + 0.12)} 134v-22h5v22`} className="ln ki" />
        ))}
        <path d={`${path(bridge.map(([s, v]): P => [tx(s), 250 - v * 82]))}`} className="ln k2" />
        <path d={path(average.map(([s, v]): P => [tx(s), 250 - v * 82]))} className="ln bold kw" />
        <path d={`M${tx(FAULT)} 24V264`} className="ln dash ka" data-a="fault" />
        <path d="M464 24V264" className="ln ki" data-a="head" />
      </Svg>
      <B x={1.6} y={4.8} className="tx kq">Grid</B>
      <B x={1.6} y={11.4} className="tx kq leading-[1.1]" w={7}>Firing pulses</B>
      <B x={1.6} y={20.2} className="tx kq">Output</B>
      <B x={1.6} y={22.3} className="tx kw v-bold">Average</B>
      <Curtain x={LEFT} y={2} h={24.4} />
      <B x={LEFT + 0.2} y={26.4} className="v-nowrap">Gentle start</B>
      <B x={LEFT + (14 / SEG) * WIDE} y={26.4} a="running" className="v-nowrap">Running</B>
      <B x={46.6} y={26.4} a="stop" className="tx ka v-bold v-nowrap" style={{ transform: "translateX(-100%)" }}>Fault, all stop</B>
    </>
  ),
  play: ({ tl, $, ux }) => {
    const LENGTH = 5.4;
    tl.fromTo($("curtain"), { opacity: 1, x: 0 }, { x: WIDE * ux, opacity: 1, duration: LENGTH, ease: "none" }, 0.4)
      .fromTo($("head"), { x: -WIDE * 10 }, { x: 0, duration: LENGTH, ease: "none" }, 0.4)
      .from($("running"), { opacity: 0, duration: 0.3, ease: "none" }, 0.4 + LENGTH * (14 / SEG))
      .from($("stop"), { opacity: 0, duration: 0.2, ease: "none" }, 0.4 + LENGTH * (FAULT / SEG))
      .to($("head"), { opacity: 0, duration: 0.3, ease: "none" }, 0.4 + LENGTH);
  },
};

/* ---- The pulsed supply: the surge at power-on that the simulation caught, and the pulses that reach the load ---- */
const VOLTS = 1600;
const vy = (v: number) => 206 - (v / VOLTS) * 168;
const vx = (t: number) => 74 + t * 224;
const settle = 830;
const surge: P[] = Array.from({ length: 181 }, (_, i) => {
  const t = i / 180;
  const zeta = 0.0826;
  const w = 2 * Math.PI * 6.4;
  const d = w * Math.sqrt(1 - zeta * zeta);
  return [vx(t), vy(settle * (1 - Math.exp(-zeta * w * t) * (Math.cos(d * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(d * t))))];
});
const gentle: P[] = Array.from({ length: 61 }, (_, i) => {
  const t = i / 60;
  const s = Math.min(1, t / 0.55);
  return [vx(t), vy(settle * s * s * (3 - 2 * s))];
});
export const pulsed: Scene = {
  draw: () => (
    <>
      <B x={1.6} y={1.3} className="v-bold v-nowrap">At power-on</B>
      <Svg>
        <path d="M74 38V206H300" className="ln kq thin" />
        <path d={`M74 ${vy(1200)}H300`} className="ln dash ki" />
        <path d={path(surge)} className="ln bold ka" />
        <path d={path(gentle)} className="ln draw bold k1" data-a="gentle" pathLength={1000} />
        <circle cx={surge[14][0]} cy={vy(1470)} r={5} className="v-true fi ka" data-a="peak" />
      </Svg>
      <B x={1.6} y={vy(1200) / 10 - 0.9} className="v-nowrap">1,200 V</B>
      <B x={1.6} y={vy(830) / 10 - 0.9} className="tx kq v-nowrap">830 V</B>
      <Curtain x={7.5} y={3} h={18.2} />
      <B x={11.2} y={3.1} a="peak" className="tx ka v-bold v-nowrap">Surge of 1,470 V, above the rating</B>
      <B x={31.4} y={18.5} a="goal" className="tx k1 v-bold v-nowrap" style={{ transform: "translateX(-100%)" }}>Goal: a controlled start</B>
      <B x={32.4} y={5.4} w={14} h={15.6} className="v-panel" />
      <B x={33.6} y={6.4} className="v-nowrap">Rectify</B>
      <B x={33.6} y={11.4} className="v-nowrap">Store</B>
      <B x={33.6} y={16.4} className="v-nowrap">Switch</B>
      <Svg>
        <path d={path(Array.from({ length: 49 }, (_, i): P => [404 + i * 1.1, 80 - Math.abs(Math.sin((i / 48) * Math.PI * 3)) * 14]))} className="ln k2" />
        <path d={path(Array.from({ length: 49 }, (_, i): P => [404 + i * 1.1, 120 - 3 * Math.sin((i / 48) * Math.PI * 6)]))} className="ln k2" />
        <path d="M404 178V164H414V178H424V164H434V178H444V164H454V178H457" className="ln k2" />
        <path d="M74 282H464" className="ln thin kl" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${92 + i * 62} 282V238H${126 + i * 62}V282`} className="ln bold kw" data-a="pulse" />
        ))}
      </Svg>
      <B x={1.6} y={24.4} className="tx kw v-bold leading-[1.1]" w={5.6}>At the load</B>
    </>
  ),
  play: ({ tl, $, ux }) => {
    tl.fromTo($("curtain"), { opacity: 1, x: 0 }, { x: 22.6 * ux, opacity: 1, duration: 2.6, ease: "none" }, 0.4)
      .set($("curtain"), { opacity: 0 })
      .from($("peak"), { opacity: 0, duration: 0.3, ease: "none" }, 0.75)
      .fromTo($("gentle"), { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1.4, ease: "power1.inOut" }, "+=0.5")
      .from($("goal"), { opacity: 0, duration: 0.35, ease: "none" }, "<0.6")
      .from($("pulse"), { opacity: 0, scaleY: 0, transformOrigin: "50% 100%", duration: 0.3, stagger: 0.2 }, "+=0.2");
  },
};

/* ---- Vibration: every ball that rolls over a flaw strikes it, and the rhythm of the strikes names the part ---- */
const BALLS = 9;
const STRIKES = 8;
const bx = (t: number) => 216 + t * 248;
const signal = (() => {
  const roll = dice(17);
  return path(
    Array.from({ length: 621 }, (_, i): P => {
      const t = i / 620;
      let v = (roll() - 0.5) * 0.34;
      for (let s = 0; s < STRIKES; s++) {
        const dt = t - (s + 0.5) / STRIKES;
        if (dt >= 0) v += Math.exp(-dt * 62) * Math.sin(dt * 760);
      }
      return [bx(t), 82 - v * 50];
    }),
  );
})();
const lines = (() => {
  const roll = dice(23);
  return Array.from({ length: 46 }, (_, i) => ({ x: i, h: i === 11 ? 1 : i === 22 ? 0.52 : i === 33 ? 0.27 : 0.05 + 0.07 * roll() }));
})();
export const vibration: Scene = {
  draw: () => (
    <>
      <Svg>
        <g className="v-true">
          <circle cx={100} cy={122} r={82} className="ln kq" style={{ strokeWidth: 7 }} />
          <circle cx={100} cy={122} r={42} className="ln kq" style={{ strokeWidth: 7 }} />
          <g data-a="balls">
            {Array.from({ length: BALLS }, (_, i) => {
              const a = rad(-90 + (i * 360) / BALLS);
              return <circle key={i} cx={100 + 62 * Math.cos(a)} cy={122 + 62 * Math.sin(a)} r={14.5} className="fi k2" />;
            })}
            {/* Keeps the center of the group on the center of the bearing. */}
            <circle cx={100} cy={122} r={77} fill="none" />
          </g>
          <path d="M91 40L100 49L109 40" className="ln bold kw" />
          <circle cx={100} cy={44} r={17} className="ln kw" data-a="hit" opacity={0} />
        </g>
        <path d={signal} className="ln k1" />
      </Svg>
      <B x={10} y={1.6} className="v-mid tx kw v-bold">Flaw</B>
      <B x={21.6} y={1.2} className="tx kq v-nowrap">What the sensor feels</B>
      <Curtain x={21.6} y={2.9} h={11} />
      <B x={21.6} y={14.7} className="tx kq v-nowrap">How often it strikes</B>
      <Svg>
        <path d="M216 252H464" className="ln thin kq" />
        {lines.map((l) => (
          <rect key={l.x} x={217 + l.x * 5.4} y={252 - l.h * 80} width={3.2} height={l.h * 80} rx={1} className={cn("fi", l.x === 11 ? "kw" : "k3")} data-a="spectrum" />
        ))}
      </Svg>
      <B x={29.6} y={17.4} a="name" className="v-bold v-nowrap">Outer ring</B>
      <B x={1.8} y={22.4} w={17} className="tx kq">Computed beside the sensor, on a chip</B>
      <B x={21.6} y={26.4} className="tx kq v-nowrap">Strikes per second</B>
    </>
  ),
  play: ({ tl, $, u, ux }) => {
    const LENGTH = 4.6;
    tl.fromTo($("curtain"), { opacity: 1, x: 0 }, { x: 25 * ux, opacity: 1, duration: LENGTH, ease: "none" }, 0.3)
      .fromTo($("balls"), { rotation: -((STRIKES - 0.5) * 360) / BALLS, transformOrigin: "50% 50%" }, { rotation: 0, duration: LENGTH * ((STRIKES - 0.5) / STRIKES), ease: "none" }, 0.3)
      .set($("hit"), { opacity: 0 }, 0);
    for (let s = 0; s < STRIKES; s++) tl.fromTo($("hit"), { opacity: 0.95, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: 0, scale: 1.25, duration: 0.42, immediateRender: false }, 0.3 + LENGTH * ((s + 0.5) / STRIKES));
    tl.from($("spectrum"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.6, stagger: 0.012 }, "+=0.1").from($("name"), { opacity: 0, x: -u, duration: 0.35 }, ">-0.2");
  },
};
