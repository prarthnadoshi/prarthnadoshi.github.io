import type { WorkStory } from "../model";

const lead = "Most business applications were designed for people, not AI agents. They expose functionality through screens, forms, and workflows, while the APIs needed for automation may be unavailable, undocumented, or restricted.";

export const actionbridge: WorkStory = {
  slug: "actionbridge",
  title: "ActionBridge: turning existing web applications into verified actions for AI agents",
  area: "ai",
  topics: ["AI agents", "Reverse engineering", "Generative AI"],
  org: "MindSyncX Labs",
  role: "mindsyncx-cognisun",
  card: {
    kind: "Agent infrastructure",
    year: 2026,
    text: "A system that observes a web application, discovers the API behind its screens, and proves which operations an AI agent may safely use.",
    mark: { value: "One discovery run", label: "First application mapped without app-specific code" },
  },
  result: "Reverse engineering web applications into verified actions that AI agents can execute.",
  brief: [
    lead,
    "ActionBridge (Reverse Engineering of APIs) bridges that gap. Give it access to a test environment, and it explores the application through a real browser, observes the network requests behind user interactions, identifies reusable API operations, and converts them into documented actions that AI agents can execute.",
    "The result is an application-specific action catalog, backed by captured evidence, evaluated for reliability, and governed by explicit execution controls.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs" },
      { name: "My role", text: "Product design, architecture, and development, from application discovery to the execution engine." },
      { name: "Platform", text: "SyncX" },
      { name: "Status", text: "First application mapped; deployment controlled through a feature flag." },
      { name: "Core technologies", text: "Python, Playwright, mitmproxy, OpenAPI, FastAPI, Docker, Traefik, MongoDB, React, and JavaScript." },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "AI agents are becoming increasingly capable of understanding requests and planning tasks. However, actually carrying out those tasks inside existing business applications remains difficult.",
            "Consider a customer support system. An agent might need to reschedule an appointment, cancel a booking, or retrieve information about an order. The application may support all these operations through its interface, but not expose an API that an external agent can access.",
            "The conventional approach is to make an agent interact with the interface by clicking buttons, filling forms, and reading screens. This makes automation dependent on the application’s visual structure and can become unreliable when interfaces change.",
            "I wanted to explore a different approach: rather than asking an AI agent to operate the interface every time, could we discover the underlying operations once and turn them into structured, reusable actions?",
            "That became the foundation of ActionBridge.",
          ],
        },
      ],
      results: [
        {
          kind: "text",
          text: [
            "The first application was mapped in a single discovery run without writing application-specific code.",
          ],
        },
        {
          kind: "results",
          results: [
            {
              value: "244",
              label: "Discovered actions",
              context: "Actions were generated with their inputs, lookups, confirmation text, and associated API operations.",
              evidence: ["E-REA-001", "E-REA-002"],
            },
            {
              value: "Zero",
              label: "Invented values permitted",
              context: "The evaluation fails if a model invents even one value when working from the generated action pack.",
              evidence: ["E-REA-003"],
            },
            {
              before: "Approximately",
              value: "3,800",
              label: "Columns processed",
              context: "The data-processing pipeline converted raw application records into structured, readable tables without introducing invented, private, or empty values.",
              evidence: ["E-REA-004"],
            },
            {
              value: "5",
              label: "API patterns identified and 3 actions proven in the interactive demonstration",
              context: "The demonstration uses a fictional bike-rental application to show how captured requests become reusable operations.",
              evidence: ["E-REA-002"],
            },
          ],
        },
        { kind: "model", model: "discovery", id: "demonstration" },
      ],
      work: [
        {
          kind: "text",
          title: "How I approached the problem",
          text: [
            "I designed and built a system that observes how an application behaves during normal user interactions and uses that evidence to reconstruct its underlying API.",
            "ActionBridge works with test environments and accounts provided by the customer. It explores the application, records browser-to-server communication, identifies recurring request patterns, maps fields and identifiers, and produces an action catalog.",
            "Importantly, the process is not based on asking a language model to guess how an API should work. The underlying requests and field mappings must be supported by recorded evidence. Fixed validation rules determine whether an action is sufficiently proven to become available.",
          ],
        },
        { kind: "text", title: "How ActionBridge works", text: ["The system follows six stages, moving from application discovery to controlled execution."] },
        {
          kind: "steps",
          steps: [
            {
              title: "Discover the application across user roles",
              scene: "step-roles",
              text: [
                "ActionBridge starts by signing in to a test copy of the application using test accounts supplied by the customer.",
                "It explores the application separately for each available role. This matters because different users may have access to different screens, records, and operations.",
                "For example, a front-desk employee might be able to manage bookings and bikes, while a manager can also access reports and approve discounts.",
                "ActionBridge combines these permissions into a unified discovery plan. It also identifies workflows that span multiple roles, such as a request submitted by one user and approved by another.",
              ],
            },
            {
              title: "Capture the requests behind user interactions",
              scene: "step-capture",
              text: [
                "A recording proxy sits between the browser and the application server.",
                "Each discovery capture runs in its own browser session, with an independent screen and recording. As users interact with the application, ActionBridge records the completed HTTP requests.",
                "It filters out irrelevant traffic, such as fonts, analytics, and unrelated resources, while retaining the requests that provide evidence of application behaviour.",
                "Captures that stop unexpectedly still retain the evidence collected up to that point.",
                "This creates a record of what the application actually sends, rather than what we assume it sends.",
              ],
            },
            {
              title: "Identify API operations and reusable parameters",
              scene: "step-pattern",
              text: [
                "Once requests have been collected, ActionBridge compares them to identify recurring patterns.",
                "For example, moving two different bookings may generate:",
                ["`PATCH /bookings/7f21`", "`PATCH /bookings/9c02`"],
                "The changing identifier becomes a parameter, producing a reusable operation:",
                "`PATCH /bookings/{bookingId}`",
                "ActionBridge merges the captured requests and generates an OpenAPI 3.1 description. Each discovered operation retains references to the requests that support it.",
                "This provides both a reusable interface definition and traceability back to the application’s actual behaviour.",
              ],
            },
            {
              title: "Map fields and resolve identifiers using evidence",
              scene: "step-fields",
              text: [
                "Identifying an endpoint is only part of the problem. An agent also needs to know which screen fields correspond to which API parameters and where identifiers come from.",
                "ActionBridge addresses this through controlled field injection.",
                "It enters a unique tag alongside each field’s label into the application. When that value appears in a recorded request, the system can identify which screen field produced the corresponding API field.",
                "It applies a similar approach to identifiers.",
                "For example, the API may require a customer ID, while an agent receives a customer’s name. ActionBridge traces the identifier back to a read operation that returned it alongside the corresponding name.",
                "This creates evidence-backed mappings between human-readable values and the identifiers required by the application.",
                "An action that requires an identifier without a proven source remains unavailable.",
              ],
            },
            {
              title: "Evaluate the generated actions",
              scene: "step-exam",
              text: [
                "Once the action catalog is generated, ActionBridge subjects it to an evaluation process.",
                "A fresh model, without prior knowledge of the discovery process, receives only the generated action pack and a set of test requests.",
                "It must demonstrate that it can:",
                [
                  "Understand what the user is asking.",
                  "Select the appropriate action.",
                  "Supply the values supported by the application.",
                  "Produce the request the application would actually receive.",
                  "Avoid inventing values.",
                ],
                "The zero-invented-values requirement is particularly important. A response that sounds reasonable is not enough if its underlying request contains unsupported information.",
                "Actions that fail across three evaluation versions are removed from active use, with the failure reason recorded.",
              ],
            },
            {
              title: "Execute actions with human approval",
              scene: "step-act",
              text: [
                "Once an action has passed its checks, an AI agent can select it based on a user’s natural-language request.",
                "The model identifies the intended action and the values it understands. The execution engine, rather than the model, resolves the relevant records, retrieves the required identifiers, validates the inputs, and prepares the request.",
                "For actions that change application data, ActionBridge presents a confirmation card showing the exact operation and proposed change.",
                "The user must approve that specific request before it executes.",
                "A hash ties the approval to the exact request, preventing a general confirmation in a conversation from being treated as permission to execute a different operation.",
                "The request is sent through the user’s own browser session, preserving the application’s existing access permissions. ActionBridge does not retain application credentials on its side.",
              ],
            },
          ],
        },
      ],
      architecture: [
        {
          kind: "text",
          text: [
            "ActionBridge combines browser automation, traffic inspection, API reconstruction, data processing, and a controlled action-execution layer.",
          ],
        },
        { kind: "diagram", diagram: "actionbridge" },
        {
          kind: "parts",
          parts: [
            {
              title: "Application discovery and browser automation",
              text: ["Playwright drives Chromium to explore application screens and workflows using the access provided by the customer."],
            },
            {
              title: "Network capture",
              text: ["mitmproxy records browser-to-server traffic, while mitmproxy2swagger helps generate an initial API description."],
            },
            {
              title: "API generation and service layer",
              text: ["FastAPI manages the discovery service and the associated operations. OpenAPI 3.1 provides the format for the generated API descriptions."],
            },
            {
              title: "Isolated execution environments",
              text: ["Docker provides temporary, isolated environments for discovery runs. Traefik handles authentication in front of the live monitoring interface."],
            },
            {
              title: "Data and interface",
              text: ["MongoDB stores the discovery data and generated artifacts. React and JavaScript support the user-facing interface and interactive views."],
            },
          ],
        },
        {
          kind: "beside",
          sides: [
            {
              title: "Discovery environment limits",
              blocks: [
                {
                  kind: "text",
                  text: [
                    "Each run receives an isolated container and volume with 4 GB of memory, two CPUs, and a maximum of three browsers.",
                    "No more than three discovery runs execute simultaneously.",
                    "Browsers are restricted to the application’s approved hosts, its login page, and up to ten additional permitted hosts.",
                    "A discovery run can include up to 60 captures and remain active for up to 48 hours. Administrators can monitor the terminal and browsers live, and a stopped run can resume from its saved state.",
                  ],
                },
              ],
            },
            {
              title: "What a discovery run produces",
              blocks: [
                {
                  kind: "text",
                  text: [
                    "Each completed run generates:",
                    [
                      "An OpenAPI description.",
                      "A structured action catalog.",
                      "A discovery report.",
                      "An action pack for agent integration.",
                      "Documentation covering application screens, field mappings, and permissions.",
                    ],
                    "Each operation retains its supporting evidence, while action definitions maintain their own revisions and activation controls.",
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
            "ActionBridge uses a combination of deterministic checks and model-based evaluation.",
            "During discovery, read operations are executed against the application and compared with the structured data that a user would see.",
            "For generated actions, evaluation tests whether the selected operation and its parameters match the application’s observed behaviour.",
            "Model judgments can help assess evaluation results, but a model’s opinion alone cannot make an action available.",
            "Each action retains its supporting evidence, confidence information, and risk assessment. Actions that repeatedly fail are removed from active use, and publishing is blocked until the required validation checks pass.",
            "This keeps the distinction between discovered functionality, tested functionality, and approved functionality explicit.",
          ],
        },
      ],
      decisions: [
        {
          kind: "parts",
          parts: [
            {
              title: "Actions are data, not generated code",
              text: [
                "I chose to represent discovered functionality as structured action definitions rather than generating executable code for every application.",
                "A generated-code approach would introduce additional requirements around sandboxing, security, validation, and execution permissions.",
                "With structured action definitions, one execution engine can interpret actions across applications. New applications can be onboarded through discovery rather than requiring application-specific execution code.",
              ],
            },
            {
              title: "Retrieve the most relevant actions instead of exposing the entire catalog",
              text: [
                "The first application produced 244 actions, representing approximately 110,000 characters of action definitions.",
                "Passing the entire catalog to a model on every request would make action selection increasingly difficult and inefficient.",
                "ActionBridge therefore retrieves the eight most relevant actions for each request, allowing the model to work with a smaller, more focused set of choices.",
              ],
            },
            {
              title: "Separate planning from execution",
              text: [
                "The model decides what action the user is requesting. Deterministic code handles record lookup, identifier resolution, validation, request construction, and execution.",
                "This separation reduces the amount of responsibility placed on the model, particularly when an action can modify business data.",
              ],
            },
            {
              title: "Bind approval to the exact request",
              text: [
                "I chose a confirmation card linked to a request hash rather than relying on conversational confirmation.",
                "The approval is tied to the actual operation and its parameters. Editing the request requires a new confirmation.",
                "This creates a clear boundary between understanding a user’s intention and receiving permission to execute it.",
              ],
            },
          ],
        },
      ],
      security: [
        {
          kind: "text",
          text: [
            "An AI agent should not be the only component responsible for controlling its own actions. ActionBridge therefore implements operational safeguards in code.",
          ],
        },
        {
          kind: "table",
          heads: ["Operation", "Execution policy"],
          rows: [
            ["Explore a test environment", "Starts with administrator authorization and can then run autonomously."],
            ["Publish an action catalog", "Requires automated checks followed by administrator approval."],
            ["Read application data", "Runs within the user’s existing permissions and is audited."],
            ["Modify application data", "Requires confirmation of the exact proposed request."],
          ],
        },
        {
          kind: "text",
          text: [
            "Additional safeguards include:",
            [
              "Individual switches for every published action.",
              "Revision history and the ability to roll back to an earlier action pack.",
              "Automatic pausing of an action after five consecutive failures.",
              "A system-wide pause for write actions when at least 20% of requests fail within ten minutes.",
              "Per-user and per-hour execution limits.",
              "Automatic alerts when application scripts change across three separate visitors.",
              "Credential masking across plain text, URLs, forms, JSON, and HTML.",
              "Publishing checks that reject files containing unmasked credentials.",
            ],
            "Live checks for write operations are disabled by default. When enabled, they use a maximum of ten test records, which are created, read back, and deleted.",
          ],
        },
        {
          kind: "text",
          title: "An example of learning when to be too careful",
          text: [
            "During the first application discovery, ActionBridge successfully proved actions for reading a message thread and marking it as read. However, sending a message remained unavailable because the system could not establish a sufficiently reliable source for the required identifier.",
            "The restriction was correct in principle, but the evidence showed that an existing lookup could safely establish the same identifier in a specific context.",
            "I introduced a narrowly scoped exception: a lookup can now be considered proven when another action has already established the same list in the same location and request context.",
            "The exception does not apply to an action’s own unsupported claims, different lists, or arbitrary request-body values.",
            "This allowed six additional actions in the first action set to become eligible for human-controlled activation without weakening the broader validation rules.",
          ],
        },
        {
          kind: "changes",
          changes: [
            { name: "Read a message thread", before: "Proven", after: "Proven" },
            { name: "Mark it as read", before: "Proven", after: "Proven" },
            { name: "Send a message", before: "Unavailable", after: "Eligible for human-controlled activation" },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "The first application has been mapped, and the initial action catalog has been generated and evaluated. The integration remains behind a feature flag while the next stages of validation and deployment are completed.",
            "There are two areas I am particularly interested in extending.",
          ],
        },
        {
          kind: "parts",
          parts: [
            {
              title: "A unified action catalog",
              text: [
                "The longer-term direction is to bring different sources of application functionality into a single catalog. Actions discovered by ActionBridge could sit alongside official API documentation, MCP servers, and existing integrations, all governed by the same validation and execution controls.",
              ],
            },
            {
              title: "Actions beyond browser-based workflows",
              text: [
                "Another planned direction is to introduce signed execution tokens so that approved actions can also be triggered through channels such as phone-based agents and automated workflows, without depending on the user’s active browser.",
              ],
            },
          ],
        },
      ],
    },
  },
  tools: ["Python", "Playwright", "mitmproxy", "OpenAPI 3.1", "FastAPI", "Docker", "Traefik", "MongoDB", "React", "JavaScript"],
  links: [{ label: "SyncX platform", href: "/work/mindsyncx-platform" }],
  description: "How ActionBridge turns existing web applications into verified actions for AI agents, with evidence for every field and human approval.",
};
