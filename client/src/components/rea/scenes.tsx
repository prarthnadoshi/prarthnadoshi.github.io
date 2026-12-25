import { useRef, type CSSProperties, type ReactNode } from "react";
import type { SceneId } from "@shared/content/model";
import { fingerprint } from "@shared/lab/agent";
import { bookings, sends, TAG } from "@shared/lab/discovery";
import { useOpens } from "@/hooks/use-opens";
import { cn } from "@/lib/utils";
import "@/components/viz/viz.css";
import "./scenes.css";

/**
 * Six scenes, one for each step REA takes, on the same bike shop as the live model. They are drawn finished, so they
 * read without scripts; in the browser each one plays once when it scrolls into view. The text beside a scene says
 * everything it shows, so screen readers skip it.
 */
const W = 480;
const H = 320;

const T = ({ x, y, children, size = 14, bold, end, mid }: { x: number; y: number; children: ReactNode; size?: number; bold?: boolean; end?: boolean; mid?: boolean }) => (
  <text x={x} y={y} fontSize={size} className={bold ? "word word-b" : "word"} textAnchor={end ? "end" : mid ? "middle" : undefined} dominantBaseline="central">
    {children}
  </text>
);
const Tick = ({ x, y }: { x: number; y: number }) => <path d={`M${x - 7} ${y}l5 5.4 9.4-10.6`} className="line tick" />;

/** Comes from somewhere else and stops here: `from` is a CSS transform, `at` the moment in milliseconds. */
const Go = ({ from, at = 0, faint, children }: { from?: string; at?: number; faint?: number; children: ReactNode }) => (
  <g className="go" style={{ "--from": from, "--t": `${at}ms`, "--faint": faint } as CSSProperties}>
    {children}
  </g>
);
/** A line that draws itself. */
const Draw = ({ d, at = 0, className }: { d: string; at?: number; className?: string }) => <path d={d} pathLength={1} className={cn("line draw", className)} style={{ "--t": `${at}ms` } as CSSProperties} />;

/** A strip of an address or a request. */
const Strip = ({ x, y, w, h = 34, size = 16, solid, children }: { x: number; y: number; w: number; h?: number; size?: number; solid?: boolean; children: ReactNode }) => (
  <g className={solid ? "hot" : undefined}>
    <rect x={x} y={y - h / 2} width={w} height={h} rx={6} className={solid ? "so" : "node"} />
    <T x={x + 11} y={y + 0.5} size={size} bold={solid}>
      {children}
    </T>
  </g>
);

const front = ["Bookings", "Bikes", "Ask for a discount"];
const manager = ["Bookings", "Reports", "Approve a discount"];
const union = ["Bookings", "Bikes", "Reports", "Discount, both"];

function Roles() {
  const menu = (title: string, rows: string[], y: number) => (
    <g>
      <rect x={20} y={y} width={176} height={132} rx={9} className="line" />
      <T x={34} y={y + 23} size={17} bold>
        {title}
      </T>
      {rows.map((r, i) => (
        <T key={r} x={34} y={y + 54 + i * 29} size={16}>
          {r}
        </T>
      ))}
    </g>
  );
  const to = (r: string) => 118 + (r.includes("discount") ? 3 : union.indexOf(r)) * 40;
  const wire = (rows: string[], y: number, ink: string, at: number) =>
    rows.map((r, i) => <Draw key={ink + r} d={`M196 ${y + 54 + i * 29}C244 ${y + 54 + i * 29} 236 ${to(r)} 284 ${to(r)}`} at={at + i * 170} className={ink} />);
  return (
    <>
      {menu("Front desk", front, 18)}
      {menu("Manager", manager, 170)}
      {wire(front, 18, "from-front", 150)}
      {wire(manager, 170, "from-manager", 700)}
      <rect x={284} y={54} width={176} height={212} rx={9} className="line" />
      <T x={300} y={78} size={17} bold>
        One plan
      </T>
      {union.map((u, i) => (
        <Go key={u} from="translateX(-26px)" at={500 + i * 210}>
          <g className={i === 3 ? "hot" : undefined}>
            <rect x={290} y={100 + i * 40} width={164} height={36} rx={6} className={i === 3 ? "so" : "bar"} />
            <T x={300} y={118.5 + i * 40} size={16} bold={i === 3}>
              {u}
            </T>
          </g>
        </Go>
      ))}
    </>
  );
}

