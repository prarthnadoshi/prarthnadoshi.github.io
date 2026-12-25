import type { WorkStory } from "../model";

export const om365Hrms: WorkStory = {
  slug: "om365-hrms",
  title: "OM365: multi-tenant HR platform rebuild with face attendance",
  area: "ai",
  topics: ["Product delivery", "Computer vision"],
  org: "Cognisun",
  role: "mindsyncx-cognisun",
  card: {
    kind: "HR platform delivery",
    year: 2026,
    text: "A multi-tenant HR platform with face attendance, rebuilt beside the live one and taken into production without an app update.",
    mark: { value: "5 organizations", label: "Moved to the new platform in one cutover" },
  },
  result: "An HR platform rebuilt beside the live one in about three months. Five organizations moved across in one rehearsed cutover, and nobody had to update the app on their phone.",
  brief: [
    "People punch in every morning whether or not a rebuild is under way. The database, the web app and the attendance service all had to be replaced while the old platform kept running and the old phone app stayed in everyone’s pocket.",
    "I planned the build, led a team of about ten through it, set the bar each module had to clear and ran the cutover. I also built the face-attendance service.",
  ],
  facts: { role: "Project manager, and builder of the face-attendance service", team: "About ten: backend, web and mobile", period: "Jun 2026 to present", status: "In production" },
  tech: [
    { name: "A new service the old app understands", text: "I built a face-attendance service that answers in the old app’s format, byte for byte. Phones kept working through the change with no update." },
    { name: "Three checks on every punch", text: "The service compares the selfie with stored face encodings, the phone’s location with a geofence held on the server, and the time with the shift rules. Then it writes the punch." },
    { name: "One rule engine", text: "Shift rules live in a single versioned library that the API and the face service both call. The server decides and the apps display, so web and phone cannot disagree." },
    { name: "Rules replayed on every change", text: "A fixed set of punches with known outcomes runs through both services in CI. A guard fails the build if rule logic turns up anywhere else." },
    { name: "Tenant from the token", text: "Each request takes its organization from the signed token, never from a field a client could edit." },
    { name: "A cutover practiced first", text: "The move ran on a restored copy of production before it ran for real, off-peak, with the old database standing by for the way back." },
  ],
  results: [
    { value: "5", label: "organizations moved in one cutover", context: "Off-peak and in place, after a rehearsal on a copy of production.", evidence: ["E-MSXP-127", "E-MSXP-135"] },
    { value: "3 months", label: "from first build to go-live", context: "For the backend, the web app and face attendance, in parallel with the live platform.", evidence: ["E-MSXP-128", "E-MSXP-135"] },
    { value: "0", label: "app updates needed", context: "The new attendance service kept the old app’s contract.", evidence: ["E-MSXP-139"] },
  ],
  decisions: [
    { chose: "A parallel rebuild with one cutover", over: "replacing the platform screen by screen", because: "Two half-systems sharing one database would have needed every rule twice for months." },
    { chose: "Keeping the old mobile contract", over: "releasing a new app first", because: "A new app reaches people slowly, and attendance cannot wait for the last phone." },
    { chose: "Evidence before a module counts as done", over: "building across every module at once", because: "The decision to go live then rested on signed evidence and not on opinion." },
  ],
  tested: [
    "A certification gate for each module, with an evidence pack that I signed off.",
    "Known punches replayed through the API and the face service on every change.",
    "Each database change applied and rolled back in a dry run.",
    "Shift rules run in advisory mode for each organization, logging what they would block, before they were enforced.",
    "A restore test that rebuilt millions of rows from a backup.",
  ],
  notes: [
    { heading: "Platform", points: [
      "A Flask API over MySQL 8 with versioned stored procedures and additive-only migrations. The web app is React and TypeScript.",
      "Modules cover attendance, leave, tasks, an inbox, onboarding and a light CRM, across seven roles.",
      "Times are stored in UTC, and the logic keeps the shift day, the calendar day and the UTC date apart.",
    ] },
    { heading: "Face attendance", points: [
      "Each selfie becomes a 128-number encoding, and a distance below 0.45 is a match.",
      "Encodings are cached and encrypted, so a punch never re-reads every enrolled photo.",
      "Each punch carries a short-lived signed token, with limits per address, per person and per upload.",
    ] },
    { heading: "Notifications", points: [
      "The team built them on a transactional outbox, so an event is saved together with the data that caused it.",
      "A fan-out that can safely repeat sends 26 kinds of event by app, email, WhatsApp and push, with quiet hours and digests.",
    ] },
    { heading: "Delivery", points: [
      "GitLab pipelines run tests on a real database after the migrations, with static analysis, secret detection and dependency checks.",
      "Phone app releases go out in stages, starting with a tenth of users on Android.",
    ] },
  ],
  questions: [
    "How should a face threshold adapt to each phone, face and kind of light without letting anyone else in?",
    "When a rule changes, how do you show a payroll team exactly who is affected before it goes live?",
    "What should a person be able to see and contest when a machine decides they were late?",
  ],
  tools: ["Python", "Flask", "MySQL", "React", "TypeScript", "dlib", "Celery", "GitLab CI", "Docker", "AWS", "Flutter"],
  links: [{ label: "OM365", href: "https://om365app.com" }],
  description: "An HR platform rebuilt beside the live one in three months: five organizations moved in one cutover, with face attendance and no app update.",
};
