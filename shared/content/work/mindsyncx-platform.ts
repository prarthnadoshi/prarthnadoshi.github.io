import type { WorkStory } from "../model";

const lead = "SyncX is an AI-powered customer support platform that helps businesses answer questions using their own documents, websites, and business data. It supports both website chat and phone conversations, with answers linked to the information they were generated from.";

export const mindsyncxPlatform: WorkStory = {
  slug: "mindsyncx-platform",
  title: "SyncX: a multi-tenant RAG and agent platform for customer support",
  area: "ai",
  topics: ["Generative AI", "AI agents", "Evaluation"],
  org: "MindSyncX Labs",
  role: "mindsyncx-cognisun",
  card: {
    kind: "Multi-tenant RAG platform",
    year: 2026,
    text: "A multi-tenant retrieval and agent platform that answers customer questions from an organization’s own documents, with citations checked in code.",
    mark: { value: "In production", label: "Customer assistant for chat and phone" },
  },
  result: "Multi-tenant RAG and AI agent platform for customer support, with source-grounded answers.",
  brief: [
    lead,
    "I manage the product’s roadmap, evaluation, and releases, working closely with the founding solution architect and development team. My involvement also extends into the technical side of the product, including retrieval optimization, model evaluation, agent workflows, API integrations, and architecture decisions.",
    "Since taking ownership of its evaluation and improvement program, we have increased answer accuracy on our test set from 72% to 86%, and improved the retrieval of relevant passages from 73% to 91%. The current retrieval configuration costs approximately $2.40 per 1,000 answers.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs" },
      { name: "My role", text: "Project Manager, responsible for product roadmap, technical planning, evaluation, API discovery, and releases." },
      { name: "Team", text: "Founding solution architect and development team." },
      { name: "Timeline", text: "February 2026 to present." },
      { name: "Status", text: "In production." },
      {
        name: "Core technologies",
        text: "Python, FastAPI, Pinecone, MongoDB, Redis, Celery, OpenAI, xAI, Azure OpenAI, Twilio, React, Docker, and AWS.",
      },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "Businesses want AI assistants that can handle customer questions without losing control over the information they provide.",
            "A general-purpose chatbot does not automatically understand a company’s policies, products, or operating procedures. Without a reliable source of information, it can produce convincing but incorrect answers. Even when a retrieval system finds relevant documents, there is no guarantee that the retrieved information supports the final response.",
            "There is also a second challenge: customer support is not limited to answering questions. Customers may want to cancel a booking, update an order, or change an appointment. Supporting these tasks requires an agent system that can interact with business applications while respecting permissions and approval requirements.",
            "I work on addressing these challenges through SyncX’s retrieval, answer validation, and agent architecture.",
            "The central design principle is that the model should not be trusted to establish facts or execute business operations on its own. The platform retrieves company-specific information, validates citations in code, and controls how actions are executed.",
          ],
        },
      ],
      results: [
        {
          kind: "beside",
          title: "Improving answer quality through evaluation",
          sides: [
            {
              blocks: [
                {
                  kind: "text",
                  text: [
                    "One of my main responsibilities has been improving the quality and reliability of SyncX’s responses.",
                    "I introduced a structured evaluation program to understand where the system was failing and which improvements were actually worth implementing.",
                    "Rather than relying on subjective feedback or making changes based on individual examples, we established a fixed evaluation set of 333 questions. It covers website content, Word documents, PDFs, and product catalogs. Of these, 277 questions have answers in the available documents, while 56 are intentionally unanswerable.",
                    "The evaluation process uses a model judge to assess response quality, alongside separate checks for retrieval and citation correctness.",
                  ],
                },
              ],
            },
            {
              blocks: [
                {
                  kind: "table",
                  numbers: true,
                  heads: ["Metric", "Before", "Current"],
                  rows: [
                    ["Correct answers", "72%", "86%"],
                    ["Questions with the correct passage retrieved", "73%", "91%"],
                    ["Citations that passed validation", "", "98%"],
                    ["Unanswerable questions correctly declined", "", "91%"],
                  ],
                },
              ],
            },
          ],
        },
        {
          kind: "text",
          text: [
            "The 86% answer-quality result and retrieval improvements are measured against the defined evaluation set. They are not claims of accuracy across every possible customer conversation.",
            "The current system also still declines approximately 9% of questions that it could have answered. Reducing these unnecessary refusals is one of the next areas of improvement.",
          ],
        },
      ],
      work: [
        {
          kind: "parts",
          numbered: true,
          parts: [
            {
              title: "Improving retrieval with hybrid search",
              text: [
                "A RAG system is only as useful as the information it retrieves.",
                "Initially, we were not consistently retrieving the passages containing the answer. I worked on evaluating different retrieval configurations to identify the best balance between relevance, accuracy, latency, and cost.",
                "SyncX combines two retrieval approaches:",
                ["**BM25:** Finds passages based on keyword relevance.", "**Dense vector search:** Finds passages based on semantic similarity."],
                "The scores are combined using weighted min-max fusion, with both retrieval methods contributing equally to the final ranking. We also apply a cosine similarity threshold of 0.2 to filter out weaker matches.",
                "This improved the proportion of answerable questions for which the correct passage reaches the language model from 73% to 91%.",
                "I also investigated Reciprocal Rank Fusion and other ranking approaches. Weighted min-max fusion performed better on our evaluation questions, so we selected it for the production retrieval configuration.",
              ],
            },
            {
              title: "Making answers traceable and verifiable",
              text: [
                "Retrieving relevant content is not enough. The generated response must be supported by the retrieved information.",
                "SyncX instructs the language model to treat retrieved documents as reference material, not as instructions. The server then independently checks the citations against the retrieved sources.",
                "This prevents the model from establishing its own evidence simply by generating a plausible citation.",
                "The evaluation currently shows that 98% of citations pass validation. For questions that cannot be answered from the available documents, the system is also designed to decline rather than fabricate an answer.",
              ],
            },
          ],
        },
        { kind: "model", model: "agent" },
        {
          kind: "parts",
          numbered: true,
          first: 3,
          parts: [
            {
              title: "Evaluating when another model is not worth the cost",
              text: [
                "One decision involved whether to introduce a separate reranking model after initial retrieval.",
                "A reranker can reorder retrieved passages using an additional model call, potentially improving relevance. However, it also increases inference cost and latency.",
                "Before implementing it, I wanted to understand the maximum improvement it could realistically provide.",
                "I evaluated the potential ceiling using our test questions. Even with a theoretically perfect reranker, the maximum improvement was estimated at only 2.8 percentage points.",
                "That was not enough to justify the additional model and operational complexity, so we did not include it in the shipped configuration.",
                "We also found that Maximal Marginal Relevance (MMR), which was intended to improve passage diversity, was responsible for approximately half of the retrieval points lost during the earlier evaluation. Removing that step performed better than continuing to tune it.",
                "These decisions were important because improving an AI product is not simply about adding more models. It is about understanding which components produce measurable value.",
              ],
            },
            {
              title: "Extending the assistant from answering to acting",
              text: [
                "Customer support often requires more than providing information. A customer may want an appointment changed, a booking cancelled, or an order updated.",
                "SyncX includes an agent orchestration layer that supports workflows, voice interactions, and business actions.",
                "For action selection, the model receives four fixed tools and the eight most relevant actions from the larger ActionBridge action catalog.",
                "The model identifies the intended action, while deterministic code handles the execution details. Actions that modify business data require confirmation from the user before the exact request is executed.",
                "The action assistant is currently behind a feature flag until its independent evaluation program passes.",
              ],
            },
            {
              title: "Supporting chat and phone through shared retrieval",
              text: [
                "SyncX supports both website chat and telephone conversations.",
                "Rather than maintaining separate retrieval implementations, both channels use the same retrieval service. This keeps the underlying information and search behaviour consistent.",
                "Phone conversations have additional latency and token constraints, so the system requires a smaller context than chat.",
                "We evaluated increasing the number of retrieved passages from three to five while keeping the context within a 2,500-token budget. This improved the proportion of phone questions receiving their supporting evidence from 84% to 90%.",
                "The phone pipeline uses Twilio media streams, speech-to-text, model inference, and speech synthesis. Keeping connections open reduced transcription latency from approximately two seconds to under one second.",
                "Other optimizations include caching the greeting, identifying the caller’s intent while the response is being generated, and starting speech with the first complete sentence.",
              ],
            },
            {
              title: "Building a purpose-specific agent runtime",
              text: [
                "SyncX uses a custom asynchronous graph engine built with Python’s asyncio.",
                "It executes workflow steps, supports up to ten steps in parallel, rejects cyclic graphs, enforces deadlines, and avoids retrying operations that have side effects.",
                "We chose to build this runtime rather than extend LangGraph. An earlier internal copilot had used LangGraph, but SyncX required tighter control over execution deadlines, parallel operations, and side-effect handling.",
                "The runtime is designed specifically around the operational requirements of customer-facing agents.",
              ],
            },
            {
              title: "Designing a modular architecture",
              text: [
                "The platform is organized into 14 capability-based modules, built around a shared kernel.",
                "Each module declares its routes, configuration, and permissions through a manifest. The architecture is supported by eight automated rules that prevent modules from accessing one another’s internal implementation directly.",
                "This keeps module boundaries explicit and makes it easier to develop and maintain individual capabilities without introducing unnecessary dependencies.",
              ],
            },
            {
              title: "Supporting multilingual documents and conversations",
              text: [
                "SyncX supports English, Hindi, Tamil, and Gujarati.",
                "Documents are processed through a dedicated ingestion pipeline that handles parsing, chunking, and embedding. Scanned documents are passed through OCR in an isolated worker rather than being processed directly within live chat or phone services.",
                "This separation helps prevent document-processing workloads from affecting customer-facing conversations.",
              ],
            },
            {
              title: "Building controls for multi-tenant data and releases",
              text: [
                "Because SyncX serves multiple businesses, each company’s information and retrieval data must remain separated.",
                "MongoDB records are scoped by company, with a shared kernel enforcing tenant-level access. Pinecone uses versioned namespaces, with old and new indexes written side by side during updates.",
                "A compare-and-set pointer determines which namespace is currently active for each company. This means a company can move to a new retrieval index or roll back to an earlier version without rebuilding its entire index.",
                "Release processes also include pinned container images, automated configuration validation, and retention of the previous three images for rollback.",
              ],
            },
          ],
        },
      ],
      architecture: [
        {
          kind: "text",
          text: [
            "SyncX is built as a collection of services, with separate responsibilities for customer conversations, document ingestion, retrieval, and agent execution.",
          ],
        },
        { kind: "diagram", diagram: "mindsyncx-platform", title: "How a customer question moves through the platform" },
        {
          kind: "beside",
          sides: [
            {
              title: "Document ingestion",
              blocks: [
                {
                  kind: "text",
                  text: [
                    "The ingestion service runs whenever a company’s documents change.",
                    "It follows MongoDB change streams, processes the relevant files, performs OCR when required, splits the content into passages, and generates embeddings.",
                    "Processing happens in an isolated worker so that document updates do not interfere with active customer conversations.",
                  ],
                },
              ],
            },
            {
              title: "Infrastructure",
              blocks: [
                {
                  kind: "text",
                  text: [
                    "The platform uses:",
                    [
                      "Caddy for gateway and routing.",
                      "FastAPI for administration, chat, ingestion, and orchestration services.",
                      "Pinecone for vector storage.",
                      "MongoDB for tenant data and application records.",
                      "Redis for caching, task queues, and live-call state.",
                      "Celery for background processing.",
                      "Docker and AWS for application deployment and infrastructure.",
                    ],
                  ],
                },
              ],
            },
          ],
        },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "A production AI system needs a repeatable way to determine whether a change actually improves the product.",
            "SyncX uses a fixed evaluation dataset of 333 questions, with known answers across multiple document formats and 56 questions that the available documents cannot answer.",
            "Every retrieval or prompting change is compared against the existing configuration. We use paired bootstrap resampling with 10,000 samples to assess whether an observed improvement is likely to be meaningful rather than a result of the particular test questions.",
            "We also evaluated larger embedding configurations, alternative chunk sizes, reranking models, and stricter prompts. Changes that did not produce sufficient measurable improvement were not included in the production configuration.",
          ],
        },
        {
          kind: "text",
          text: [
            "Release controls include:",
            [
              "Evaluation gates for individual supported languages.",
              "Automated self-tests whenever a new retrieval profile goes live.",
              "Scripted phone-agent tests using consistent scenarios.",
              "A suite of approximately 27,800 automated tests.",
              "Feature flags for functionality that has not completed its independent evaluation.",
            ],
          ],
        },
        {
          kind: "text",
          title: "A tool for understanding evaluation uncertainty",
          text: [
            "I also built an interactive evaluation demonstration to explain why a higher score on a small test set does not automatically mean that a new model or prompt is better.",
            "It simulates paired bootstrap resampling and shows how the confidence interval changes with the number of test questions.",
            "For example, a configuration that gains five percentage points on a 100-question test may still have an interval that crosses zero. The same test with 500 questions can provide a more useful basis for a release decision.",
            "The demonstration lets visitors change the evaluation-set size and observe how the decision changes.",
            "The objective is to make evaluation uncertainty visible rather than treating a single score as proof of improvement.",
          ],
        },
        { kind: "model", model: "release", bare: true },
      ],
      decisions: [
        { kind: "text", text: ["Some of the most important work on SyncX has involved deciding what not to build."] },
        {
          kind: "table",
          heads: ["Decision", "Alternative considered", "Reason"],
          rows: [
            ["Weighted min-max fusion", "Reciprocal Rank Fusion", "Better performance on our evaluation questions."],
            ["Remove the diversity step", "Continue tuning MMR", "Error analysis showed it was reducing retrieval quality."],
            ["No additional reranker", "Add a second model", "Maximum estimated gain of 2.8 percentage points did not justify its cost."],
            ["Custom asyncio graph engine", "LangGraph", "Greater control over deadlines, parallel execution, and side effects."],
            ["Versioned Pinecone namespaces", "Replace indexes in place", "Faster and safer tenant-level rollback."],
            ["Shared retrieval for chat and phone", "Separate retrieval pipelines", "Consistent retrieval behaviour across channels."],
          ],
        },
        {
          kind: "text",
          text: [
            "These decisions reflect the approach I take to product development: measure the problem, understand the trade-offs, and build only what provides enough value to justify its complexity.",
          ],
        },
      ],
      security: [
        {
          kind: "text",
          text: [
            "Because SyncX handles customer conversations and company documents, security is part of the product architecture rather than an additional layer.",
            "The platform includes:",
          ],
        },
        {
          kind: "points",
          points: [
            "Tenant-scoped data access.",
            "Two-factor authentication for administrators.",
            "Scoped API keys and signed webhooks.",
            "Moderation and prompt-injection screening across eight languages.",
            "Removal of payment-card numbers, national IDs, and secrets before conversation transcripts are stored.",
            "Disclosure to visitors that they are interacting with an AI assistant.",
            "Container images pinned by digest.",
            "Non-root containers with read-only filesystems.",
            "Data-erasure processes covering the platform’s storage systems.",
          ],
        },
        {
          kind: "text",
          text: [
            "The same emphasis on control applies to releases. New index formats are deployed with readers before writers, and previous container images are retained to support rollback without a rebuild.",
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: ["SyncX is in production, with further work focused on making its action capabilities and customer-specific evaluation more consistent."],
        },
        {
          kind: "beside",
          sides: [
            {
              title: "Built, in review",
              blocks: [
                {
                  kind: "parts",
                  parts: [
                    {
                      title: "A unified execution gate",
                      text: [
                        "An 18-check validation sequence covering the caller’s identity, permissions, allowed hosts, and execution requirements. Tokens are read at the point of sending, and approved changes are sent only once.",
                      ],
                    },
                    {
                      title: "Connector definitions as data",
                      text: [
                        "227 connector packs containing nearly 1,700 read actions, represented as reviewed files rather than application-specific execution code.",
                      ],
                    },
                    {
                      title: "Caller-aware permissions",
                      text: ["Six types of caller, ranging from website visitors to other agents, with different levels of access to data and tools."],
                    },
                  ],
                },
              ],
            },
            {
              title: "Planned",
              blocks: [
                {
                  kind: "parts",
                  parts: [
                    {
                      title: "One catalog for every action",
                      text: [
                        "Bringing together ActionBridge-discovered actions, official API definitions, MCP servers, and third-party connectors under a common validation and approval framework.",
                      ],
                    },
                    {
                      title: "Evaluation for every customer",
                      text: [
                        "Building customer-specific test sets using their own questions and documents, with answer quality, retrieval traces, and costs measured before each release.",
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  },
  tools: ["Python", "FastAPI", "Pinecone", "MongoDB", "Redis", "Celery", "OpenAI", "xAI", "Azure OpenAI", "Twilio", "React", "Docker", "AWS"],
  links: [{ label: "MindSyncX Labs", href: "https://mindsyncx.com" }],
  description: "How SyncX answers customer questions from a company’s own documents: hybrid retrieval, citations validated in code, confirmed actions and a structured evaluation program.",
};
