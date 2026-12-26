import type { WorkStory } from "../model";

export const workmate: WorkStory = {
  slug: "workmate",
  title: "Workmate: private document AI with cited answers, cloud or on-premises",
  area: "ai",
  topics: ["Generative AI", "AI agents", "Private AI"],
  org: "MindSyncX Labs",
  role: "mindsyncx-cognisun",
  card: {
    kind: "Private document AI",
    year: 2026,
    text: "A document assistant that searches across private files, answers with source references, and can run without an internet connection.",
    mark: { value: "Offline capable", label: "Designed for private files and local inference" },
  },
  result: "Private document AI for cloud and on-premises environments, combining document retrieval and structured database queries.",
  brief: [
    "A document assistant that searches private files, answers questions with citations and can run locally without an internet connection.",
    "Managed the delivery of a document assistant that answers questions across case files, PDFs and spreadsheets.",
    "Designed around two deployment needs: a hosted service on AWS and a private edition running entirely on a client’s machine.",
    "Owned requirements, delivery planning, evaluation and model selection.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs" },
      { name: "My role", text: "Project Manager, requirements, delivery planning, evaluation and model selection" },
      { name: "Team", text: "A solution architect, web developers and me" },
      { name: "Timeline", text: "April 2026 to November 2026" },
      { name: "Status", text: "Hosted and on-premises editions in production" },
      { name: "Technologies", text: "Python, FastAPI, Llama 3.1 8B, LanceDB, SQLite, sqlglot, faster-whisper, React, Docker, AWS" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "Some organizations cannot upload confidential documents to hosted AI services.",
            "Text retrieval is insufficient for spreadsheet questions that require totals, counts or other calculations.",
            "Local systems also need to be simple to install and operate, without requiring a dedicated database or background-service stack.",
            "Answers must show their sources so users can verify the information.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "**Zero cloud calls** from the on-premises edition.",
            "Both hosted and on-premises editions launched within **four months** of the first plan.",
            "Hosted model cost reached approximately **$0.001 per chat**, compared with $0.018 for the most expensive option evaluated.",
            "One agent interface supports **19 model providers**, including three local providers.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Built hybrid search combining keyword retrieval and vector search, with optional cross-encoder reranking.",
            "Converted spreadsheets into both searchable text and structured SQL tables.",
            "Restricted generated spreadsheet queries to read-only `SELECT` statements, with limits on execution time, rows and output size.",
            "Designed a model-independent tool protocol so hosted and local models can use the same agent loop.",
            "Kept the local deployment lightweight, using one FastAPI process with SQLite and LanceDB.",
            "Added local speech processing and audio summaries using faster-whisper.",
        ]] },
      ],
      architecture: [
        { kind: "diagram", diagram: "workmate" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Used fixed-seed question sets so different retrieval configurations could be compared consistently.",
            "Evaluated answer correctness, citation coverage and response time.",
            "Retrieval changes were tested behind feature flags before activation.",
            "Required three consecutive successful test runs before release.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Used SQL for numerical spreadsheet questions instead of relying only on text search.",
            "Chose a single-process architecture to reduce operational requirements for small deployments.",
            "Used a plain-text tool protocol instead of depending on one model provider’s function-calling format.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Each case has its own vector and spreadsheet tables to prevent cross-case retrieval.",
            "The on-premises edition makes no external model or embedding calls.",
            "Release manifests and licenses use Ed25519 signatures.",
            "Failed updates roll back automatically; backup, restore and support-bundle scripts are provided.",
        ]] },
      ],
    },
  },
  tools: ["Python", "FastAPI", "Llama 3.1 8B", "LanceDB", "SQLite", "sqlglot", "faster-whisper", "xAI", "React", "Docker", "GitHub Actions", "AWS Graviton"],
  links: [{ label: "MindSyncX Labs", href: "https://mindsyncx.com" }],
  description: "Private document AI that cites its sources and runs hosted or fully offline: local Llama, SQL for spreadsheets, signed releases.",
};
