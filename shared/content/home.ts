import type { TextLink } from "./model";

/** The first screen, beside the portrait. The title stands on three lines, and its end is set in italics. */
export const hero = {
  title: ["From", "circuits", "to"],
  accent: "AI agents.",
  text: [
    "I lead AI products from the initial idea and requirements through development, evaluation, and release. My work sits at the intersection of product management and engineering. I work with teams to turn business problems into practical AI solutions, while staying closely involved in the technical decisions behind them.",
    "My experience spans AI agents, retrieval-augmented generation (RAG), model evaluation, machine learning, computer vision, vehicle data, and power electronics. I enjoy understanding both sides of a product: how it solves a real problem for its users and how it actually works under the hood.",
  ],
  work: { label: "Explore my work", href: "/work" } satisfies TextLink,
  blogs: { label: "Read the blogs", href: "/blogs" } satisfies TextLink,
};

/** The strip under the first screen. */
export const practice: { title: string; areas: TextLink[] } = {
  title: "Areas of practice",
  areas: [
    { label: "AI products & agents", href: "/work#ai" },
    { label: "Applied machine learning", href: "/work#ml" },
    { label: "Power electronics", href: "/work#power" },
  ],
};

/** One project from each field, in the order of the Work page, which also has its name and its sentence. */
export const selected: { index: string; title: string; text: string; projects: { slug: string; field: string; tags: string[] }[] } = {
  index: "Project index",
  title: "Selected work.",
  text: "From agent infrastructure to power conversion, each case study shows the problem, my role, the engineering decisions, and what came out of the work.",
  projects: [
    {
      slug: "rea",
      field: "AI & agents",
      tags: ["Agent tools", "Browser automation"],
    },
    {
      slug: "hand-hygiene-vision",
      field: "ML & Vision",
      tags: ["Computer vision", "Evaluation"],
    },
    {
      slug: "telematics-at-scale",
      field: "Data & mobility",
      tags: ["Python", "Geospatial"],
    },
    {
      slug: "multiphase-buck-converter",
      field: "Power electronics",
      tags: ["Embedded C", "Digital control"],
    },
  ],
};

/** The two papers, whose own words stand in papers.ts. */
export const published = {
  index: "Publications",
  title: "Published research.",
  text: "Two IEEE conference papers on making a state’s connected-car data and road maps usable.",
  more: { label: "View all research", href: "/research#research" } satisfies TextLink,
};

/** The career on one line: positions above it, degrees below. */
export const career = {
  index: "Career path",
  title: "Experience and education.",
  lead: "Product leadership, grounded in engineering.",
  text: "My career has moved from hardware through research and machine learning to AI products. The common thread is owning the detail as well as the outcome.",
  work: { name: "Experience", text: "From the lab to the release." },
  school: { name: "Education", text: "From power electronics to computer engineering." },
  more: { label: "Open the dossier and PDFs", href: "/dossier" },
};
