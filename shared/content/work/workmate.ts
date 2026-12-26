import type { WorkStory } from "../model";

const lead = "Ask a question across a case’s files and get an answer that shows its sources. The same build runs on AWS or with no internet at all on a client’s own machine, and both editions went live within four months of the first plan.";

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
    lead,
    "Workmate keeps each case in its own stores, sends text questions to search and number questions to SQL, and cites what it used. I owned the requirements, the delivery plan, the evaluation and the choice of models.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs" },
      { name: "My role", text: "Project manager: requirements, delivery plan, evaluation, model choice" },
      { name: "Team", text: "A solution architect, web developers and me" },
      { name: "Timeline", text: "April 2026 to November 2026" },
      { name: "Status", text: "In production" },
      {
        name: "Technologies",
        text: "Python, FastAPI, Llama 3.1 8B, LanceDB, SQLite, sqlglot, faster-whisper, xAI, React, Docker, GitHub Actions and AWS Graviton",
      },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "Some documents may never leave the building. The people who work with them still want to ask questions across hundreds of pages, and across spreadsheets, where a text search cannot add up a column.",
            "A hosted assistant is no option for such files. A local one has to run on the client’s own machine, with nobody there to operate it.",
            "An answer nobody can check is of little use either, so each one has to show its sources.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            {
              value: "0",
              label: "Cloud calls in the on-premises edition",
              context: "The same build as the hosted service, with a local model and local embeddings.",
              evidence: ["E-MSXP-045", "E-MSXP-053", "E-MSXP-055", "E-MSXP-050"],
            },
            {
              value: "$0.001",
              label: "Model cost per chat",
              context: "With the hosted default model, against $0.018 for the costliest option we compared.",
              evidence: ["E-MSXP-052", "E-MSXP-050"],
            },
            {
              value: "< 4 months",
              label: "From first plan to launch",
              context: "For both editions, hosted on AWS and on-premises.",
              evidence: ["E-MSXP-043", "E-MSXP-044", "E-MSXP-053"],
            },
          ],
        },
      ],
      work: [
        {
          kind: "parts",
          numbered: true,
          parts: [
            {
              title: "Works with the cable unplugged",
              text: [
                "The on-premises edition answers with Llama 3.1 8B and local embeddings and makes no outside calls. Releases are signed, the installer verifies before it installs, and the license is checked offline.",
              ],
            },
            {
              title: "Number questions go to SQL",
              text: [
                "Spreadsheets become SQL tables as well as text. The agent may only write SELECT statements, which are parsed before they run and capped on time, rows and size.",
              ],
            },
            {
              title: "An agent loop any model can drive",
              text: [
                "Tools use a plain-text protocol, so the loop of up to five turns works with 19 model providers, three of them local. A fallback model stands behind the default.",
              ],
            },
            {
              title: "Nothing to operate",
              text: [
                "One FastAPI process serves the app and runs its background jobs. SQLite and LanceDB sit on one volume, with no database server, queue or cache to look after.",
              ],
            },
            {
              title: "Search in two passes",
              text: [
                "Keyword scoring and vector search run side by side, reciprocal rank fusion merges them, and an optional cross-encoder reranks what is left.",
              ],
            },
          ],
        },
        {
          kind: "parts",
          parts: [
            {
              title: "Ingestion and search",
              text: [
                [
                  "Text is split into chunks of 1,000 characters with 200 of overlap. Spreadsheet regions become sentences for search and real tables for queries.",
                  "Rank fusion uses k = 60, then a diversity step at λ 0.7 varies the passages.",
                  "Query decomposition and search with a drafted hypothetical answer are optional stages.",
                  "SQL queries stop at 5 seconds, 100 rows or 100 KB.",
                ],
              ],
            },
            {
              title: "Hosted edition",
              text: [
                [
                  "A two-core AWS Graviton server runs the whole product, with the app capped at 1.6 GB of memory.",
                  "Images are built for ARM, published under their commit hash and pulled by the server at release.",
                  "Spoken questions go through faster-whisper, and the product can also read a case out as an audio overview.",
                ],
              ],
            },
          ],
        },
      ],
      architecture: [{ kind: "diagram", diagram: "workmate" }],
      evaluation: [
        {
          kind: "points",
          points: [
            "Golden question sets drawn with a fixed seed, so two runs can be compared.",
            "An audit of correct answers, citations per answer and time per question, whose findings set the next round of work.",
            "Every change to retrieval behind a feature flag, and scored before it was switched on.",
            "Three identical green runs of the test suite before any release.",
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            [
              "SQL for spreadsheet questions",
              "Text search",
              "Search returns a few pieces of a table, so it cannot total a column or count its rows.",
            ],
            [
              "One process on one volume",
              "A queue, a cache and a database server",
              "The same product has to run on a small shared server and on a client’s own machine, with nobody there to operate it.",
            ],
            [
              "A plain-text tool protocol",
              "One vendor’s function calling",
              "A client who has to run a local model gets the same agent as one on the hosted service.",
            ],
          ],
        },
      ],
      security: [
        {
          kind: "parts",
          parts: [
            {
              title: "Every case apart",
              text: ["Each case has its own vector table and its own spreadsheet tables, so a question reads its own case and nothing else."],
            },
            {
              title: "On-premises edition",
              text: [
                [
                  "Ed25519 signatures cover the release manifest and the license, which is bound to the machine and guarded against a clock turned back.",
                  "Failed updates roll back on their own, and each schema change starts from a snapshot.",
                  "Scripts cover backup, restore and a support bundle a client can inspect before sending.",
                ],
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "Both editions are in production: the hosted service on AWS and the signed release for a client’s own machine.",
            "The next step is another round on the golden questions, so that the latest changes to retrieval are scored against the same baseline. What does not score better stays switched off.",
          ],
        },
      ],
    },
  },
  tools: ["Python", "FastAPI", "Llama 3.1 8B", "LanceDB", "SQLite", "sqlglot", "faster-whisper", "xAI", "React", "Docker", "GitHub Actions", "AWS Graviton"],
  links: [{ label: "MindSyncX Labs", href: "https://mindsyncx.com" }],
  description: "Private document AI that cites its sources and runs hosted or fully offline: local Llama, SQL for spreadsheets, signed releases.",
};
