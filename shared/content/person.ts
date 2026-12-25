import type { TextLink } from "./model";

export const person = {
  name: "Prarthana Doshi",
  headline: "AI/ML Project Manager",
  location: "Ahmedabad, India",
  email: "prarthnadoshi@gmail.com",
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/prathana-doshi/" },
    { label: "GitHub", href: "https://github.com/prarthnadoshi" },
  ] satisfies TextLink[],
  description: "Prarthana Doshi leads AI products and builds agents that can run any web application, with a background in power electronics, vehicle data and ML.",
  /** One line for share cards and the plain-text map of the site. */
  line: "AI products from idea to production, with a background in power electronics, data and machine learning research.",
  knowsAbout: [
    "Generative AI",
    "AI agents",
    "Reverse engineering of web APIs",
    "Retrieval-augmented generation",
    "LLM evaluation",
    "Voice AI",
    "Computer vision",
    "Machine learning",
    "Data engineering",
    "Power electronics",
    "Multiphase buck converters",
    "Embedded firmware",
    "Digital signal processing",
    "Connected vehicle data",
    "Project management",
  ],
};

/** The downloadable documents, one per kind of reader. */
export const documents = {
  resume: { kind: "1-page PDF", name: "AI/ML project manager", label: "Résumé, AI/ML project manager (PDF)", short: "Résumé (PDF)", href: "/Prarthana-Doshi-Resume.pdf", note: "One page, for AI product and project roles" },
  power: { kind: "1-page PDF", name: "Power electronics & AI", label: "Résumé, power electronics and AI (PDF)", short: "Power electronics résumé (PDF)", href: "/Prarthana-Doshi-Resume-Power-Electronics-AI.pdf", note: "One page, for power electronics and embedded roles" },
  cv: { kind: "Full CV, PDF", name: "Academic CV", label: "Academic CV (PDF)", short: "Academic CV (PDF)", href: "/Prarthana-Doshi-Academic-CV.pdf", note: "For research groups and admission committees" },
};
