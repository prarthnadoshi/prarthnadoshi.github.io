import type { WorkStory } from "../model";

export const documentAi: WorkStory = {
  slug: "document-ai",
  title: "Business-card reader: multilingual document AI for CRM",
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
  result: "Turns a photo of a business card into a clean contact record, in English, Hindi and Gujarati. It leaves a field empty when it cannot read it, and it invented nothing in any release test.",
  brief: [
    "Field sales teams collect cards in three scripts. A model that reads English well can still copy native script into the wrong field, and a guessed phone number does more harm than an empty one.",
    "Before anything was built, I ran a benchmark of four ways to read a card on accuracy, invented values, speed and cost. The results chose the model and set the floors every release had to clear.",
  ],
  facts: { role: "Project manager: benchmark, model choice, accuracy floors", team: "A mobile developer on the sales app and me", period: "Jun 2026 to Oct 2026", status: "In production" },
  tech: [
    { name: "Four pipelines, one scorer", text: "Four pairings of OCR and model read the same labeled cards with one prompt, one schema and one scorer, so the pipeline was the only thing that differed." },
    { name: "Photo and text together", text: "Three OCR passes run in parallel, one per language. The model then reads the photo and the OCR text at temperature 0 under a strict JSON schema." },
    { name: "The script problem", text: "Given OCR text alone, the model scored 99.5% on English and 67.9% on Hindi and Gujarati. Showing it the photo too, with a repair pass for script in the wrong field, brought that to 96.4%." },
    { name: "Nothing invented", text: "Each value is validated against the card before it leaves the service, and an unreadable field stays empty." },
    { name: "Busy is an answer", text: "Every request waits for an OCR slot. When none is free, the service says so, because an overloaded OCR step returns empty text that looks like a blank card." },
  ],
  diagram: "document-ai",
  results: [
    { value: "98%", label: "of fields read correctly", context: "On the main fields of seven labeled cards, two of them in Hindi or Gujarati, read in three release runs.", evidence: ["E-MSXB-108", "E-MSXB-107"] },
    { value: "96%", label: "on Hindi and Gujarati", context: "The same model scored 68% when it was given OCR text alone.", evidence: ["E-MSXB-108", "E-MSXB-101", "E-MSXB-107"] },
    { value: "0", label: "invented values", context: "In every release run.", evidence: ["E-MSXB-108", "E-MSXB-107", "E-MSXB-105"] },
  ],
  decisions: [
    { chose: "gpt-4.1-mini", over: "the more accurate grok-4.3", because: "Reading the photo alone, it came within about a point of the best score with no invented values, five times faster and at a sixth of the cost." },
    { chose: "OCR text plus the photo", over: "the photo alone", because: "The two together cleared every accuracy floor, and either one can catch what the other misses." },
    { chose: "Never storing the photo", over: "keeping it to improve the model", because: "A business card is personal data that belongs to someone who never agreed to be in a training set." },
  ],
  tested: [
    "Seven real cards in three scripts, each read three times by all four pipelines: 84 scored runs over 14 fields.",
    "Release floors of 97% on main fields, 95% on Hindi and Gujarati and on held-out cards, and zero invented values.",
    "A change that could move accuracy shipped only if no floor dropped. One rule for re-reading digits was rejected because it made other fields worse.",
    "The scorer from the benchmark became the release gate, so the two numbers always mean the same thing.",
    "Contract tests on the API, a load test and a clean security scan of the image.",
  ],
  notes: [
    { heading: "Benchmark", points: [
      "Five of the cards were in English and two in Hindi or Gujarati.",
      "OCR with grok-4.3 read 98.3% of fields at 15.6 seconds and $4.15 per 1,000 cards.",
      "The photo alone with gpt-4.1-mini read 97.3% at 2.8 seconds and $0.71 per 1,000 cards.",
      "The photo alone with gpt-4o-mini came last at 89.8%, with 10 invented values.",
    ] },
    { heading: "Service", points: [
      "A FastAPI app in a container on Azure Container Apps, because the OCR engine is a native program.",
      "The prompt is pinned by a hash test, and each of its extra rules fixes a measured failure.",
      "The median answer takes about 4.5 seconds, and 95% arrive within 7.",
      "API keys are stored as hashes, and each tenant has a rate limit and a monthly quota.",
    ] },
    { heading: "Infrastructure", points: [
      "Bicep templates define the container app, managed identity, key vault, database and an alert on daily model cost.",
      "The image runs without root, is pinned by digest and passes a vulnerability scan.",
    ] },
  ],
  questions: [
    "How many labeled cards does it take to trust a one-point difference between two models?",
    "Can the model say which field it is unsure of, so a person checks one field and not the whole card?",
    "How far does this carry over to scripts the benchmark never saw?",
  ],
  tools: ["Python", "FastAPI", "Azure OpenAI", "Tesseract", "Azure Container Apps", "Bicep", "PostgreSQL", "OpenTelemetry", "GitHub Actions"],
  description: "Business cards to contact records in English, Hindi and Gujarati: a four-pipeline benchmark, strict schemas and no invented values.",
};
