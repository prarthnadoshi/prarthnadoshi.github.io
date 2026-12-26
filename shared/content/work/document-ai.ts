import type { WorkStory } from "../model";

export const documentAi: WorkStory = {
  slug: "document-ai",
  title: "Business Card Reader: multilingual document AI for CRM",
  area: "ai",
  topics: ["Generative AI", "Computer vision", "Evaluation"],
  org: "MindSyncX Labs",
  role: "mindsyncx-cognisun",
  card: {
    kind: "AI product delivery",
    year: 2026,
    text: "An AI business-card reader moved through product definition and implementation to production.",
    mark: { value: "In production", label: "Cards in English, Hindi and Gujarati" },
  },
  result: "Multilingual document AI for extracting business card information in English, Hindi and Gujarati.",
  brief: [
    "An AI service that extracts contact details from business-card photographs in English, Hindi and Gujarati, with evidence checks against the original image.",
    "Led the evaluation and model-selection process for a multilingual business-card reader integrated with the CRM and field-sales application.",
    "The service extracts names, phone numbers, company details and websites from card photographs.",
    "Worked with a mobile developer to take the service through benchmarking, implementation and production release.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs" },
      { name: "My role", text: "Project Manager, benchmark design, model selection and release thresholds" },
      { name: "Team", text: "One mobile developer from the sales application team and me" },
      { name: "Timeline", text: "June 2026 to October 2026" },
      { name: "Status", text: "In production" },
      { name: "Technologies", text: "Python, FastAPI, Azure OpenAI, Tesseract OCR, Azure Container Apps, PostgreSQL, OpenTelemetry, GitHub Actions" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "Manually entering contact details from business cards takes time and introduces errors.",
            "Card layouts and scripts vary, and OCR can struggle with Hindi and Gujarati text.",
            "An AI model may misread, normalize or invent contact details.",
            "For CRM records, leaving an unreadable field empty is safer than inserting an incorrect value.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "Approximately **98% main-field accuracy** on the benchmark.",
            "**96.4% Hindi and Gujarati accuracy** using the combined image-and-OCR approach.",
            "OCR text alone achieved **67.9% accuracy** on Hindi and Gujarati cards.",
            "**Zero invented values** in the release evaluation.",
            "The benchmark compared four configurations using the same labeled cards and scoring rules.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Designed a benchmark comparing four OCR and model configurations on identical inputs.",
            "Combined the original card photograph with three parallel Tesseract OCR passes for English, Hindi and Gujarati.",
            "Used GPT-4.1-mini with a strict JSON schema to extract structured contact fields.",
            "Added a repair pass for incorrect script assignments.",
            "Validated every extracted field against the original card; unclear values are returned empty.",
            "Introduced controlled OCR queuing so processing overload returns an explicit busy response instead of a misleading blank result.",
        ]] },
      ],
      architecture: [
        { kind: "diagram", diagram: "document-ai" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "The initial benchmark used seven labeled cards across three scripts and four configurations, producing 84 scored runs.",
            "Release thresholds include 97% main-field accuracy, 95% Hindi and Gujarati accuracy, 95% held-out accuracy and zero invented values.",
            "API contract tests, load tests and container security checks run before deployment.",
            "The initial benchmark is a useful baseline; a larger and more diverse labeled set is the next validation requirement.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Selected GPT-4.1-mini for its balance of accuracy, speed and cost against the alternatives.",
            "Combined the original photograph with OCR instead of relying on OCR text alone.",
            "Chose to leave unsupported fields empty rather than infer missing contact information.",
            "Returned an explicit busy response when OCR capacity is unavailable.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Original business-card photographs are not retained after processing.",
            "Tenant credentials use peppered hashes, with rate limits and monthly quotas.",
            "Containers run without root privileges and are pinned by image digest.",
            "Release workflows use infrastructure templates, secret management and automated checks.",
        ]] },
      ],
    },
  },
  tools: ["Python", "FastAPI", "Azure OpenAI", "Tesseract OCR", "Azure Container Apps", "Bicep", "PostgreSQL", "OpenTelemetry", "GitHub Actions"],
  description: "Business cards to contact records in English, Hindi and Gujarati: a four-pipeline benchmark, strict schemas and no invented values.",
};
