import type { WorkStory } from "../model";

const lead = "AtithiOne is a travel and hospitality CRM designed to manage the complete customer journey, from an initial enquiry and quotation to confirmed bookings, payments, field operations, and post-sale follow-ups.";

export const hospitalityCrm: WorkStory = {
  slug: "hospitality-crm",
  title: "Travel CRM AtithiOne: a multi-role travel and hospitality management platform, from enquiry to booking and payment",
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
  result: "Multi-role travel management system covering inquiries, quotations, approvals, bookings and finance.",
  brief: [
    lead,
    "Travel businesses often coordinate sales, reservations, finance, and field executives through separate applications, spreadsheets, WhatsApp conversations, and manual records. AtithiOne brings these activities into a shared platform, with a web application for office teams and a mobile application for field executives.",
    "I led the project across MindSyncX Labs and Cognisun, managing requirements, delivery planning, team coordination, infrastructure, continuous integration, and database migration. I also established the web application’s codebase and worked on the technical processes supporting the rebuild.",
    "The team built a system connecting six operational roles, with workflows and approval paths between them. The client reviewed the complete product in less than five months from the first build.",
  ],
  page: {
    facts: [
      { name: "Organizations", text: "MindSyncX Labs and Cognisun." },
      { name: "My role", text: "Project Manager, responsible for requirements, planning, CI/CD, infrastructure, and database migration." },
      { name: "Team", text: "Web, backend, and mobile developers, a QA engineer, and a designer." },
      { name: "Timeline", text: "March 2026 to present." },
      { name: "Status", text: "In production." },
      { name: "Technologies", text: "Python, FastAPI, PostgreSQL, Azure, React, TypeScript, Expo, GitLab CI, Docker, and Fastlane." },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "A travel enquiry rarely moves through one department.",
            "A sales executive may receive an enquiry, prepare a quotation, and negotiate pricing. A manager may need to approve a discount. Reservations then confirm hotels and transport, finance tracks advances and outstanding payments, and the front office coordinates the actual trip.",
            "When each team works with separate records and tools, information gets duplicated, approvals become difficult to track, and the customer may receive conflicting versions of the same itinerary or quotation.",
            "AtithiOne was designed to keep these activities connected through one customer and trip record.",
            "The platform covers the complete workflow:",
          ],
        },
        {
          kind: "flow",
          steps: [
            "Enquiry",
            "Lead qualification",
            "Itinerary and quotation",
            "Approval",
            "Customer confirmation",
            "Booking",
            "Payments",
            "Travel operations",
            "Reporting",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { value: "6", label: "Operational roles on one trip record", evidence: ["E-MSXB-059"] },
            {
              before: "Under",
              value: "5",
              label: "Months from the first build to the client’s review of the complete product",
              evidence: ["E-MSX-049", "E-MSXB-012", "E-MSXB-048"],
            },
            { before: "About", value: "1,800", label: "Database calls kept working through the migration", evidence: ["E-MSXB-024"] },
            { value: "3", label: "Languages read by the business-card scanner", evidence: ["E-MSXB-034"] },
          ],
        },
      ],
      work: [
        {
          kind: "parts",
          title: "What the product includes",
          numbered: true,
          parts: [
            {
              title: "Lead and customer management",
              text: [
                "AtithiOne centralizes enquiries from calls, walk-ins, WhatsApp forwards, exhibitions, and other sales channels.",
                "The lead-management module includes:",
                [
                  "Kanban and table-based pipeline views.",
                  "Stages from New and Contacted through Qualified, Proposal, Negotiation, Won, and Lost.",
                  "Business-card scanning to capture contact details in English, Hindi, and Gujarati.",
                  "Bulk Excel imports with duplicate-safe processing.",
                  "Lead and account histories covering visits, calls, and quotations.",
                  "Duplicate merging while preserving activity history.",
                  "Follow-up reminders and dormant-account tracking.",
                  "Direct calling, WhatsApp, and communication links.",
                ],
                "The purpose is to give sales teams a shared view of their customer relationships instead of depending on individual notebooks and personal messaging histories.",
              ],
            },
            {
              title: "Multi-destination itinerary and quotation management",
              text: [
                "Travel quotations often involve multiple destinations, hotels, dates, room types, and meal plans.",
                "AtithiOne supports multi-leg trip construction, allowing a team member to build an itinerary such as Goa to Jaipur to Udaipur within a single trip.",
                "Each destination can have its own:",
                [
                  "Hotel and room type.",
                  "Check-in and check-out dates.",
                  "Meal plan, including EP, CP, MAP, or AP.",
                  "Rate type and pricing.",
                  "Discount configuration.",
                  "Applicable taxes and terms.",
                ],
                "The quotation engine calculates room-level amounts and totals, while approval limits determine whether a proposed discount needs managerial authorization.",
                "Teams can revise quotations without losing the previous versions, keeping a record of what was shared and which proposal the customer accepted.",
              ],
            },
            {
              title: "Proposals, WhatsApp, and email",
              text: [
                "Once a quotation is ready, teams can generate a branded PDF and send it to the customer through WhatsApp or email.",
                "The platform supports:",
                [
                  "Branded quotation documents.",
                  "One-message WhatsApp delivery with the PDF attached.",
                  "Email templates using organization branding.",
                  "Room and pricing breakdowns.",
                  "Property-specific terms and conditions.",
                  "Multiple quotation revisions.",
                  "Proposal status tracking.",
                  "Customer proposal-view tracking.",
                  "Activity history recording when a proposal is sent.",
                ],
                "This connects the sales process with the actual communication sent to the customer.",
              ],
            },
            {
              title: "Hotel, transport, and booking management",
              text: [
                "The platform includes a hotel and transport master that provides the underlying pricing and inventory information used during quotation and booking.",
                "It supports:",
                [
                  "Hotel groups, locations, ratings, and facilities.",
                  "Room types and hotel master records.",
                  "Excel-based hotel rate-sheet imports.",
                  "Seasonal pricing by room type and meal plan.",
                  "Transport and vehicle pricing.",
                  "Booking confirmation and reservation tracking.",
                  "Payment advances and instalments.",
                  "Outstanding balance monitoring.",
                  "Expense records and approval.",
                  "Accounting heads and financial reports.",
                ],
                "Once a quotation is accepted, the same trip record can move into booking and payment management rather than requiring the information to be entered again in another system.",
              ],
            },
            {
              title: "Field-sales mobile application",
              text: [
                "AtithiOne includes a mobile application designed for sales executives and other employees working outside the office.",
                "Field teams can:",
                [
                  "View their daily visit planner.",
                  "Schedule visits with time, purpose, and status.",
                  "Check in and out using location verification.",
                  "Record call and visit notes.",
                  "Scan business cards and create leads.",
                  "Log travel and field expenses with receipt photos.",
                  "View personal sales targets.",
                  "Receive assignments and approval notifications.",
                  "Communicate with colleagues through chat and document sharing.",
                ],
                "Managers can view field activity, monitor check-in locations, review performance, and approve quotations and expenses.",
                "The mobile application keeps the field team connected to the same customer and trip records used by the office.",
              ],
            },
            {
              title: "Reports and day-to-day operations",
              text: [
                "The platform also brings together the tools needed to operate the business beyond the initial sale.",
                "These include:",
                [
                  "Sales performance and conversion reports.",
                  "Profit and margin reports.",
                  "Accounts and customer-contact management.",
                  "Calendar for trips, follow-ups, meetings, and check-ins.",
                  "Tasks and reminders.",
                  "Document storage for passports, vouchers, and contracts.",
                  "Attendance and field-visit reporting.",
                  "Targets and employee performance.",
                  "Expenses and approvals.",
                ],
                "This gives managers visibility into both the sales pipeline and the operational work required to deliver the trip.",
              ],
            },
            {
              title: "Attendance, administration, and organizational control",
              text: [
                "The product also includes employee attendance and workforce functions alongside sales operations.",
                "This includes attendance check-ins, face verification, visit tracking, employee targets, and notifications.",
              ],
            },
          ],
        },
        {
          kind: "parts",
          title: "Engineering highlights",
          numbered: true,
          parts: [
            {
              title: "A trip implemented as a state machine",
              text: [
                "A trip progresses through defined states, including Inquiry, Quoted, Approved, Booked, and Billed.",
                "Instead of allowing different parts of the application to update the status independently, one controlled function handles the transition. A database trigger rejects unauthorized status changes.",
                "Every transition is recorded as an event with its own unique key. If the same request arrives twice, the operation is applied only once.",
                "This creates a consistent transaction history across departments.",
              ],
            },
            {
              title: "Automated reactions after a successful transaction",
              text: [
                "Once a trip transition has been committed, the platform can trigger additional operations.",
                "These include generating updated quotations for trip components, confirming a trip when all required bookings are complete, and unwinding associated bookings when a trip is cancelled.",
                "The system records unsuccessful reactions for later repair instead of silently losing the operation.",
              ],
            },
            {
              title: "Replacing a legacy database without rewriting 1,800 calls",
              text: [
                "One of the more challenging parts of the project was migrating from the previous database environment to Azure Database for PostgreSQL.",
                "The existing client application had approximately 1,800 database calls that needed to continue working.",
                "Rather than rewriting every call individually, I worked with the team on a compatibility layer that reproduced the old interface over PostgreSQL.",
                "This allowed the existing application logic to continue operating while the underlying database infrastructure changed.",
                "Each table was checked against the previous setup as part of the migration process.",
              ],
            },
            {
              title: "Automated checks for module contracts",
              text: [
                "Each module has a written contract describing its expected database relationships, API routes, and user-interface capabilities.",
                "A verification process compares these contracts against foreign keys, actual routes, and buttons present in the application.",
                "If the implementation and its declared contract disagree, the CI pipeline fails.",
                "This helps identify incomplete modules and inconsistencies before they reach production.",
              ],
            },
            {
              title: "Offline-ready field operations",
              text: [
                "The field application supports capturing changes while offline and synchronizing them when connectivity returns.",
                "Location-verified attendance and face-based checks are integrated into the attendance workflow.",
                "The mobile application also includes business-card scanning in English, Hindi, and Gujarati, connecting field-based lead collection with the central CRM.",
              ],
            },
            {
              title: "Automated background workflows",
              text: [
                "A scheduler manages recurring operations such as:",
                ["Visit reminders.", "Payment and proposal follow-ups.", "Quotation expiry checks.", "Nightly data audits."],
                "Workers coordinate to elect one process to execute a scheduled job, avoiding duplicate execution when several instances are running.",
              ],
            },
          ],
        },
      ],
      architecture: [
        { kind: "text", text: ["The product was built as a shared platform for office and field operations."] },
        { kind: "diagram", diagram: "hospitality-crm" },
        {
          kind: "facts",
          rows: [
            {
              name: "Web application",
              text: "React and TypeScript for the office-based sales, reservation, finance, and administration workflows.",
            },
            { name: "Mobile application", text: "Expo for the field-sales application." },
            { name: "Backend", text: "FastAPI, with shared business operations across web and mobile." },
            { name: "Database", text: "PostgreSQL hosted on Azure." },
            { name: "CI/CD", text: "GitLab CI and Docker, with staged mobile releases through Fastlane." },
          ],
        },
        { kind: "text", title: "Six roles, one trip record", text: ["The system connects six major operational roles:"] },
        { kind: "order", items: ["Field sales", "Managers", "Reservations", "Finance", "Front office", "Administrators"] },
        {
          kind: "text",
          text: [
            "Each role has specific permissions and approval responsibilities.",
            "For example, a field executive can prepare and submit a quotation, while a manager can approve a discount beyond the permitted threshold. Reservations can confirm individual trip components, and finance can manage the associated payments.",
            "The central trip record maintains the state of the transaction throughout these stages.",
          ],
        },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "Testing was integrated into the delivery process rather than treated as a final stage.",
            "The release process included:",
            [
              "Unit tests and API contract checks.",
              "Automated module verification.",
              "Database parity probes comparing the old and new systems.",
              "QA workbooks with individual acceptance cases.",
              "Automatic conversion of failed test cases into developer tasks.",
              "Client reviews on the acceptance server.",
              "Explicit approvals before production rollout.",
            ],
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            [
              "PostgreSQL compatibility layer",
              "Hosting the old database stack separately",
              "Retained existing client compatibility with fewer systems to operate.",
            ],
            ["One shared backend", "Separate web and mobile business logic", "Ensured both applications used the same rules and data."],
            ["Familiar sales workflows", "Completely redesigned process", "Reduced disruption and made adoption easier for existing users."],
            [
              "Contract verification before release",
              "Relying on manual module review",
              "Made incomplete or inconsistent modules detectable in CI.",
            ],
          ],
        },
      ],
      security: [
        {
          kind: "parts",
          parts: [
            {
              title: "Roles, approvals, and records",
              text: [
                "Five representative roles are defined for the AtithiOne product: Super Admin, Admin, Manager, Field Executive, and Accountant.",
                "Access to customers, quotations, payments, accounting, visits, attendance, and organization settings depends on the assigned role.",
                "Approvals are built into the workflow for discounts, refunds, rate overrides, and other restricted operations.",
                "Every important status change, price edit, and proposal send is recorded with the responsible user and timestamp.",
              ],
              wide: true,
            },
            {
              title: "Independent rollback options",
              text: [
                "The migration process also included independent rollback options for sign-in, storage, and database components, reducing the risk of a single failure affecting the entire transition.",
              ],
              wide: true,
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "AtithiOne is in production, with office and field teams on the same trip records.",
            "The database runs on Azure. The next step moves the last environment there and retires the previous database.",
            "Mobile releases continue in stages, first to internal testers and then to the field teams.",
          ],
        },
      ],
    },
  },
  tools: ["Python", "FastAPI", "PostgreSQL", "Azure", "React", "TypeScript", "Expo", "GitLab CI", "Docker", "Fastlane"],
  links: [{ label: "Product page", href: "https://atithione.com" }],
  description: "A CRM that carries a trip from inquiry to final bill: an event-based state machine, web and field apps, and a database move with no rewrite.",
};
