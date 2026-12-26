import type { WorkStory } from "../model";

export const om365: WorkStory = {
  slug: "om365",
  title: "OM365: multi-tenant business operations platform",
  area: "ai",
  topics: ["Product delivery", "Computer vision"],
  org: "Cognisun",
  role: "mindsyncx-cognisun",
  card: {
    kind: "Business operations platform",
    year: 2026,
    text: "A multi-tenant platform that runs a company’s projects, tasks, communication, attendance, leave and payroll in one place, rebuilt while the old system stayed live.",
    mark: { value: "5 organizations", label: "Moved to the new platform in one cutover" },
  },
  result: "Multi-tenant business operations platform that connects projects, tasks, attendance, leave and payroll.",
  brief: [
    "A unified platform for HR, attendance, payroll, projects and workforce operations, rebuilt while the previous system remained live.",
    "Led the rebuild of OM365, coordinating approximately ten people across backend, web and mobile development.",
    "Managed delivery planning, module acceptance, migration strategy and production cutover.",
    "Personally developed the face-attendance service while preserving compatibility with the existing mobile application.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Cognisun" },
      { name: "My role", text: "Project Manager; also developed the face-attendance service" },
      { name: "Team", text: "Approximately ten people across backend, web, and mobile development" },
      { name: "Timeline", text: "June 2026 to present" },
      { name: "Status", text: "In production across five organizations" },
      { name: "Technologies", text: "Python, Flask, MySQL 8, React, TypeScript, dlib, Celery, GitLab CI, Docker, AWS, Flutter" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "The existing platform served five organizations and had to remain operational during development.",
            "Replacing the backend, database and web application could not disrupt employees’ daily attendance and HR workflows.",
            "The existing mobile app also needed to continue working without forcing every employee to install a replacement.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "**5 organizations migrated** in a single rehearsed cutover.",
            "Rebuilt in approximately **3 months**.",
            "Coordinated a core team of approximately **10 people**.",
            "**No mobile app update required** for the attendance-backend transition.",
            "Restored and tested production data containing millions of records.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Rebuilt the platform across projects, tasks, HR, leave, attendance, timesheets, payroll and administration.",
            "Developed face attendance using dlib encodings, with face matching, geofence and shift-rule validation.",
            "Preserved the old mobile API response contract so the existing application could continue using the new backend.",
            "Centralized attendance rules in a shared, versioned library used by both the main API and face-attendance service.",
            "Implemented transactional-outbox notifications for application, email, WhatsApp and push channels.",
            "Coordinated the migration through parallel development, data comparison, rehearsal and planned cutover.",
        ]] },
      ],
      architecture: [
        { kind: "diagram", diagram: "om365" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Each module had an acceptance checklist and evidence pack before sign-off.",
            "Replayed attendance events through the API and face service to verify consistent outcomes.",
            "Tested database migrations and rollbacks in dry-run environments.",
            "Compared old and new database tables and restored production data before cutover.",
            "Ran shift rules in advisory mode before enforcing them organization by organization.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Rebuilt the platform in parallel and migrated through one planned cutover instead of maintaining two competing business-rule systems.",
            "Preserved the mobile API contract to avoid disrupting employees.",
            "Used one shared attendance rule engine to prevent inconsistent calculations.",
            "Required evidence-based module acceptance rather than relying on development completion alone.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Organization context is derived from signed tokens, not company identifiers supplied by the client.",
            "Role-based permissions control access across organizations and departments.",
            "Attendance requests use short-lived signed tokens and rate limits.",
            "Nightly database backups and a rehearsed full restore support recovery.",
            "The previous database remained available as a rollback option after cutover.",
        ]] },
      ],
    },
  },
  tools: ["Python", "Flask", "MySQL 8", "React", "TypeScript", "dlib", "Celery", "GitLab CI", "Docker", "AWS", "Flutter"],
  links: [{ label: "OM365", href: "https://om365app.com" }],
  description: "A business operations platform for projects, people, attendance and payroll, rebuilt beside the live one: five organizations moved in one cutover.",
};