const traffic: { text: string; kept: boolean }[] = [
  { text: "GET /bookings", kept: true },
  { text: "GET /fonts/shop.woff2", kept: false },
  { text: "PATCH /bookings/7f21", kept: true },
  { text: "POST /collect", kept: false },
  { text: "POST /bookings/9c02/cancel", kept: true },
];

function Record() {
  return (
    <>
      <T x={16} y={27} size={17} bold>
        The browser sends
      </T>
      <T x={252} y={27} size={17} bold>
        The proxy writes down
      </T>
      <path d="M240 14V306" className="line heavy" />
      {traffic.map(({ text, kept }, i) => {
        const y = 72 + i * 51;
        const at = 200 + i * 260;
        return kept ? (
          <g key={text}>
            <rect x={16} y={y - 17} width={212} height={34} rx={6} className="line dash dim" />
            <Go from="translateX(-236px)" at={at} faint={1}>
              <Strip x={252} y={y} w={212} size={14.2} solid>
                {text}
              </Strip>
            </Go>
          </g>
        ) : (
          <g key={text}>
            <g className="fades" style={{ "--t": `${at + 300}ms` } as CSSProperties}>
              <Strip x={16} y={y} w={212} size={14.2}>
                {text}
              </Strip>
            </g>
            <Draw d={`M30 ${y}H214`} at={at + 200} className="heavy" />
          </g>
        );
      })}
    </>
  );
}

function Pattern() {
  return (
    <>
      {["7f21", "9c02"].map((id, i) => (
        <g key={id}>
          <Strip x={20} y={36 + i * 44} w={112}>
            /bookings
          </Strip>
          <Strip x={138} y={36 + i * 44} w={84}>
            {`/${id}`}
          </Strip>
          <T x={240} y={37 + i * 44} size={16}>
            {`PATCH, for ${bookings[i].customerName}`}
          </T>
        </g>
      ))}
      <Draw d="M76 102V118M76 142V160" at={300} />
      <Draw d="M180 102V118M180 142V160" at={300} />
      <T x={76} y={131} size={15} mid>
        stays
      </T>
      <T x={180} y={131} size={15} mid>
        varies
      </T>
      <Go from="translateY(-98px)" at={500}>
        <Strip x={20} y={180} w={112}>
          /bookings
        </Strip>
      </Go>
      <Go from="translateY(-98px)" at={650}>
        <Strip x={138} y={180} w={132} solid>
          {"/{bookingId}"}
        </Strip>
      </Go>
      <Draw d="M20 216H460" at={1100} className="dim" />
      <Go from="translateX(-20px)" at={1200}>
        <T x={20} y={244} size={17} bold>
          Move a booking
        </T>
        <T x={20} y={274} size={16}>
          day: one of the days on the screen
        </T>
      </Go>
      <Go from="translateX(-20px)" at={1450}>
        <T x={20} y={302} size={16}>
          Proof: requests 4 and 5 of the recording
        </T>
      </Go>
    </>
  );
}

function Proof() {
  const note = `${TAG} Workshop note`;
  return (
    <>
      <T x={20} y={30} size={16} bold>
        Workshop note
      </T>
      <rect x={20} y={46} width={190} height={40} rx={6} className="node" />
      <g className="types" style={{ "--t": "200ms" } as CSSProperties}>
        <T x={32} y={67} size={16}>
          {note}
        </T>
      </g>
      <Draw d="M210 66H274" at={950} className="heavy" />
      <Go from="translateX(-24px)" at={1150}>
        <g className="hot">
          <rect x={274} y={30} width={186} height={72} rx={7} className="so" />
          <T x={288} y={52} size={16} bold>
            memo
          </T>
          <T x={288} y={79} size={16}>
            {note}
          </T>
        </g>
      </Go>
      <path d="M20 130H460" className="line dim" />
      <g className="hot">
        <rect x={274} y={176} width={186} height={72} rx={7} className="so" />
        <T x={288} y={198} size={16} bold>
          customerId
        </T>
        <T x={288} y={225} size={16}>
          {bookings[0].customerId}
        </T>
      </g>
      <Draw d="M274 212H210" at={1600} className="heavy" />
      <T x={20} y={156} size={16} bold>
        Bookings
      </T>
      {bookings.map((b, i) => (
        <g key={b.id}>
          <rect x={20} y={194 + (i - 1) * 40 + 20} width={190} height={34} rx={6} className={i === 0 ? "node" : "line dim"} />
          <T x={32} y={192 + i * 40} size={16} bold={i === 0}>
            {b.customerName}
          </T>
          <T x={198} y={192 + i * 40} size={16} bold={i === 0} end>
            {b.customerId}
          </T>
        </g>
      ))}
    </>
  );
}

