import type { WorkStory } from "../model";

export const voiceAgent: WorkStory = {
  slug: "voice-agent",
  title: "Clinic voice agent: real-time AI phone receptionist for healthcare",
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
  result: "Answers a clinic’s phone, verifies the caller, books appointments and takes refill requests. In the pilot it answered 412 calls on test patient records, with its safety rules enforced in code on every turn.",
  brief: [
    "A phone call is a hard place for a language model. Callers interrupt, lines are noisy, every second of silence is felt, and some of the people calling are unwell.",
    "We built a streaming chain of speech recognition, a guarded language model and speech synthesis, with the safety rules in code ahead of the model. I ran vendor selection, requirements, the pilot, acceptance testing and the handover to the clinic.",
  ],
  facts: { role: "Project manager: vendors, requirements, pilot, acceptance", team: "A developer, a designer and me", period: "Jul 2026 to Nov 2026", status: "Pilot done, in acceptance testing" },
  tech: [
    { name: "Safety before the model", text: "Emergency and clinical-question checks run in code on every turn. The model sees only the tools of the current scenario, bound to the caller the system has verified." },
    { name: "Routing in under 60 ms", text: "A local embedding model picks one of 37 call scenarios. Asking a language model to do the same took about 2 seconds of silence." },
    { name: "Interruptions in two phases", text: "The agent pauses after half a second of caller speech and gives way once it hears two words. If it was noise, it carries on. Its memory is trimmed to what the caller heard." },
    { name: "Streaming from end to end", text: "Audio arrives in 20 ms frames. Speech becomes text while the caller talks, and each sentence of the reply is spoken as soon as it is written." },
    { name: "Three layers of fallback", text: "If the first language model fails, a second takes over. Behind both, a rule-based engine can finish a booking or a refill with no model at all." },
    { name: "Transactions, not promises", text: "A booking takes the write lock before it reads the diary, and a unique constraint guards every slot, so two callers cannot take the same one. A refused tool call goes to the audit log." },
  ],
  diagram: "voice-agent",
  results: [
    { value: "412", label: "calls answered in the pilot", context: "On the clinic’s production line, against test patient records, with 39 handed to staff.", evidence: ["E-MSXP-017"] },
    { value: "136", label: "calls reviewed one by one", context: "Coded by outcome, also on test patient records. Every emergency was passed to staff and every clinical question was declined.", evidence: ["E-MSXP-019"] },
    { value: "$0.02", label: "per minute of conversation", context: "For recognition, model and voice together. Speech-to-speech services quoted $0.05 to $0.075.", evidence: ["E-MSXP-010"] },
    { value: "< 60 ms", label: "to route each turn", context: "With a local embedding router over 37 scenarios.", evidence: ["E-MSXP-012"] },
  ],
  decisions: [
    { chose: "A chain of separate speech and language models", over: "one speech-to-speech service", because: "It costs less than half as much per minute, and every stage can be checked, logged and replaced." },
    { chose: "Safety rules in code", over: "safety rules in the prompt", because: "A rule in code runs on every turn and can be tested. Each finding from the call review became a fix in code." },
    { chose: "A local embedding router", over: "asking the model what the caller wants", because: "Routing drops from about 2 seconds to under 60 ms, and the choice can be replayed." },
    { chose: "A carrier that signs for patient data", over: "one that would not", because: "I compared five phone carriers and six voice platforms before the build, and ruled out a carrier that would not sign a HIPAA business associate agreement." },
  ],
  tested: [
    "A pilot on the clinic’s own phone line, with test patient records behind it.",
    "A review of 136 calls, each coded as delivered, incomplete, handed to staff, stuck at identity or failed verification.",
    "Interruptions checked against two published sets of test scenarios, and bookings against two callers who ask for one slot at the same moment.",
    "An acceptance workbook in which every check comes with a script for repeating it. 132 checks have passed, two are still to run and none has failed.",
    "Scripted calls placed to the line after every deployment.",
  ],
  notes: [
    { heading: "Audio path", points: [
      "Twilio Media Streams carry each call as 8 kHz audio in 20 ms frames, with 20 calls at once on one server.",
      "Deepgram streams the transcript and ends a turn after 500 ms of silence. Its key terms come from the clinic’s own names, medicines and pharmacies.",
      "The first sentence goes to speech synthesis once it has 12 characters. Sentences marked as protected must be heard in full.",
      "If a pause turns out to be noise, the agent resumes after 900 ms.",
    ] },
    { heading: "Each turn", points: [
      "Checks run first, then the router picks a scenario, and the model gets that scenario’s playbook and its allowed tools out of 33.",
      "A question is asked at most twice, and the agent books only a time the caller named.",
      "Every message logs two timers and a running cost, so speed and cost are visible on each call.",
    ] },
    { heading: "Operations", points: [
      "Two services in Docker Compose, a voice engine and a clinic service, each with a development and a production stack.",
      "Deployments verify image digests and health before they place the test calls.",
      "Calls are not recorded and transcripts are kept for 30 days. Caps limit call length and daily spending.",
    ] },
  ],
  questions: [
    "How early can a system tell a pause from the end of a turn, across accents and bad lines?",
    "Where in the chain can the next half second before a reply be saved?",
    "How should an agent be scored on interruptions, where timing counts as much as words?",
    "How much of the safety case can be proved in code, and how much has to be estimated from calls?",
  ],
  tools: ["Python", "FastAPI", "Twilio", "Deepgram", "xAI", "Claude Haiku", "Inworld", "PostgreSQL", "Redis", "React", "Docker"],
  links: [{ label: "MindSyncX Labs", href: "https://mindsyncx.com" }],
  description: "A real-time AI phone receptionist for a clinic: streaming speech, sub-60 ms routing, safety checks in code and a reviewed pilot.",
};
