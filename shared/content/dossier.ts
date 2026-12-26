import type { Area, TextLink } from "./model";
import { ieeePages } from "./paper-pages";

/** Tools and methods of one kind. Every name has its icon in client/src/components/site/Toolkit.tsx. */
export interface ToolGroup {
  name: string;
  /** The field whose color the drawn icons take. Without one they take the color of links. */
  area?: Area;
  items: string[];
}

export const dossier = {
  label: "Executive dossier & downloads",
  title: "Résumé & academic CV",
  line: "AI/ML Project Manager | AI Product Development | Machine Learning",
  text: "My approach combines hands-on engineering with product ownership. I work closely with development teams, clients and stakeholders to turn complex requirements into practical, measurable and production-ready solutions.",
};

/** What a reader with ten seconds needs. */
export const glance: { name: string; items: { text: string; more?: string }[]; links?: TextLink[] }[] = [
  { name: "Current role", items: [{ text: "Project Manager, AI Products", more: "MindSyncX Labs and Cognisun, Ahmedabad, India" }, { text: "Eight AI and software products", more: "Five of them in production" }] },
  { name: "Experience", items: [{ text: "AI products and data science", more: "MindSyncX Labs, Cognisun and Datakalp" }, { text: "Vehicles and power electronics", more: "Virginia Tech and RAM Enterprise" }] },
  { name: "Education", items: [{ text: "MS in Computer Engineering", more: "Virginia Tech, GPA 3.96/4.00" }, { text: "BE in Power Electronics", more: "Vishwakarma Government Engineering College, CGPA 8.47/10" }] },
  { name: "Research", items: [{ text: "Two papers at IEEE ITSC 2025", more: "Connected-vehicle data and road matching, Virginia Tech" }], links: ieeePages },
];

/** The skills, by kind. */
export const skills: ToolGroup[] = [
  {
    name: "AI and Generative AI",
    area: "ai",
    items: ["Large Language Models (LLMs)", "Retrieval-Augmented Generation (RAG)", "AI Agents and Tool Calling", "API Reverse Engineering", "Browser Automation", "LLM Evaluation and Benchmarking", "Model Judging and Calibration", "Voice AI", "Guardrails and Human-in-the-Loop Workflows"],
  },
  { name: "Machine Learning and Computer Vision", area: "ml", items: ["Python", "PyTorch", "TensorFlow", "Keras", "scikit-learn", "OpenCV", "MobileNetV2", "GRU", "Vision Transformers", "Video Understanding", "Computer Vision", "Probability Calibration"] },
  { name: "Software Engineering and Data", area: "data", items: ["Python", "SQL", "C and C++", "R", "MATLAB", "Bash", "MySQL", "PostgreSQL", "MongoDB", "DuckDB", "Dask"] },
  { name: "Cloud and Infrastructure", items: ["AWS", "Microsoft Azure", "Docker", "Kubernetes", "Git", "GitLab CI/CD", "GitHub Actions", "Linux", "SLURM"] },
  {
    name: "Product and Project Management",
    items: ["AI Product Management", "Project Lifecycle Management", "Product Roadmaps", "Technical Requirements", "Stakeholder Management", "Client Communication", "Agile Development", "Vendor Evaluation", "Risk Management", "Resource Coordination", "Release Management", "Quality Assurance"],
  },
  { name: "Embedded Systems and Power Electronics", area: "power", items: ["Embedded C", "dsPIC Microcontrollers", "Digital Signal Processing", "CMSIS-DSP", "Altium Designer", "IGBT and MOSFET Drivers", "Thyristor Control", "PCB Design", "MATLAB and Simulink", "Power Converter Design"] },
];
