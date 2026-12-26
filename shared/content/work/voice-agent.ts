import type { WorkStory } from "../model";

export const voiceAgent: WorkStory = {
  slug: "voice-agent",
  title: "Clinic Voice Agent: a real-time AI phone receptionist for healthcare",
  area: "ai",
  topics: ["Generative AI", "AI agents", "Voice"],
  org: "MindSyncX Labs",
  role: "mindsyncx-cognisun",
  card: {
    kind: "Real-time voice AI",
    year: 2026,
    text: "A real-time phone receptionist for a healthcare clinic, designed to handle interruptions and keep critical safety logic outside the language model.",
    mark: { value: "Under 60 ms", label: "To route each turn of a call" },
  },
  result: "Real-time AI receptionist for healthcare applications with interruption handling and appointment workflows.",
  brief: [
    "A streaming voice assistant that handles administrative clinic calls, verifies callers and transfers sensitive or uncertain requests to staff.",
    "Led delivery of an AI phone receptionist for a healthcare clinic, from requirements and vendor selection through pilot coordination and acceptance testing.",
    "The assistant handles administrative requests such as appointments and refill workflows, while routing emergencies and clinical questions to staff.",
    "Worked with one developer and one designer to take the product from planning to a live-line pilot using test patient records.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs" },
      { name: "My role", text: "Project Manager, vendor evaluation, pilot coordination and acceptance testing" },
      { name: "Team", text: "One developer, one designer, and me" },
      { name: "Timeline", text: "July 2026 to November 2026" },
      { name: "Status", text: "Pilot completed; acceptance testing in progress" },
      { name: "Technologies", text: "Python, FastAPI, Twilio, Deepgram, xAI, Claude Haiku, Inworld, PostgreSQL, Redis, React, Docker" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "Phone conversations are less predictable than text conversations. Callers interrupt, change their requests and speak in noisy environments.",
            "Healthcare introduces additional requirements around caller verification, clinical boundaries and emergency escalation.",
            "The system needed to respond naturally without allowing a language model to make safety-critical decisions independently.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "**412 calls answered** during the pilot using test patient records.",
            "**136 calls reviewed individually**, with 39 transferred to clinic staff.",
            "Every emergency in the reviewed sample was escalated, and clinical questions were declined.",
            "Scenario routing completed in **under 60 ms**.",
            "**132 of 134 acceptance checks passed**, with two still pending.",
            "Voice pipeline cost was approximately **$0.02 per minute**.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Evaluated five phone carriers and six voice platforms based on integration, latency, cost and healthcare data-handling requirements.",
            "Built a streaming pipeline connecting Twilio, Deepgram, language-model processing and Inworld speech synthesis.",
            "Implemented local embedding-based routing across 37 predefined call scenarios, reducing routing time from approximately two seconds to under 60 ms.",
            "Added interruption detection so callers can speak naturally while the assistant is responding.",
            "Implemented primary, secondary and rule-based fallback paths for supported administrative workflows.",
            "Used database locks and uniqueness constraints to prevent two callers from booking the same appointment slot.",
        ]] },
      ],
      architecture: [
        { kind: "diagram", diagram: "voice-agent" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Reviewed 136 calls and categorized their outcomes.",
            "Tested interruptions, concurrent appointment requests and scripted call scenarios.",
            "Used repeatable acceptance scripts and deployment verification through health checks and test calls.",
            "Acceptance testing currently stands at 132 passed checks, two pending and none failed.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Chose separate speech recognition, language-model and synthesis services instead of one speech-to-speech provider.",
            "Placed emergency and clinical screening in application code rather than relying on prompt instructions.",
            "Used local scenario routing to reduce latency and make decisions easier to reproduce.",
            "Selected vendors based on healthcare requirements, not only voice quality or pricing.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "The model only receives tools associated with the selected call scenario.",
            "Clinical questions and emergencies are routed through predefined safety paths.",
            "Calls are not recorded; transcripts are retained for 30 days.",
            "Call-duration and daily-spending limits are enforced.",
            "Appointment operations are logged, and duplicate bookings are blocked at the database level.",
        ]] },
      ],
    },
  },
  tools: ["Python", "FastAPI", "Twilio", "Deepgram", "xAI", "Claude Haiku", "Inworld", "PostgreSQL", "Redis", "React", "Docker"],
  links: [{ label: "MindSyncX Labs", href: "https://mindsyncx.com" }],
  description: "A real-time AI phone receptionist for a clinic: streaming speech, sub-60 ms routing, safety checks in code and a reviewed pilot.",
};
