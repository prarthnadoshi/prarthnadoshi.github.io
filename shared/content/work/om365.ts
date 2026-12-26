import type { WorkStory } from "../model";

const lead = "OM365 is a business operations platform that brings an organization’s people, projects, attendance, and payroll processes into one system. It supports multiple organizations, departments, sites, and user roles, with connected web and mobile applications.";

export const om365: WorkStory = {
  slug: "om365",
  title: "OM365: a multi-tenant business operations platform spanning HR, workforce management, payroll, and project delivery",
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
    lead,
    "The platform covers three broad areas: work management, people management, and payroll and administration. Teams can manage projects, tasks, communication, and reports alongside employee records, attendance, leave, timesheets, salary structures, and payroll information.",
    "I led the rebuild of OM365 at Cognisun, coordinating a team of approximately ten across backend, web, and mobile development. I owned the delivery plan, module-level acceptance requirements, migration planning, and production cutover. I also personally built the face-attendance service.",
    "The rebuild was completed in approximately three months while the existing platform continued operating. Five organizations were migrated in a single rehearsed cutover, and the new attendance service retained the existing mobile application’s API contract, so employees did not need to update their app.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Cognisun." },
      { name: "My role", text: "Project Manager and developer of the face-attendance service." },
      { name: "Team", text: "Approximately ten people across backend, web, and mobile development." },
      { name: "Timeline", text: "June 2026 to present." },
      { name: "Status", text: "In production." },
      { name: "Technologies", text: "Python, Flask, MySQL 8, React, TypeScript, dlib, Celery, GitLab CI, Docker, AWS, and Flutter." },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "The previous platform was already being used by five organizations. Replacing it was not simply a matter of building a new interface and transferring the database.",
            "The old system had to remain operational while the replacement was developed. The existing mobile application also had to continue working, because releasing an entirely new app before the migration would have created adoption and operational issues.",
            "We needed to replace the backend, web application, database structure, and attendance components without interrupting everyday operations.",
            "I planned the rebuild around a parallel development approach. The new system was developed and tested alongside the live platform, with module-level acceptance requirements and a migration rehearsal before production cutover.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { value: "5", label: "Organizations migrated", evidence: ["E-MSXP-127", "E-MSXP-135"] },
            { value: "3 months", label: "Approximate rebuild timeline", evidence: ["E-MSXP-128", "E-MSXP-135"] },
            { value: "10 people", label: "Core team" },
            { value: "0", label: "Mobile app updates required", evidence: ["E-MSXP-139"] },
            { value: "Millions of rows", label: "Database restore test" },
          ],
        },
      ],
      work: [
        {
          kind: "text",
          title: "The product",
          text: [
            "OM365 is designed to manage everyday organizational operations within a single platform rather than distributing them across separate HR, attendance, project-management, and payroll systems.",
            "Its functionality is organized into three main areas.",
          ],
        },
        {
          kind: "parts",
          numbered: true,
          parts: [
            {
              title: "Work management",
              text: ["The work-management module helps teams organize projects, assign responsibilities, communicate, and track progress."],
              inner: [
                {
                  title: "Projects",
                  text: ["Organizations can create projects with their own stages and task types, assign members, and monitor progress."],
                },
                {
                  title: "Tasks",
                  text: [
                    "Tasks support board and list views, subtasks, attachments, recurring assignments, and import and export. Teams can track task ownership, status, deadlines, and completion.",
                  ],
                },
                {
                  title: "Communication and collaboration",
                  text: ["The platform includes an inbox, direct messages, announcements, notifications, and team updates."],
                },
                {
                  title: "Oversight and reporting",
                  text: ["Managers can access project timelines, end-of-day reports, and dashboards to monitor team activity and project progress."],
                },
              ],
              wide: true,
            },
            {
              title: "People and HR management",
              text: ["The people-management module covers employee records and everyday workforce administration."],
              inner: [
                {
                  title: "Attendance",
                  text: [
                    "Employees can check in and out using face verification, with location validation, shift rules, overtime calculations, and attendance corrections.",
                  ],
                },
                {
                  title: "Leave management",
                  text: [
                    "The system supports different leave types, employee balances, approval workflows, work-from-home requests, and holiday calendars.",
                  ],
                },
                {
                  title: "Employee records",
                  text: ["Employee profiles, documents, assigned assets, onboarding, and offboarding are managed within the platform."],
                },
                { title: "Timesheets", text: ["Working hours can be tracked across employees, projects, and individual tasks."] },
              ],
              wide: true,
            },
            {
              title: "Payroll and administration",
              text: ["The payroll module handles salary configuration and employee payroll records."],
              inner: [
                {
                  title: "Salary configuration",
                  text: ["Organizations can configure allowances and deductions and preview net salary before processing."],
                },
                {
                  title: "Payroll records",
                  text: ["The platform supports payroll components and records covering PF, ESI, professional tax, TDS, payslips, and payroll history."],
                },
                {
                  title: "Access management",
                  text: ["Role-based permissions control access to different modules and operations, with optional two-step login."],
                },
                {
                  title: "Company administration",
                  text: ["Organizations can manage departments, locations, and multiple companies from a shared login."],
                },
              ],
              wide: true,
            },
          ],
        },
        {
          kind: "text",
          text: [
            "This broad scope was important to the rebuild because attendance, project allocation, timesheets, employee records, and payroll are interconnected. A change in one area can affect the information used elsewhere.",
          ],
        },
        {
          kind: "parts",
          title: "Technical highlights",
          numbered: true,
          parts: [
            {
              title: "Rebuilding the platform without replacing the mobile app",
              text: [
                "One of the main challenges was preserving compatibility with the existing mobile application.",
                "I built the face-attendance service to return responses in the format expected by the old app, byte for byte.",
                "This allowed us to replace the attendance backend without requiring users to download or configure a new mobile application.",
                "It also gave the team more flexibility during the migration because the backend and attendance service could be upgraded independently of the mobile release cycle.",
              ],
            },
            {
              title: "Building face attendance with multiple validations",
              text: [
                "I personally developed the face-attendance service.",
                "Each attendance request passes through three checks:",
                [
                  "**Face verification:** The submitted selfie is compared against the employee’s stored face encoding.",
                  "**Location validation:** The phone’s location is checked against a geofence maintained on the server.",
                  "**Shift validation:** The timestamp is evaluated against the organization’s shift and attendance rules.",
                ],
                "Only after the required checks pass does the service record the attendance event.",
                "Face images are represented through 128-number encodings, with a matching-distance threshold below 0.45. The encodings are cached and encrypted so that each attendance request does not need to retrieve and process every enrolled photograph.",
              ],
            },
            {
              title: "Maintaining one source of truth for attendance rules",
              text: [
                "Attendance logic can become inconsistent when separate applications calculate shifts, breaks, late arrivals, and working hours independently.",
                "We addressed this by maintaining shift and attendance rules in a single versioned library used by both the main API and face-attendance service.",
                "The backend makes the decision, while web and mobile applications display the result.",
                "The same rules are replayed against a fixed set of known attendance events during continuous integration. A build fails if attendance logic is implemented independently elsewhere.",
              ],
            },
            {
              title: "Rebuilding the platform around connected modules",
              text: [
                "The new architecture brings attendance, leave, tasks, projects, communication, and employee records into a shared backend.",
                "Modules include:",
                [
                  "Attendance and shift management.",
                  "Leave and work-from-home requests.",
                  "Project and task management.",
                  "Employee directory and records.",
                  "Timesheets and working-hour reports.",
                  "Inbox, messages, and announcements.",
                  "Onboarding and employee assets.",
                  "Payroll and salary administration.",
                  "Dashboards and end-of-day reporting.",
                ],
                "The objective was to give employees a consistent experience while allowing administrators and managers to operate across multiple organizational functions.",
              ],
            },
            {
              title: "Reliable notifications and event processing",
              text: [
                "Notifications are implemented through a transactional outbox.",
                "The event is saved alongside the business data that generated it, so a committed operation does not depend on a separate notification request succeeding at precisely the same time.",
                "A repeatable fan-out process handles 26 event types across application notifications, email, WhatsApp, and push notifications, with quiet hours and digest support.",
                "This makes notification delivery easier to recover and prevents business events from being silently lost.",
              ],
            },
          ],
        },
      ],
      architecture: [
        { kind: "diagram", diagram: "om365" },
        {
          kind: "facts",
          rows: [
            { name: "Backend", text: "Flask APIs over MySQL 8, with versioned stored procedures and additive-only database migrations." },
            { name: "Frontend", text: "React and TypeScript web application." },
            { name: "Mobile", text: "Flutter application." },
            { name: "Background processing", text: "Celery." },
            { name: "Face recognition", text: "dlib-based face encoding and matching." },
            { name: "Infrastructure", text: "Docker and AWS." },
          ],
        },
        {
          kind: "text",
          title: "Migration strategy",
          text: [
            "Instead of replacing the old system all at once without validation, we developed the replacement in parallel.",
            "The process included:",
          ],
        },
        {
          kind: "order",
          items: [
            "Rebuilding the backend and web application.",
            "Establishing compatibility with the existing mobile application.",
            "Running attendance and business rules through the new services.",
            "Testing database changes through dry runs and rollback procedures.",
            "Restoring production data in a test environment.",
            "Migrating the five organizations during a planned off-peak cutover.",
          ],
        },
        {
          kind: "text",
          text: ["The migration was rehearsed against a restored copy of production, with the old database retained as a rollback option."],
        },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "Each module had a certification gate supported by an evidence pack that I reviewed and signed off.",
            "The validation process included:",
            [
              "Replaying known attendance events through both the API and face-attendance service.",
              "Running database migrations and rollbacks in dry-run environments.",
              "Comparing tables between the old and new databases.",
              "Testing the new platform using restored production data.",
              "Running shift rules in advisory mode for each organization before enforcing them.",
              "Restoring millions of records from backup.",
            ],
            "GitLab CI executes tests against a real database after migrations, alongside static analysis, secret detection, and dependency checks.",
            "Mobile releases are also staged, beginning with a portion of Android users before wider rollout.",
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            [
              "Parallel rebuild with one cutover",
              "Gradually replacing screens while sharing the old database",
              "Avoids maintaining two competing sets of business rules.",
            ],
            [
              "Preserve the mobile API contract",
              "Release a new mobile application first",
              "Prevents disruption to employees during the migration.",
            ],
            ["One shared attendance rule engine", "Duplicate rules in different services", "Keeps attendance decisions consistent."],
            [
              "Evidence-based module acceptance",
              "Marking modules complete based on development progress",
              "Gives the release a verifiable quality gate.",
            ],
          ],
        },
      ],
      security: [
        {
          kind: "parts",
          parts: [
            {
              title: "Enforcing organization-level data isolation",
              text: [
                "OM365 supports multiple organizations and user roles.",
                "Each request derives its organization context from a signed token rather than accepting a company identifier supplied by the client.",
                "This keeps tenant selection under server-side control and provides a consistent basis for scoping data access.",
                "The platform also supports different permissions across departments, roles, and organizations.",
              ],
              wide: true,
            },
            {
              title: "Signed attendance requests",
              text: [
                "Attendance feeds payroll, so each request is protected beyond the face check.",
                "Every punch also carries a short-lived signed token, with request limits applied per person, address, and upload.",
              ],
            },
            {
              title: "Backup and rollback",
              text: [
                "Nightly backups cover the production databases, and a full restore has been rehearsed.",
                "The previous database stayed available as a rollback target after the cutover.",
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "OM365 is in production for all five organizations, and two steps follow the cutover.",
          ],
        },
        {
          kind: "parts",
          parts: [
            {
              title: "Enforced shift rules",
              text: [
                "Shift rules run in advisory mode first. Each organization moves to enforced rules once its advisory results have been reviewed.",
              ],
            },
            {
              title: "Wider mobile release",
              text: [
                "New mobile versions start with a portion of Android users and then roll out in stages to every employee.",
              ],
            },
          ],
        },
      ],
    },
  },
  tools: ["Python", "Flask", "MySQL 8", "React", "TypeScript", "dlib", "Celery", "GitLab CI", "Docker", "AWS", "Flutter"],
  links: [{ label: "OM365", href: "https://om365app.com" }],
  description: "A business operations platform for projects, people, attendance and payroll, rebuilt beside the live one: five organizations moved in one cutover.",
};
