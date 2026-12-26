import type { TextLink } from "./model";

/** The first screen, beside the portrait. The title stands on three lines, and its end is set in italics. */
export const hero = {
  role: "AI/ML Project Manager",
  title: ["From", "circuits", "to"],
  accent: "AI agents.",
  text: [
    "I lead AI products from the initial idea and requirements through development, evaluation and release. My work brings together product management and engineering, allowing me to stay involved in both the bigger product decisions and the technical details behind them.",
    "My experience spans AI agents, retrieval-augmented generation (RAG), machine learning, computer vision, model evaluation, vehicle data and power electronics. I enjoy working across these areas, understanding not just how a technology works, but how it can be applied to solve meaningful problems.",
    "For me, building a good product means bringing together sound engineering, practical thinking and a clear understanding of what users actually need.",
  ],
  work: { label: "Explore my work", href: "/work" } satisfies TextLink,
  blogs: { label: "Read the blogs", href: "/blogs" } satisfies TextLink,
  connect: { label: "Connect with me", href: "#contact" } satisfies TextLink,
};

/** The strip under the first screen. */
export const practice: { title: string; areas: TextLink[] } = {
  title: "Areas of practice",
  areas: [
    { label: "AI product management", href: "/experience/mindsyncx-cognisun" },
    { label: "Generative AI", href: "/work#ai" },
    { label: "Machine learning and vision", href: "/work#ml" },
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
      slug: "actionbridge",
      field: "AI & agents",
      tags: ["Flagship project", "Browser automation"],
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
  text: "My career has moved between hardware, research, machine learning, and AI products. The common thread is owning the detail as well as the outcome.",
  work: { name: "Experience", text: "From the lab to the release." },
  school: { name: "Education", text: "From power electronics to computer engineering." },
  more: { label: "Open the dossier and PDFs", href: "/dossier" },
};

/** The end of the home page and of the list of projects. */
export const contact = {
  title: "Let’s discuss AI, engineering and",
  accent: "research.",
  text: [
    "I enjoy connecting with people working on AI products, applied machine learning, intelligent engineering systems and emerging research opportunities.",
    "Whether the discussion is about developing an AI product, solving a challenging engineering problem, collaborating on research or exploring doctoral opportunities, I would be happy to connect.",
  ],
  button: "Email Prarthana",
};
