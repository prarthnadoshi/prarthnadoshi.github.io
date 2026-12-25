import { cn } from "@/lib/utils";
import { B, dice, Dot, Mark, path, Svg, type P, type Scene } from "../kit";

/** Points at even steps along a line of corners. */
function along(line: P[], count: number, from = 0, to = 1): P[] {
  const parts = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  const all = parts.reduce((a, b) => a + b, 0);
  return Array.from({ length: count }, (_, n) => {
    let left = all * (from + ((to - from) * n) / (count - 1));
    let i = 0;
    while (i < parts.length - 1 && left > parts[i]) left -= parts[i++];
    const f = left / parts[i];
    return [line[i][0] + (line[i + 1][0] - line[i][0]) * f, line[i][1] + (line[i + 1][1] - line[i][1]) * f];
  });
}

/* ---- Telematics: pieces of trips sorted so that each trip is one file, and its points put on their roads ---- */
const map = { x: 200, y: 48, w: 264, h: 206 };
/** Every road that leaves the map runs on past its edge and is cut there. */
const roads: P[][] = [
  [[188, 72], [262, 84], [318, 128], [382, 140], [476, 124]],
  [[226, 266], [270, 208], [318, 128], [338, 84], [349, 38]],
  [[188, 157], [262, 172], [312, 222], [368, 212], [382, 140], [408, 84], [476, 55]],
  [[312, 222], [340, 266]], [[368, 212], [420, 230], [476, 225]],
];
/** A drive: points at even steps along the part of a road that is on the map. */
function drive(road: P[], count: number): P[] {
  const fine = along(road, 401);
  const here = fine.flatMap(([x, y], i) => (x > map.x + 7 && x < map.x + map.w - 7 && y > map.y + 7 && y < map.y + map.h - 7 ? [i] : []));
  return along(road, count, here[0] / 400, here[here.length - 1] / 400);
}
const trips = [
  { k: "k1", points: drive(roads[0], 17) },
  { k: "kw", points: drive(roads[1], 16) },
  { k: "k3", points: drive(roads[2], 19) },
] as const;
const cells = (() => {
  const roll = dice(5);
  const order = Array.from({ length: 24 }, (_, i) => i).sort((a, b) => ((a * 7 + 3) % 24) - ((b * 7 + 3) % 24) || roll() - 0.5);
  return Array.from({ length: 24 }, (_, i) => ({ trip: Math.floor(i / 8), col: i % 8, was: order.indexOf(i) }));
})();
/** Where each point is reported before it is put on its road: somewhere near, and on the map. */
const reported = (() => {
  const roll = dice(41);
  const near = (v: number, from: number, size: number) => Math.min(from + size - 7, Math.max(from + 7, v + (roll() - 0.5) * 44)).toFixed(1);
  return trips.map((t) => t.points.map(([x, y]) => [near(x, map.x, map.w), near(y, map.y, map.h)]));
})();
const cellAt = (row: number, col: number) => ({ x: 2.6 + col * 1.75, y: 6.5 + row * 7.2 });
export const telematics: Scene = {
  draw: () => (
    <>
      <B x={1.6} y={1.5} className="v-bold v-nowrap">Files</B>
      <B x={20} y={1.5} className="v-bold v-nowrap">Map</B>
      {[0, 1, 2].map((r) => (
        <B key={r} x={1.6} y={4.8 + r * 7.2} w={15.7} h={6.2} className="v-panel" />
      ))}
      {cells.map((c, i) => (
        <B key={i} {...cellAt(c.trip, c.col)} w={1.45} h={2.8} a="cell" className={cn("bg", trips[c.trip].k)} style={{ borderRadius: "calc(var(--u)*.25)" }} />
      ))}
      <B x={1.6} y={27} a="done1" className="v-flex v-nowrap">
        <Mark />
        One trip, one file
      </B>
      <B x={map.x / 10} y={map.y / 10} w={map.w / 10} h={map.h / 10} className="v-panel" />
      <Svg>
        <svg x={map.x} y={map.y} width={map.w} height={map.h} viewBox={`${map.x} ${map.y} ${map.w} ${map.h}`} className="overflow-hidden">
          {roads.map((r, i) => (
            <path key={i} d={path(r)} className="ln kl" style={{ strokeWidth: "0.62em" }} />
          ))}
        </svg>
        {trips.map((t, i) => (
          <g key={t.k}>
            {t.points.map(([x, y], n) => (
              <circle key={n} cx={x} cy={y} r={3.6} className={cn("v-true fi", t.k)} data-a={`dot dot${i}`} data-x={reported[i][n][0]} data-y={reported[i][n][1]} />
            ))}
          </g>
        ))}
      </Svg>
      <B x={20} y={27} a="done2" className="v-flex v-nowrap">
        <Mark />
        Each point on its road
      </B>
    </>
  ),
  play: ({ tl, $, u, ux }) => {
    const cell = $("cell");
    cells.forEach((c, i) => {
      const [a, b] = [cellAt(c.trip, c.col), cellAt(Math.floor(c.was / 8), c.was % 8)];
      tl.from(cell[i], { x: (b.x - a.x) * ux, y: (b.y - a.y) * u, duration: 1.05, ease: "power3.inOut" }, 1 + c.col * 0.05);
    });
    tl.from($("done1"), { opacity: 0, duration: 0.35, ease: "none" }, ">-0.1");
    const dots = $("dot") as SVGElement[];
    tl.from(dots, { opacity: 0, duration: 0.25, stagger: 0.008, ease: "none" }, "+=0.15")
      .addLabel("snap", "+=0.35")
      // By their attributes: for a transform GSAP measures each of the hundred points, which holds up the first frame.
      .from(dots, { attr: { cx: (i: number) => dots[i].dataset.x!, cy: (i: number) => dots[i].dataset.y! }, duration: 0.8, stagger: 0.014, ease: "back.out(1.4)" }, "snap")
      .from($("done2"), { opacity: 0, duration: 0.35, ease: "none" }, ">-0.2");
  },
};

