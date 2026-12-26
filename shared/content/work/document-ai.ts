import type { WorkStory } from "../model";

const lead = "A business-card reader that converts photographs of business cards into structured contact records, supporting English, Hindi, and Gujarati.";

export const documentAi: WorkStory = {
  slug: "document-ai",
  title: "Business Card Reader: multilingual document AI for CRM, with evidence-backed contact extraction",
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
    lead,
    "The service combines OCR with multimodal language-model processing to extract names, phone numbers, company details, and website information. Every extracted field is validated against the original card. When information is unclear or unreadable, the field is left empty rather than filled with a guessed value.",
    "I managed the evaluation program, benchmark design, model selection, and accuracy requirements for the production service. Before development was finalized, I compared four OCR and model configurations against the same labeled business cards. The benchmark results determined the selected model and established the accuracy thresholds used for subsequent releases.",
    "The service is now in production and integrated with the CRM and field-sales application.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs." },
      { name: "My role", text: "Project Manager, responsible for benchmark design, model selection, evaluation, and release accuracy thresholds." },
      { name: "Team", text: "One mobile developer from the sales application team and me." },
      { name: "Timeline", text: "June 2026 to October 2026." },
      { name: "Status", text: "In production." },
      {
        name: "Technologies",
        text: "Python, FastAPI, Azure OpenAI, Tesseract OCR, Azure Container Apps, Bicep, PostgreSQL, OpenTelemetry, and GitHub Actions.",
      },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "Field-sales teams frequently collect business cards during customer meetings, exhibitions, and other interactions.",
            "Manually entering contact details into a CRM takes time and creates opportunities for spelling errors, incorrect numbers, and inconsistent records.",
            "Automating the process introduces another challenge: business cards do not all follow the same language, layout, or visual structure.",
            "A system that performs well on English cards may struggle with Hindi or Gujarati. OCR can also produce incorrect characters, particularly when images are blurry or text uses a non-Latin script.",
            "Using an LLM to turn OCR output into structured data does not automatically solve the problem. A model may normalize a name incorrectly, place native-script text in the wrong field, or generate a phone number that never appeared on the card.",
            "For a contact-management system, an empty field is often more useful than an incorrect one.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { before: "Approximately", value: "98%", label: "Main-field accuracy", evidence: ["E-MSXB-108", "E-MSXB-107"] },
            { value: "96.4%", label: "Hindi and Gujarati accuracy", evidence: ["E-MSXB-108", "E-MSXB-107"] },
            { value: "67.9%", label: "Hindi and Gujarati accuracy using OCR text alone", evidence: ["E-MSXB-101"] },
            { value: "0", label: "Invented values during release testing", evidence: ["E-MSXB-108", "E-MSXB-107", "E-MSXB-105"] },
            { before: "Approximately", value: "4.5 seconds", label: "Median response time" },
            { before: "Under", value: "7 seconds", label: "95th-percentile response time" },
          ],
        },
        {
          kind: "text",
          text: [
            "The benchmark showed that combining the original photograph with OCR text was considerably more reliable for multilingual extraction than passing OCR text alone.",
          ],
        },
      ],
      work: [
        {
          kind: "text",
          title: "The approach: benchmark before choosing the model",
          text: [
            "Before selecting the production pipeline, I evaluated four combinations of OCR and language-model processing.",
            "Each configuration received the same labeled cards, used the same extraction prompt and JSON schema, and was evaluated using the same scoring process.",
            "The benchmark compared:",
            [
              "Field-level extraction accuracy.",
              "Performance across English, Hindi, and Gujarati.",
              "Invented or unsupported values.",
              "Processing time.",
              "Cost per 1,000 cards.",
            ],
            "This allowed us to compare the pipelines on consistent criteria instead of selecting a model based on a single demonstration.",
            "The results also helped establish the minimum accuracy requirements that subsequent releases had to maintain.",
          ],
        },
        {
          kind: "parts",
          title: "Technical highlights",
          numbered: true,
          parts: [
            {
              title: "Comparing four OCR and model configurations",
              text: [
                "I designed the benchmark to isolate the effect of the extraction pipeline.",
                "Four combinations were tested with the same prompt, output schema, labeled cards, and scoring rules.",
                "This ensured that differences in results were attributable to the OCR and model configuration rather than changing evaluation conditions.",
                "The best-performing configuration became the basis of the production implementation.",
              ],
            },
            {
              title: "Combining the original image with multilingual OCR",
              text: [
                "The production service performs three Tesseract OCR passes in parallel, one for each supported language.",
                "The extracted text is then combined with the original business-card photograph and passed to GPT-4.1-mini.",
                "The model operates at temperature zero and returns data using a strict JSON schema.",
                "The image provides visual information that may be lost during text extraction, while OCR provides an additional textual representation of the card.",
                "Together, they improve the model’s ability to identify fields and preserve the correct script.",
              ],
            },
            {
              title: "Solving the native-script extraction problem",
              text: [
                "One of the key findings from the benchmark was the difference between English and Indian-language card extraction.",
                "When the model relied on OCR text alone, accuracy for Hindi and Gujarati was only 67.9%, compared with 99.5% for English.",
                "Providing the original photograph alongside OCR text, and adding a repair pass for incorrect script assignments, improved Hindi and Gujarati accuracy to 96.4%.",
                "This was a substantial reason for choosing a multimodal approach rather than treating OCR output as the sole input.",
              ],
            },
            {
              title: "Preventing invented contact details",
              text: [
                "The system validates every extracted field against the original business card before returning the result.",
                "If a phone number cannot be read, it remains empty. The service does not attempt to complete missing digits or infer information from unrelated fields.",
                "This requirement became a hard release condition.",
                "The release tests require zero invented values, regardless of how well the model performs on the other fields.",
              ],
            },
            {
              title: "Handling OCR capacity explicitly",
              text: [
                "OCR processing can become a bottleneck when multiple requests arrive simultaneously.",
                "Rather than allowing an overloaded OCR process to return empty text that looks like a valid result, the service uses a controlled queue for OCR capacity.",
                "Each request waits up to 45 seconds for an available processing slot.",
                "If no slot becomes available, the service returns an explicit busy response.",
                "This distinguishes infrastructure limitations from genuine cases where a card contains unreadable information.",
              ],
            },
          ],
        },
        { kind: "text", title: "Model selection: accuracy, speed, and cost", text: ["The benchmark compared several approaches."] },
        {
          kind: "table",
          numbers: true,
          heads: ["Configuration", "Field accuracy", "Time", "Cost per 1,000 cards"],
          rows: [
            ["Grok-4.3 with OCR", "98.3%", "15.6 s", "$4.15"],
            ["GPT-4.1-mini using image", "97.3%", "2.8 s", "$0.71"],
            ["GPT-4o-mini using image", "89.8%", "", ""],
          ],
        },
        {
          kind: "text",
          text: [
            "The selected GPT-4.1-mini configuration performed close to the highest-scoring alternative while being approximately five times faster and costing around one-sixth as much.",
            "The combined OCR and image pipeline also addressed the native-script accuracy gap, making it the preferred production approach.",
          ],
        },
      ],
      architecture: [
        { kind: "text", text: ["The service follows a five-stage processing pipeline."] },
        { kind: "diagram", diagram: "document-ai" },
        {
          kind: "text",
          text: ["The service is deployed in Azure Container Apps because the OCR engine requires a native processing environment."],
        },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "The original benchmark used seven labeled cards across three scripts, with each of four pipelines tested three times.",
            "This produced 84 scored runs across 14 fields.",
            "The benchmark results became the basis of the production release gate.",
            "Minimum release thresholds were established at:",
            ["97% accuracy for main fields.", "95% accuracy for Hindi and Gujarati.", "95% accuracy on held-out cards.", "Zero invented values."],
            "Any change that could affect extraction accuracy had to pass these thresholds. A proposed rule to reread digits, for example, was rejected after it improved one part of the output while making other fields worse.",
            "The service also uses API contract tests, load testing, and image security scans.",
            "The prompt is pinned using a hash-based test, so unintended prompt changes can be identified during releases.",
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            ["GPT-4.1-mini", "More expensive Grok-4.3 configuration", "Strong accuracy with substantially lower latency and cost."],
            ["Original photograph plus OCR text", "Photograph alone", "Improved multilingual extraction."],
            [
              "Never store the photograph",
              "Retain cards for future model improvement",
              "Avoid unnecessary retention of personal contact information.",
            ],
            [
              "Explicit busy response",
              "Return empty OCR output when overloaded",
              "Prevents processing failures from appearing as valid blank cards.",
            ],
            ["Zero-invention release gate", "Average accuracy alone", "Prevents incorrect contact details from entering the CRM."],
          ],
        },
      ],
      security: [
        {
          kind: "beside",
          sides: [
            {
              title: "Privacy-first processing",
              blocks: [
                {
                  kind: "text",
                  text: [
                    "Business cards contain personal contact information, and the people represented on them may not have directly interacted with the application.",
                    "The service does not retain the original photograph. Once processing is complete, the system records a usage entry rather than storing the image.",
                    "The request credentials are validated using peppered hashes, with per-minute rate limits and monthly quotas applied to each tenant.",
                  ],
                },
              ],
            },
            {
              title: "Infrastructure and operations",
              blocks: [
                {
                  kind: "text",
                  text: [
                    "The service runs as a containerized FastAPI application on Azure Container Apps.",
                    "Bicep templates define the container application, managed identity, Key Vault, database, and model-cost alerts.",
                    "The container runs without root privileges and is pinned by image digest.",
                    "OpenTelemetry supports operational visibility, while GitHub Actions runs the automated checks required before deployment.",
                  ],
                },
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "The reader runs in production inside the CRM and the field-sales application.",
            "The next step is a larger labeled set, with more layouts in Hindi and Gujarati, so that each release is measured on a wider range of cards.",
            "Any new model has to pass the same benchmark and the same thresholds before it replaces the current one.",
          ],
        },
      ],
    },
  },
  tools: ["Python", "FastAPI", "Azure OpenAI", "Tesseract OCR", "Azure Container Apps", "Bicep", "PostgreSQL", "OpenTelemetry", "GitHub Actions"],
  description: "Business cards to contact records in English, Hindi and Gujarati: a four-pipeline benchmark, strict schemas and no invented values.",
};
