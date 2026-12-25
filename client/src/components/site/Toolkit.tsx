import type { ReactNode } from "react";
import {
  Activity,
  AudioLines,
  Bot,
  BrainCircuit,
  ChartSpline,
  CircuitBoard,
  ClipboardCheck,
  ClipboardList,
  Cpu,
  Database,
  DatabaseBackup,
  FileSearch,
  Film,
  FlaskConical,
  Gauge,
  Handshake,
  Infinity as Loop,
  Laptop,
  MessageSquareText,
  RefreshCw,
  Route,
  Scale,
  ScanEye,
  Server,
  ShieldAlert,
  ShieldCheck,
  SquareKanban,
  UserRoundCheck,
  Webhook,
  Wrench,
  Zap,
} from "lucide-react";
import type { ToolGroup } from "@shared/content/dossier";
import "./toolkit.css";

/** Symbols from circuit diagrams, on the same grid and with the same line as the icons beside them. */
const symbol = (lines: ReactNode) => () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {lines}
  </svg>
);
const Converter = symbol(<path d="M3.5 3.5h17v17h-17zM20.5 3.5l-17 17M6.5 7h4.5M6.5 9.6h1.2M9.8 9.6H11M13 14.8h4.5M13 17.4h1.2M16.3 17.4h1.2" />);
const Samples = symbol(<path d="M2.5 14.5h3.4v-5h3.8V5h4.6v4.5h3.8v5h3.4M2.5 20h19M7.8 20v-2M12 20v-2M16.2 20v-2" />);
const Thyristor = symbol(<path d="M2 11h5M17 11h5M7 5v12l10-6zM17 5v12M17 14.5l3.5 5.5" />);
const Igbt = symbol(<path d="M2.5 12H8M8 6v12M11.5 5v14M11.5 8.5l7-4.5V1.8M11.5 15.5l7 4.5v2.2M18.5 20l-1-3.4M18.5 20l-3.6.3" />);

/** The icon of each tool: a drawn one for a method, or the name of the logo in client/public/logos. */
const icons: Record<string, (() => JSX.Element) | typeof Bot | string> = {
  "Project lifecycle": RefreshCw,
  Roadmaps: Route,
  "Product roadmaps": Route,
  "Requirements and scoping": ClipboardList,
  "Vendor evaluation": Scale,
  "Controlled experiments": FlaskConical,
  Agile: SquareKanban,
  "Risk management": ShieldAlert,
  "Risk and release management": ShieldAlert,
  "Stakeholder management": Handshake,
  "Human-in-the-loop approval": UserRoundCheck,
  LLMs: BrainCircuit,
  "LLM applications": MessageSquareText,
  RAG: FileSearch,
  "Retrieval-augmented generation": FileSearch,
  "AI agents": Bot,
  "AI agents and tool use": Bot,
  "Tool calling": Wrench,
  "API reverse engineering": Webhook,
  "Reverse engineering web APIs": Webhook,
  "LLM evaluation": ClipboardCheck,
  Guardrails: ShieldCheck,
  "Voice AI": AudioLines,
  "Local models": Laptop,
  "Computer vision": ScanEye,
  "Video models": Film,
  "Probability calibration": ChartSpline,
  "Signal processing": Activity,
  SQL: Database,
  SLURM: Server,
  "CI/CD": Loop,
  "CI/CD (GitLab, GitHub)": Loop,
  Monitoring: Gauge,
  "Backup and recovery": DatabaseBackup,
  "DC-DC converters": Converter,
  "Digital control": Samples,
  "Thyristor phase control": Thyristor,
  "IGBT gate drivers": Igbt,
  "dsPIC and ARM firmware in C": Cpu,
  "PCB design": CircuitBoard,
  "High-voltage testing": Zap,
  Python: "python",
  "C++": "cplusplus",
  R: "r",
  MATLAB: "matlab",
  "MATLAB and Simulink": "matlab",
  Bash: "bash",
  PyTorch: "pytorch",
  TensorFlow: "tensorflow",
  Keras: "keras",
  "scikit-learn": "scikit-learn",
  OpenCV: "opencv",
  DuckDB: "duckdb",
  Dask: "dask",
  PyArrow: "apache-arrow",
  PostgreSQL: "postgresql",
  MySQL: "mysql",
  MongoDB: "mongodb",
  OpenStreetMap: "openstreetmap",
  AWS: "aws",
  Azure: "azure",
  Docker: "docker",
  Kubernetes: "kubernetes",
  "GitHub Actions": "github-actions",
  Git: "git",
};

/** Logos with dark parts. In the dark theme their second file stands in, with those parts light. */
const twoFiles = new Set(["aws", "bash", "scikit-learn", "mysql", "duckdb", "apache-arrow"]);

function Icon({ of }: { of: string }) {
  const icon = icons[of];
  if (!icon) throw new Error(`Toolkit.tsx has no icon for "${of}"`);
  if (typeof icon !== "string") {
    const Drawn = icon as (props: { strokeWidth?: number }) => JSX.Element;
    return <Drawn strokeWidth={1.75} />;
  }
  // Loaded at once, small as they are: a page that is printed before it was scrolled would lack them.
  const logo = (name: string, className?: string) => <img src={`/logos/${name}.svg`} alt="" width={36} height={36} decoding="async" className={className} />;
  return twoFiles.has(icon) ? (
    <>
      {logo(icon, "dark:hidden")}
      {logo(`${icon}-dark`, "hidden dark:block")}
    </>
  ) : (
    logo(icon)
  );
}

/** Tools and methods by kind: an icon in a tile each, with its name under it. */
export function Toolkit({ groups, heading: H = "h3" }: { groups: ToolGroup[]; heading?: "h3" | "h4" }) {
  return (
    <div>
      {groups.map((g) => (
        <div key={g.name} className="tool-group ruled" data-area={g.area}>
          <H className="text-[1.1875rem] font-semibold leading-[1.35]">{g.name}</H>
          <ul className="tools">
            {g.items.map((name) => (
              <li key={name} className="tool">
                <span className="tool-tile">
                  <Icon of={name} />
                </span>
                <span className="text-small leading-[1.3]">{name}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