/* ---- Road conflation: the state's road and OpenStreetMap's, joined where they are the same road ---- */
const state: P[] = [[34, 118], [96, 104], [150, 96], [206, 104], [262, 126], [318, 142], [380, 138], [446, 116]];
const osm: P[] = state.map(([x, y], i) => [x, y + [15, 17, 14, 16, 15, 17, 14, 16][i]]);
const other: P[] = [[34, 172], [110, 160], [180, 162], [236, 178], [300, 214], [360, 226], [446, 222]];
const points = along(state, 11, 0.03, 0.97);
const partner = along(osm, 11, 0.03, 0.97);
const scale = (m: number) => 4 + (m / 12) * 40;
export const conflation: Scene = {
  draw: () => (
    <>
      <B x={2.8} y={1.6} className="v-flex v-nowrap !gap-[0.4em]">
        <span className="bg ki h-[0.2em] w-[1.6em] rounded-full" /> State road map
      </B>
      <B x={22} y={1.6} className="v-flex v-nowrap !gap-[0.4em]">
        <span className="bg k3 h-[0.2em] w-[1.6em] rounded-full" /> OpenStreetMap
      </B>
      <Svg>
        <g transform="translate(0 -26)">
          <path d={path(other)} className="ln k3 bold" />
          <path d={path([[262, 141], [286, 176], [300, 214]])} className="ln k3 bold" />
          <path d={path(osm)} className="ln k3 bold" />
          <path d={path(osm)} pathLength={1000} className="ln draw kw bold" data-a="match" />
          <path d={path(state)} className="ln ki" />
          {points.map(([x, y], i) => (
            <g key={i}>
              <path d={`M${x} ${y}L${partner[i][0]} ${partner[i][1]}`} className="ln kw" data-a="link" />
              <g className="v-true">
                <circle cx={x} cy={y} r={4} className="fi ki" data-a="point" />
              </g>
            </g>
          ))}
        </g>
        <path d={`M${scale(0) * 10} 246H${scale(12) * 10}`} className="ln kq" />
        <path d={`M${scale(0) * 10} 240V252M${scale(12) * 10} 240V252`} className="ln kq" />
        <path d={`M${scale(0) * 10} 246H${scale(2.5) * 10}`} className="ln kw" style={{ strokeWidth: 5 }} data-a="ruler" />
        <circle cx={scale(2.5) * 10} cy={246} r={6} className="v-true fi kw" data-a="end" />
      </Svg>
      <B x={4} y={21.4} className="tx kq v-nowrap">Distance between the two maps</B>
      <B x={scale(2.5)} y={27} a="end" className="v-mid v-bold">2.5 m, the median</B>
      <B x={44} y={26.2} className="tx kq v-nowrap" style={{ transform: "translateX(-100%)" }}>98% are within 12 m</B>
    </>
  ),
  play: ({ tl, $ }) => {
    tl.from($("point"), { scale: 0, transformOrigin: "50% 50%", duration: 0.35, stagger: 0.09, ease: "back.out(2)" }, 0.4)
      .from($("link"), { opacity: 0, duration: 0.2, stagger: 0.09, ease: "none" }, "<0.45")
      .fromTo($("match"), { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1.7, ease: "power1.inOut" }, "+=0.1")
      .from($("ruler"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.7 }, "+=0.1")
      .from($("end"), { opacity: 0, duration: 0.3, ease: "none" }, ">-0.15");
  },
};

