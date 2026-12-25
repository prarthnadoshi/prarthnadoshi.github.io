import type { WorkStory } from "../model";

export const hospitalityCrm: WorkStory = {
  slug: "hospitality-crm",
  title: "Travel CRM: multi-role trip engine with web and field-sales apps",
  area: "ai",
  topics: ["Product delivery", "Workflow automation"],
  org: "MindSyncX Labs and Cognisun",
  role: "mindsyncx-cognisun",
  card: {
    kind: "Client product delivery",
    year: 2026,
    text: "A travel CRM product taken from client requirements through implementation to a production release.",
    mark: { value: "In production", label: "One system for six roles in the office and in the field" },
  },
  result: "One system that carries a trip from the first inquiry to the final bill, for six roles in the office and in the field. The client reviewed the full product less than five months after the first build.",
  brief: [
    "A travel sale passes through many hands: a field executive quotes it, a manager approves the discount, reservations book it, finance collects and the front office delivers. When each keeps their own record, the customer hears five versions of the trip.",
    "I lead the team that built a single system for all of them, from the client’s first demo through requirements, planning and review. I also set up the web codebase and run the CI, the infrastructure and the database migration.",
  ],
  facts: { role: "Project manager: requirements, plan, CI, infrastructure, migration", team: "Web, backend and mobile developers, a QA engineer and a designer", period: "Mar 2026 to present", status: "In production" },
  tech: [
    { name: "A trip is a state machine", text: "One function may change a trip’s status, and a database trigger rejects every other attempt. Each change is stored as an event with its own key, so a request sent twice applies once." },
    { name: "Reactions after the save", text: "Once a change is committed, the system quotes new legs, confirms a trip when every leg is booked and unwinds bookings when it is canceled. A reaction that fails is recorded for repair." },
    { name: "Changing databases without a rewrite", text: "A compatibility layer reproduces the old client’s interface over plain PostgreSQL, so about 1,800 calls moved to Azure without a change." },
    { name: "Contracts a machine can check", text: "A verifier compares each module’s written contract with foreign keys, API routes and buttons on screen, and fails the pipeline when they disagree." },
    { name: "Made for the field", text: "The phone app holds changes made offline, checks each punch by face and location, and reads business cards in three languages through our business-card reader." },
  ],
  results: [
    { value: "< 5 months", label: "from first build to full client review", context: "Web app, field-sales app and backend on the test server.", evidence: ["E-MSXB-012", "E-MSXB-027", "E-MSXB-048"] },
    { value: "6", label: "roles in one system", context: "Managers, reservations, finance, front office, field sales and administrators, with approval routes between them.", evidence: ["E-MSXB-059", "E-MSXB-035"] },
    { value: "1,800", label: "database calls moved unchanged", context: "Through the compatibility layer, with every table matched against the old setup.", evidence: ["E-MSXB-024", "E-MSXB-026"] },
  ],
  decisions: [
    { chose: "A compatibility layer over PostgreSQL", over: "hosting the old vendor’s stack ourselves", because: "Existing code runs as it is, and there is one less platform to operate." },
    { chose: "One backend for web and mobile", over: "two copies that had begun to drift", because: "Every fix and every migration now lands once." },
    { chose: "Workflows the sales desk already knew", over: "a cleaner design of our own", because: "People adopt a new system faster when the steps are familiar and the waiting is gone." },
  ],
  tested: [
    "Unit, contract and verifier suites as a gate in front of the main branch.",
    "A parity probe that compared every table on the new database with the old one.",
    "Test-case workbooks run by the QA engineer, with failed cases turned into developer tasks automatically.",
    "A client review on the acceptance server, whose requests were each checked against the code before they were planned.",
  ],
  notes: [
    { heading: "Applications", points: [
      "A React web app for the office and an Expo app for the field share one FastAPI backend.",
      "Six roles share about 60 permissions. Small discounts need no approval, larger ones go up the reporting chain, and a hard cap applies to all.",
      "Customers accept a proposal through a public link, and executives can also send it as a PDF or on WhatsApp.",
    ] },
    { heading: "Automation", points: [
      "A scheduler runs check-ins, payment and proposal follow-ups, expiry checks and a nightly audit.",
      "Workers elect one of their number to run it, so each job happens once.",
    ] },
    { heading: "Migration and releases", points: [
      "Sign-in, storage and database can each be switched back on their own while the move is under way.",
      "Development and test databases run on Azure Database for PostgreSQL, and production follows after an explicit approval.",
      "Phone releases go out through fastlane, in stages.",
    ] },
  ],
  questions: [
    "Which follow-ups should the system send by itself, and which need a person’s judgment?",
    "Can prices be suggested from past trips without hiding why a price was chosen?",
  ],
  tools: ["Python", "FastAPI", "PostgreSQL", "Azure", "React", "TypeScript", "Expo", "GitLab CI", "Docker", "fastlane"],
  links: [{ label: "Product page", href: "https://atithione.com" }],
  description: "A CRM that carries a trip from inquiry to final bill: an event-based state machine, web and field apps, and a database move with no rewrite.",
};
