import type { Area, Row } from "./model";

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
};

/** What a reader with ten seconds needs. */
export const glance: Row[] = [
  { name: "Now", text: "Project manager for AI products at MindSyncX Labs and Cognisun, since February 2026" },
  { name: "Before", text: "Data scientist at Datakalp, graduate research assistant at Virginia Tech, engineer in industrial power electronics" },
  { name: "Strongest work", text: "REA, which opens any web application to an AI agent, and SyncX, where live answers went from 72% correct to 86%" },
  { name: "Degrees", text: "MS in Computer Engineering from Virginia Tech, and a bachelor’s degree in Power Electronics" },
  { name: "Published", text: "Two papers at IEEE ITSC 2025, on connected-car trips and on road maps" },
  { name: "Based in", text: "Ahmedabad, India" },
];

/** What each position came to, by the name of the position in its address. */
export const achievements: Record<string, string[]> = {
  "mindsyncx-cognisun": [
    "Lead eight AI and software products, from scope and vendor choice to release and support. Five are in production.",
    "Designed and built REA, which learned 244 actions from one web application in a single discovery, without code written for that application.",
    "Raised the share of SyncX answers judged correct from 72% to 86% with a fixed test set, model judges and significance tests.",
    "Moved five organizations to a rebuilt HR platform in one cutover, three months after development began.",
    "Took a clinic’s phone agent from a comparison of eleven voice vendors to a finished pilot on test patient records.",
    "Run CI/CD on GitLab and GitHub, the infrastructure on AWS and Azure, and backups proven by restoring them.",
  ],
  datakalp: [
    "Rebuilt the inference side of a two-stage video pipeline (MobileNetV2 and GRU), so that any model version runs through the same path.",
    "Built the benchmark of 780 labeled videos that ranked four model versions. The selected one reached an F1 score of 0.86 on its best step.",
    "Fine-tuned an MViT video transformer on about 12,300 clips to 84.6% accuracy on clips it had not seen.",
    "Wrote a streaming C library for ARM that computes 59 vibration features per channel, for watching the condition of machines.",
  ],
  vtti: [
    "Rebuilt 59 billion GPS points from connected cars into 121 million whole trips with Python, DuckDB, Dask and SLURM.",
    "Matched 96% of the trips to their roads on OpenStreetMap and checked all of them from end to end.",
    "Co-authored two IEEE ITSC papers, on telematics at scale and on linking the state’s road map to OpenStreetMap.",
    "Built an interactive R Shiny tool for exploring traffic trends in the data.",
  ],
  ecocar: [
    "Led 17 students in three groups: sensors, algorithms, and V2X with simulation.",
    "Specified four Level 2 driver-assistance features for an electric Cadillac LYRIQ, each with its sensors, speed range and operating conditions.",
    "Fused camera, radar and lidar data on highway drives in a multi-object tracker with a Kalman filter.",
    "Helped teach autonomous-vehicle technology in the 3-credit course that brings new members onto the team.",
  ],
  "ram-enterprise": [
    "Wrote dsPIC30F firmware that fires six thyristors in step with the grid and stops on six kinds of fault.",
    "Designed and revised PCBs in Altium Designer for IGBT and MOSFET driver cards.",
    "Wrote production tests for three cards, each climbing from low voltage to full line voltage.",
    "Designed the power stage of an 800 V pulsed supply in Simulink, from the rectifier to the load.",
  ],
};

/** The skills of the one-page résumé, by kind. tests/check_site.py compares them with the PDF. */
export const matrix: ToolGroup[] = [
  { name: "Project delivery", items: ["Project lifecycle", "Roadmaps", "Stakeholder management", "Vendor evaluation", "Agile", "Risk management"] },
  { name: "Languages", items: ["Python", "SQL", "C++", "R", "MATLAB", "Bash"] },
  { name: "Generative AI", area: "ai", items: ["LLMs", "AI agents", "Tool calling", "API reverse engineering", "RAG", "LLM evaluation", "Guardrails", "Voice AI"] },
  { name: "AI/ML", area: "ml", items: ["Computer vision", "scikit-learn", "OpenCV", "TensorFlow", "Keras", "PyTorch"] },
  { name: "Tools and platforms", items: ["AWS", "Azure", "Docker", "Kubernetes", "CI/CD (GitLab, GitHub)", "Git", "MySQL", "PostgreSQL", "MongoDB"] },
];
