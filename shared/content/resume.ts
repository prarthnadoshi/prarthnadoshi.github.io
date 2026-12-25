import type { Row } from "./model";

/**
 * The one-page résumé, word for word as in the PDF (source: resume/overleaf/site/resume-site.tex, outside this
 * repository), with date ranges written out. tests/check_site.py compares the two. The /resume page renders it.
 */
export interface ResumeRole {
  org: string;
  title: string;
  location: string;
  dates: string;
  /** The role page for this entry. */
  slug: string;
  bullets: string[];
}

/** What a reader with ten seconds needs, above the full page. */
export const glance: Row[] = [
  { name: "Now", text: "Project manager for AI products at MindSyncX Labs and Cognisun, since February 2026" },
  { name: "Before", text: "Data scientist at Datakalp, graduate research assistant at Virginia Tech, engineer in industrial power electronics" },
  { name: "Strongest work", text: "REA, which opens any web application to an AI agent, and SyncX, where live answers went from 72% correct to 86%" },
  { name: "Degrees", text: "MS in Computer Engineering from Virginia Tech, and a bachelor’s degree in Power Electronics" },
  { name: "Published", text: "Two papers at IEEE ITSC 2025, on connected-car trips and on road maps" },
  { name: "Based in", text: "Ahmedabad, India" },
];

export const resume = {
  headline: "AI/ML Project Manager",
  experience: [
    {
      org: "MindSyncX Labs & Cognisun Inc.",
      title: "Project Manager, AI Products",
      location: "Ahmedabad, India",
      dates: "February 2026 to present",
      slug: "mindsyncx-cognisun",
      bullets: [
        "Lead end-to-end delivery of 8 AI and SaaS products (GenAI assistants, voice AI, HR and CRM platforms, document AI), from pre-sales scoping and vendor selection to launch and support; 3 are in production.",
        "Designed and built REA, which reverse engineers any web application into a documented API and proven actions for AI agents: 244 actions from the first application, each change confirmed by a person before it runs.",
        "Raised the generative AI assistant’s live answer accuracy from 72% to 86% through structured evaluation and tuning.",
        "Managed an HR SaaS platform rebuild, live for 5 organizations in 3 months through one rehearsed switchover.",
        "Launched a private document AI product in two editions, AWS-hosted and fully offline, within 4 months of the first plan.",
        "Took a clinic’s AI phone receptionist from vendor selection to a 400+ call pilot on test patient records.",
        "Run DevOps on AWS and Azure: CI/CD pipelines, release approvals, rollback, monitoring and disaster recovery.",
      ],
    },
    {
      org: "Datakalp",
      title: "Data Scientist",
      location: "Bengaluru, India",
      dates: "August 2024 to January 2026",
      slug: "datakalp",
      bullets: [
        "Designed a two-stage pipeline (MobileNetV2, GRU) for real-time hand-washing step detection in the HAigenie app.",
        "Built the 780-video benchmark that ranked four model versions, and calibrated per-step confidence; the selected version reached an F1 score of 0.86 on its best step.",
      ],
    },
    {
      org: "Virginia Tech Transportation Institute",
      title: "Junior Data Scientist / Graduate Research Assistant",
      location: "Blacksburg, VA",
      dates: "August 2023 to August 2024",
      slug: "vtti",
      bullets: [
        "Built data pipelines (Python, Dask, DuckDB, SLURM, S3 object storage) that organized 59 billion GPS points from connected vehicles (121M trips) into analysis-ready trip records for transportation research.",
        "Created an interactive R Shiny web tool for exploring traffic trends in large transportation datasets.",
        "Co-authored an IEEE paper on matching state DOT roads to OpenStreetMap: 98% of 1.78M segments within 12 m.",
      ],
    },
    {
      org: "Hokie Electric Vehicle Team, Virginia Tech",
      title: "CAV Team Lead / Graduate Research Assistant",
      location: "Blacksburg, VA",
      dates: "August 2022 to July 2023",
      slug: "ecocar",
      bullets: [
        "Led a 10-member connected and automated vehicle team in the EcoCAR EV Challenge (sponsored by General Motors and the U.S. DOE), planning four driver-assistance features for a Cadillac LYRIQ.",
        "Fused camera, radar and lidar data in a Kalman-filter tracker in MATLAB; built a dSPACE RTMaps recording chain.",
        "As teaching assistant, trained new members through technical lectures in an independent study course.",
      ],
    },
    {
      org: "RAM Enterprise",
      title: "Research and Development Engineer",
      location: "Gujarat, India",
      dates: "June 2021 to June 2022",
      slug: "ram-enterprise",
      bullets: ["Programmed a dsPIC30F thyristor firing controller and wrote production tests for 1,200 V IGBT driver cards."],
    },
  ] satisfies ResumeRole[],
  skills: [
    { area: "Project Delivery", items: "Project Lifecycle, Roadmaps, Stakeholder Management, Vendor Evaluation, Agile, Risk Management" },
    { area: "Languages", items: "Python, SQL, C++, R, MATLAB, Bash" },
    { area: "Generative AI", items: "LLMs, AI Agents, Tool Calling, API Reverse Engineering, RAG, LLM Evaluation, Guardrails, Voice AI" },
    { area: "AI/ML", items: "Computer Vision, Scikit-learn, OpenCV, TensorFlow, Keras, PyTorch" },
    { area: "Tools/Platforms", items: "AWS, Azure, Docker, Kubernetes, CI/CD (GitLab, GitHub), Git, MySQL, PostgreSQL, MongoDB" },
  ],
  education: [
    { school: "Virginia Tech", degree: "Master of Science, Computer Engineering", gpa: "GPA: 3.96/4", location: "Blacksburg, VA", dates: "August 2022 to August 2024" },
    { school: "Vishwakarma Government Engineering College", degree: "Bachelor of Engineering, Power Electronics", gpa: "GPA: 8.47/10", location: "Gujarat, India", dates: "August 2017 to June 2021" },
  ],
  publications: [
    {
      authors: "G. Ali, N. Feierabend, P. Doshi, C. Winkowski, M. Fontaine",
      title: "Extracting Insights from Large-Scale Telematics Data for ITS Applications: Lessons and Recommendations",
      venue: "IEEE ITSC 2025",
    },
    {
      authors: "G. Ali, N. Feierabend, P. Doshi, W. Chung, S. Babiceanu, M. Fontaine",
      title: "Automated Route-based Conflation between Linear Referencing System Maps and OpenStreetMap Using Open-source Tools",
      venue: "IEEE ITSC 2025",
    },
  ],
};
