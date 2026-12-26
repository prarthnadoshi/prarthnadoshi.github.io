import type { WorkStory } from "../model";

const lead = "A voice AI system that handles incoming clinic calls, verifies callers, schedules appointments, processes refill requests, and transfers calls to clinic staff when human assistance is needed.";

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
    lead,
    "The system was designed around the realities of healthcare phone conversations: callers may interrupt, background noise can affect speech recognition, and some requests require immediate human attention. Rather than relying on the language model to manage every decision, we built a streaming voice pipeline with safety checks and execution controls implemented in code.",
    "I managed vendor selection, requirements gathering, the pilot, acceptance testing, and the handover process with the clinic. I worked with the development team and designer to take the system from initial planning to a pilot on the clinic’s phone line.",
    "The pilot handled 412 calls using test patient records, with 39 calls transferred to clinic staff. A review of 136 calls showed that every emergency was escalated and every clinical question was declined by the agent.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs" },
      {
        name: "My role",
        text: "Project Manager, responsible for vendor evaluation, requirements, delivery planning, pilot coordination, acceptance testing, and handover.",
      },
      { name: "Team", text: "One developer, one designer, and me." },
      { name: "Timeline", text: "July 2026 to November 2026." },
      { name: "Status", text: "Pilot completed; acceptance testing in progress." },
      { name: "Technologies", text: "Python, FastAPI, Twilio, Deepgram, xAI, Claude Haiku, Inworld, PostgreSQL, Redis, React, and Docker." },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "A voice assistant has very different requirements from a text-based chatbot.",
            "A caller expects a natural conversation. They may change their mind halfway through a sentence, speak over the assistant, provide information in an unexpected order, or call from a noisy environment. A delay that might be acceptable in a chat interface can make a phone conversation feel broken.",
            "Healthcare adds another layer of responsibility. An appointment assistant must distinguish administrative requests from clinical questions and emergencies. It must also ensure that actions are performed for the correct caller and that uncertain situations are escalated appropriately.",
            "We needed a system that could manage the conversation in real time without allowing a language model to make decisions that should be governed by explicit rules.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { value: "412", label: "Calls answered", evidence: ["E-MSXP-017"] },
            { value: "136", label: "Calls individually reviewed", evidence: ["E-MSXP-019"] },
            { value: "39", label: "Calls transferred to staff", evidence: ["E-MSXP-017"] },
            { before: "Under", value: "60 ms", label: "Scenario routing time", evidence: ["E-MSXP-012"] },
            { before: "Approximately", value: "$0.02/minute", label: "Voice pipeline cost", evidence: ["E-MSXP-010"] },
            { value: "132", label: "Acceptance checks passed" },
          ],
        },
        {
          kind: "text",
          text: [
            "The pilot ran on the clinic’s production phone line but used test patient records. These results therefore demonstrate the system’s behaviour in the pilot environment, not autonomous handling of live clinical care.",
          ],
        },
      ],
      work: [
        {
          kind: "text",
          title: "How we built it",
          text: [
            "The voice system uses a streaming pipeline that connects speech recognition, language-model processing, and speech synthesis.",
            "Twilio handles the phone connection and streams incoming audio to the backend. Deepgram transcribes speech as it arrives. A clinic service checks each turn for emergencies and clinical questions, verifies caller context, and identifies the appropriate call scenario.",
            "A locally hosted embedding router selects from 37 predefined scenarios. The selected scenario determines which instructions and tools the language model can access.",
            "The model generates the response, and Inworld converts the text into speech. Audio is streamed back to the caller without waiting for the complete response to finish.",
            "The architecture also supports fallback models and a rule-based execution path for specific administrative workflows.",
          ],
        },
        {
          kind: "parts",
          title: "Technical highlights",
          numbered: true,
          parts: [
            {
              title: "Safety checks before language-model processing",
              text: [
                "Emergency detection and clinical-question screening run in application code on every turn, before the model receives the request.",
                "The model is not responsible for deciding whether a clinical question is safe to answer. The system either follows the permitted administrative workflow or transfers the caller to staff.",
                "The model also receives only the tools associated with the selected scenario, rather than unrestricted access to all available operations.",
              ],
            },
            {
              title: "Scenario routing in under 60 milliseconds",
              text: [
                "The system supports 37 predefined call scenarios.",
                "I worked with the team on the decision to use local embedding-based classification rather than asking a language model to determine the caller’s intent on every turn.",
                "Model-based routing had introduced approximately two seconds of additional silence. The embedding router reduced this to under 60 milliseconds and made scenario selection easier to reproduce during testing.",
              ],
            },
            {
              title: "Handling interruptions naturally",
              text: [
                "The system needs to recognize when a caller has started speaking while the assistant is responding.",
                "We implemented a two-stage interruption mechanism. After approximately 500 milliseconds of caller speech, the agent pauses. Once the system detects two words, it treats the interruption as an intentional change in the conversation and gives the caller the floor.",
                "If the interruption turns out to be background noise, the agent can resume.",
                "The conversation memory is also adjusted to reflect what the caller actually heard, rather than retaining unfinished speech as though it had been delivered.",
              ],
            },
            {
              title: "Streaming audio from beginning to end",
              text: [
                "Twilio streams audio in 20-millisecond frames. Deepgram processes incoming speech while the caller is still talking, and the speech-synthesis service begins generating audio as the response becomes available.",
                "The first sentence can be sent for synthesis once 12 characters are ready. Protected sentences, however, must be delivered in full.",
                "This reduces the time between understanding a request and responding to it.",
              ],
            },
            {
              title: "Multiple fallback paths",
              text: [
                "The system uses three levels of fallback.",
                "The primary language model handles normal conversation. If it becomes unavailable, a secondary model takes over. A rule-based engine provides another path for supported workflows, such as completing certain bookings or refill requests without depending on a language model.",
              ],
            },
            {
              title: "Reliable appointment booking",
              text: [
                "Appointment booking must handle concurrent requests correctly.",
                "The service acquires a write lock before reading the appointment diary, and a database uniqueness constraint protects the final appointment slot.",
                "This prevents two callers from booking the same slot at the same time.",
                "Refused or unsuccessful tool calls are also recorded in the audit log.",
              ],
            },
            {
              title: "Staff visibility and handover",
              text: [
                "A staff dashboard provides visibility into live transcripts, call transfers, bookings, refill requests, and call-level performance.",
                "Transfers are prioritized, and a call is handed to staff only after the assistant has stopped speaking.",
                "Each turn also records response-time measurements and estimated cost, making operational performance easier to monitor.",
              ],
              wide: true,
            },
          ],
        },
      ],
      architecture: [
        { kind: "text", text: ["The call passes through six main stages:"] },
        { kind: "diagram", diagram: "voice-agent" },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "The pilot ran on the clinic’s own phone line with test patient records.",
            "We reviewed 136 calls individually, categorizing their outcomes as delivered, incomplete, transferred to staff, stopped at identity verification, or failed verification.",
            "Other testing included:",
            [
              "Interruption scenarios based on two published test sets.",
              "Concurrent appointment requests attempting to reserve the same slot.",
              "Scripted calls after every deployment.",
              "An acceptance workbook with a repeatable script for every check.",
              "Deployment verification using image digests, health checks, and test calls.",
            ],
            "Of the 134 acceptance checks, 132 have passed, two remain to be run, and none has failed.",
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            [
              "Separate speech recognition, language model, and synthesis",
              "One speech-to-speech service",
              "Lower cost and greater control over each stage.",
            ],
            ["Safety rules in code", "Safety instructions in prompts", "Rules can be enforced and tested on every turn."],
            ["Local embedding router", "Language-model-based routing", "Reduced routing time from about two seconds to under 60 milliseconds."],
            [
              "A carrier with an appropriate healthcare agreement",
              "A carrier unwilling to sign a BAA",
              "Privacy and compliance requirements were part of vendor selection.",
            ],
          ],
        },
        {
          kind: "text",
          text: [
            "Before the build, I compared five phone carriers and six voice platforms. Vendor selection considered integration requirements, latency, pricing, and the clinic’s healthcare data-handling requirements.",
          ],
        },
      ],
      security: [
        {
          kind: "text",
          text: [
            "The voice engine and clinic service run as separate Docker Compose services, each with development and production configurations.",
            "Calls are not recorded, and transcripts are retained for 30 days. Call-duration and daily-spending limits are also enforced.",
            "Every turn records response timings and estimated cost so latency and usage can be reviewed at the call level.",
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "The pilot is complete, and acceptance testing is under way with the clinic. The two checks that remain come first, and the handover follows.",
          ],
        },
        {
          kind: "parts",
          parts: [
            {
              title: "Connection to the clinic’s records",
              text: [
                "The next planned stage links the agent to the clinic’s own record system, so that appointments and refill requests arrive where the staff already work.",
              ],
            },
            {
              title: "Outgoing calls",
              text: [
                "After that, the same voice pipeline is planned for calls the clinic makes, with the same safety checks on every turn.",
              ],
            },
          ],
        },
      ],
    },
  },
  tools: ["Python", "FastAPI", "Twilio", "Deepgram", "xAI", "Claude Haiku", "Inworld", "PostgreSQL", "Redis", "React", "Docker"],
  links: [{ label: "MindSyncX Labs", href: "https://mindsyncx.com" }],
  description: "A real-time AI phone receptionist for a clinic: streaming speech, sub-60 ms routing, safety checks in code and a reviewed pilot.",
};
