import type { WorkStory } from "../model";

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
    "A customer-support platform that answers questions from company knowledge and supports controlled business actions through chat and voice.",
    "Manage the roadmap, technical planning, evaluation and releases of a multi-tenant AI platform for customer support.",
    "SyncX retrieves information from company documents and websites, generates cited responses, and supports agent workflows across website chat and phone calls.",
    "My technical involvement includes retrieval optimization, model evaluation, API integrations and architecture decisions.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs" },
      { name: "My role", text: "Project Manager, technical planning, evaluation and releases" },
      { name: "Team", text: "Founding solution architect and development team" },
      { name: "Timeline", text: "February 2026 to present" },
      { name: "Status", text: "In production" },
      { name: "Core technologies", text: "Python, FastAPI, Pinecone, MongoDB, Redis, Celery, OpenAI, Azure OpenAI, Twilio, React, Docker, AWS" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "General-purpose chatbots do not automatically understand a company’s policies, products or internal information.",
            "Retrieval alone does not guarantee that an answer is supported by the source material.",
            "Customer-support agents also need to handle actions such as appointment changes and booking cancellations without giving models unrestricted access to business systems.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "Improved correct answers on a fixed **333-question evaluation set from 72% to 92%**.",
            "Increased retrieval of the correct supporting passage from **73% to 91%**.",
            "**98% of citations passed validation** in the current evaluation.",
            "Correctly declined **91% of questions** that could not be answered from the available documents.",
            "Current retrieval configuration costs approximately **$2.40 per 1,000 answers**.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Improved retrieval using hybrid BM25 and dense-vector search, combined through weighted min-max score fusion.",
            "Evaluated alternative ranking approaches, including Reciprocal Rank Fusion and Maximal Marginal Relevance, against the same test questions.",
            "Added server-side citation checks so that a model cannot establish its own evidence simply by generating a plausible reference.",
            "Worked on an asynchronous agent runtime supporting parallel workflow steps, deadlines and safeguards against unsafe retries.",
            "Connected shared retrieval services to both chat and voice, while optimizing phone responses for latency and context limits.",
            "Organized the product into 14 capability-based modules with explicit interfaces and permissions.",
        ]] },
        { kind: "model", model: "agent" },
      ],
      architecture: [
        { kind: "diagram", diagram: "mindsyncx-platform", title: "How a customer question moves through the platform" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Established a fixed dataset of 333 questions, including 56 questions that are intentionally unanswerable.",
            "Used paired bootstrap resampling with 10,000 samples to assess whether improvements were meaningful.",
            "Release checks include language-specific evaluations, phone-agent tests and approximately 27,800 automated tests.",
            "Features that have not completed independent evaluation remain behind feature flags.",
        ]] },
        { kind: "model", model: "release" },
      ],
      decisions: [
        { kind: "text", text: [[
            "Selected weighted min-max fusion based on measured retrieval performance.",
            "Removed MMR after error analysis showed that it reduced retrieval quality.",
            "Did not add a separate reranking model because its estimated maximum gain of 2.8 percentage points did not justify the extra cost and complexity.",
            "Built a custom asyncio-based graph runtime to control deadlines, parallel operations and side effects.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Tenant-scoped data access across MongoDB and versioned Pinecone namespaces.",
            "Administrative two-factor authentication, scoped API keys and signed webhooks.",
            "Prompt-injection screening and moderation across eight languages.",
            "Sensitive information is removed from transcripts before storage.",
            "New retrieval indexes and container releases retain rollback options.",
        ]] },
      ],
    },
  },
  tools: ["Python", "FastAPI", "Pinecone", "MongoDB", "Redis", "Celery", "OpenAI", "xAI", "Azure OpenAI", "Twilio", "React", "Docker", "AWS"],
  links: [{ label: "MindSyncX Labs", href: "https://mindsyncx.com" }],
  description: "How SyncX answers customer questions from a company’s own documents: hybrid retrieval, citations validated in code, confirmed actions and a structured evaluation program.",
};