/* ---- EcoCAR: three sensors agree on one object, and the car times its arrival to the green light ---- */
const Car = ({ x, y, k, a, long = 5.2 }: { x: number; y: number; k: string; a?: string; long?: number }) => (
  <B x={x} y={y - 1.25} w={long} h={2.5} a={a} className={cn("bg", k)} style={{ borderRadius: "calc(var(--u)*.75)" }}>
    <span className="v-b" style={{ left: "58%", top: "14%", width: "15%", height: "72%", borderRadius: "calc(var(--u)*.3)", background: "rgb(14 20 36 / .7)" }} />
  </B>
);
const tracked = [
  { name: "Car ahead", hits: [1, 1, 0, 1, 1], x: 1.6 },
  { name: "Truck beside it", hits: [1, 1, 1, 1, 0], x: 24.6 },
];
export const ecocar: Scene = {
  draw: () => (
    <>
      <B x={0} y={8} w={48} h={12.6} className="v-panel !rounded-none" />
      <B x={39.4} y={0} w={5.6} h={30} className="v-panel !rounded-none" />
      <Svg>
        <g data-a="lanes" className="ln kq" opacity={0.55}>
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} d={`M${i * 48 - 60} 122h22M${i * 48 - 60} 164h22`} />
          ))}
        </g>
        <path d="M390 82V204" className="ln ki" style={{ strokeWidth: 4 }} />
        <g data-a="cone">
          <path d="M150 143L282 86V200Z" className="fi k3" opacity={0.3} />
        </g>
        <g data-a="cone">
          <path d="M150 143L392 118V168Z" className="fi kw" opacity={0.24} />
        </g>
        <g className="v-true">
          <circle cx={128} cy={143} r={60} className="ln dash k1" data-a="cone" opacity={0.85} />
        </g>
        <rect data-a="box box0" x={292} y={126} width={64} height={34} rx={4} className="ln kw" />
        <rect data-a="box box1" x={218} y={84} width={84} height={36} rx={4} className="ln kw" />
      </Svg>
      <Car x={10.2} y={14.3} k="k1" a="ego" />
      <Car x={29.8} y={14.3} k="kq" />
      <Car x={22.4} y={10.2} k="kq" long={7.4} />
      <B x={1.6} y={1.7} className="v-flex v-nowrap flex-wrap !gap-x-[1.1em]">
        {[
          ["Camera", "bg k3 h-[0.7em] w-[0.7em]"],
          ["Radar", "bg kw h-[0.7em] w-[0.7em]"],
          ["Lidar", "h-[0.75em] w-[0.75em] rounded-full border-[1.5px] border-dashed border-current tx k1"],
        ].map(([name, dot]) => (
          <span key={name} className="v-flex !gap-[0.4em]">
            <span className={dot} />
            {name}
          </span>
        ))}
      </B>
      <B x={32.2} y={1.2} w={14.2} h={4.4} style={{ borderRadius: "calc(var(--u)*.7)", background: "rgb(var(--c-screen))", boxShadow: "inset 0 0 0 1.5px rgb(var(--c-screen-line))" }} />
      <Dot x={34.1} y={3.4} d={1.8} style={{ background: "#3f434c" }} />
      <Dot x={36.5} y={3.4} d={1.8} style={{ background: "#3f434c" }} />
      <Dot x={34.1} y={3.4} d={1.8} a="red" className="bg ka" style={{ opacity: 0 }} />
      <Dot x={36.5} y={3.4} d={1.8} a="green" style={{ background: "#7fe0a5" }} />
      <B x={38.3} y={2.5} a="green" className="v-nowrap v-bold">Green</B>
      <B x={38.3} y={2.5} a="red" className="v-nowrap" style={{ opacity: 0 }}>Red</B>
      {tracked.map((t, i) => (
        <div key={t.name}>
          <B x={t.x} y={22.1} w={21.8} h={6.2} style={{ borderRadius: "calc(var(--u)*.8)", background: "rgb(var(--c-screen))", boxShadow: "inset 0 0 0 1.5px rgb(var(--c-screen-line))" }} />
          <B x={t.x + 1.1} y={22.9} className="v-nowrap">{t.name}</B>
          {t.hits.map((h, n) => (
            <B key={n} x={t.x + 1.1 + n * 1.7} y={25.7} w={1.3} h={1.3} a={`hit${i}`} className={cn("rounded-[2px]", h ? "bg kw" : "edge kq")} />
          ))}
          <B x={t.x + 10.4} y={25.4} a={`track${i}`} className="v-flex v-bold v-nowrap">
            <Mark />
            Tracked
          </B>
        </div>
      ))}
    </>
  ),
  play: ({ tl, $, u, ux }) => {
    tl.fromTo($("lanes"), { x: 0 }, { x: -48 * 5, duration: 6.4, ease: "power1.out" }, 0)
      .fromTo($("red"), { opacity: 1 }, { opacity: 1, duration: 0.01 }, 0)
      .from($("green"), { opacity: 0, duration: 0.01 }, 5.2)
      .to($("red"), { opacity: 0, duration: 0.01 }, 5.2)
      .fromTo($("ego"), { x: -6 * ux }, { x: 0, duration: 1.2, ease: "power2.out" }, 0)
      .from($("cone"), { opacity: 0, scale: 0.5, transformOrigin: "0 50%", duration: 0.5, stagger: 0.25 }, 0.9);
    [0, 1].forEach((i) => {
      tl.from($(`hit${i}`), { scale: 0, duration: 0.25, stagger: 0.4, ease: "back.out(2)" }, 1.9 + i * 0.2)
        .from($(`box${i}`), { opacity: 0, scale: 1.25, transformOrigin: "50% 50%", duration: 0.35 }, 1.9 + i * 0.2 + 0.4 * (i ? 3 : 4) + 0.1)
        .from($(`track${i}`), { opacity: 0, x: -u, duration: 0.3 }, "<0.1");
    });
    tl.to({}, { duration: 0.2 }, 6.2);
  },
};