const exam: { ask: string; invented: number }[] = [
  { ask: "Move Maya to Sunday", invented: 0 },
  { ask: "Cancel the city bike", invented: 0 },
  { ask: "Book a cargo bike", invented: 1 },
];

function Exam() {
  const mark = (x: number, y: number, at: number) => (
    <g className="pop" style={{ "--t": `${at}ms` } as CSSProperties}>
      <Tick x={x} y={y} />
    </g>
  );
  return (
    <>
      {["Understood", "Right call", "Made up"].map((t, i) => (
        <T key={t} x={258 + i * 84} y={34} size={15.5} bold mid>
          {t}
        </T>
      ))}
      {exam.map(({ ask, invented }, i) => {
        const y = 82 + i * 52;
        const at = 200 + i * 480;
        return (
          <g key={ask}>
            <path d={`M20 ${y - 26}H460`} className="line dim" />
            <T x={20} y={y} size={16.5}>
              {ask}
            </T>
            {mark(258, y, at)}
            {mark(342, y, at + 140)}
            <g className="pop" style={{ "--t": `${at + 280}ms` } as CSSProperties}>
              <T x={426} y={y} size={20} bold mid>
                {invented}
              </T>
              {invented > 0 && <circle cx={426} cy={y - 1} r={19} className="line heavy" />}
            </g>
          </g>
        );
      })}
      <path d="M20 212H460" className="line dim" />
      <Go from="translateY(24px)" at={1900}>
        <g className="hot">
          <rect x={20} y={234} width={440} height={62} rx={8} className="so alert" />
          <T x={36} y={255} size={16.5} bold>
            book_bike is taken out of use
          </T>
          <T x={36} y={278} size={16}>
            The price in its request was made up.
          </T>
        </g>
      </Go>
    </>
  );
}

function Act() {
  const [maya] = bookings;
  const call = sends.move(maya, "Saturday");
  return (
    <>
      <Go from="translate(20px, 14px)" at={100}>
        <g className="hot">
          <rect x={180} y={16} width={280} height={42} rx={10} className="so" />
          <T x={196} y={37.5} size={16.5}>
            Move Maya’s booking to Saturday
          </T>
        </g>
      </Go>
      <Go from="translateY(20px)" at={700}>
        <rect x={20} y={78} width={300} height={168} rx={10} className="node" />
        <T x={36} y={102} size={17.5} bold>
          Move a booking
        </T>
        <T x={36} y={131} size={16}>
          {`${maya.customerName}, ${maya.bike.toLowerCase()} bike`}
        </T>
        <T x={36} y={156} size={16}>
          {`${maya.day} to Saturday`}
        </T>
        <T x={36} y={181} size={16}>
          {`Request ${fingerprint({ method: call.method, path: call.path, ...call.body })}`}
        </T>
      </Go>
      <Go at={900}>
        <g className="press">
          <rect x={36} y={201} width={104} height={32} rx={6} className="so warm" />
          <g className="hot">
            <T x={88} y={217.5} size={16} bold mid>
              Confirm
            </T>
          </g>
        </g>
        <rect x={150} y={201} width={66} height={32} rx={6} className="line" />
        <T x={183} y={217.5} size={16} bold mid>
          Edit
        </T>
      </Go>
      <Go from="translate(150px, 60px)" at={1200}>
        <path d="M112 214l5 25 6-8.5 10.5 1z" className="pointer" />
      </Go>
      <Go from="translateY(-30px)" at={2150}>
        <Strip x={20} y={284} w={184} solid>
          PATCH /bookings/7f21
        </Strip>
      </Go>
      <Draw d="M204 284H300" at={2450} className="heavy" />
      <g className="pop" style={{ "--t": "2850ms" } as CSSProperties}>
        <Tick x={316} y={284} />
        <T x={336} y={284.5} size={16.5} bold>
          Booking moved
        </T>
      </g>
    </>
  );
}

const scenes: Record<SceneId, () => ReactNode> = { roles: Roles, record: Record, pattern: Pattern, proof: Proof, exam: Exam, act: Act };

export function Scene({ id, title, className }: { id: SceneId; title: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const open = useOpens(ref, { ratio: 0.55 });
  const Drawn = scenes[id];
  return (
    <div ref={ref} aria-hidden="true" data-open={open} className={cn("viz scene", className)}>
      <p className="viz-bar">{title}</p>
      <svg viewBox={`0 0 ${W} ${H}`} focusable="false">
        <Drawn />
      </svg>
    </div>
  );
}
