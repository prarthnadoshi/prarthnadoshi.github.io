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
export const glance: { name: string; text?: string; items?: string[]; links?: TextLink[] }[] = [
  { name: "Current role", text: "Project Manager, AI Products at MindSyncX Labs and Cognisun, February 2026 to present." },
  { name: "Experience", text: "AI product management, data science, machine learning research, autonomous vehicle development and industrial power electronics." },
  { name: "Location", text: "Ahmedabad, Gujarat, India." },
  {
    name: "Selected achievements",
    items: [
      "Designed and built ActionBridge, a system that discovers web application functionality and converts it into verified actions for AI agents.",
      "Improved SyncX’s answer accuracy from 72% to 86% through structured evaluation and model improvement.",
      "Led eight AI and software products, with five reaching production.",
      "Processed 59 billion connected-vehicle GPS points into 121 million research-ready trips at Virginia Tech.",
    ],
  },
  { name: "Education", items: ["MS in Computer Engineering, Virginia Tech, GPA 3.96/4.00.", "BE in Power Electronics, Vishwakarma Government Engineering College, CGPA 8.47/10."] },
  { name: "Research and publications", text: "Two research papers published at IEEE ITSC 2025.", links: ieeePages },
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
