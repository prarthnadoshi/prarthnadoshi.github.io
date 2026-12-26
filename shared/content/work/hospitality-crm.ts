import type { WorkStory } from "../model";

export const hospitalityCrm: WorkStory = {
  slug: "hospitality-crm",
  title: "Travel CRM AtithiOne: travel and hospitality management platform",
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
    "A multi-role CRM connecting enquiries, quotations, bookings, finance and field operations through one trip record.",
    "Led delivery of AtithiOne, a travel CRM covering the customer journey from enquiry and quotation to booking, payment and trip operations.",
    "Coordinated web, backend and mobile developers, QA and design.",
    "Managed requirements, delivery planning, infrastructure and database migration, and established the web application’s codebase.",
  ],
  page: {
    facts: [
      { name: "Organizations", text: "MindSyncX Labs and Cognisun" },
      { name: "My role", text: "Project Manager, requirements, planning, CI/CD, infrastructure and migration" },
      { name: "Team", text: "Web, backend, and mobile developers, a QA engineer, and a designer" },
      { name: "Timeline", text: "March 2026 to present" },
      { name: "Status", text: "In production" },
      { name: "Technologies", text: "Python, FastAPI, PostgreSQL, Azure, React, TypeScript, Expo, GitLab CI, Docker, Fastlane" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "Travel businesses often manage sales, reservations, finance and field operations through separate tools and manual records.",
            "This creates duplicate information, unclear approval paths and conflicting quotation or itinerary versions.",
            "The challenge was to connect these teams through a shared customer and trip record while supporting both office and field employees.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "**6 operational roles** connected through one trip record.",
            "Complete product reviewed by the client in **under five months** from the first build.",
            "Approximately **1,800 existing database calls** continued working through the migration.",
            "Business-card capture supports **English, Hindi and Gujarati**.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Built workflows for leads, customer histories, multi-destination itineraries, quotations, approvals, bookings and payments.",
            "Connected hotel and transport pricing, room configurations, taxes, discounts and quotation revisions.",
            "Supported field teams with visit planning, location-verified check-ins, business-card scanning and expense capture.",
            "Implemented trip status as a controlled state machine, with recorded transitions and duplicate-request protection.",
            "Developed a PostgreSQL compatibility layer that preserved approximately 1,800 legacy database calls.",
            "Added automated module-contract checks comparing declared capabilities with database relationships, routes and interface elements.",
            "Implemented scheduled reminders, payment follow-ups and quotation-expiry checks.",
        ]] },
      ],
      architecture: [
        { kind: "diagram", diagram: "hospitality-crm" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Used unit tests, API contract tests and automated module verification.",
            "Compared database records between the legacy and new environments.",
            "Used QA acceptance workbooks and client reviews on an acceptance server.",
            "Production rollout required explicit approvals and independent rollback options.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Used a PostgreSQL compatibility layer instead of maintaining a separate legacy database stack.",
            "Kept web and mobile workflows on one shared backend to preserve consistent business rules.",
            "Retained familiar sales workflows to reduce disruption for existing users.",
            "Added automated contract verification to catch incomplete modules before release.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Role-based access separates administration, management, field sales, reservations and finance responsibilities.",
            "Approval workflows control discounts, refunds and rate overrides.",
            "Important status changes, pricing edits and proposal sends are recorded with the responsible user and timestamp.",
            "Independent rollback options were maintained for sign-in, storage and database components.",
        ]] },
      ],
    },
  },
  tools: ["Python", "FastAPI", "PostgreSQL", "Azure", "React", "TypeScript", "Expo", "GitLab CI", "Docker", "Fastlane"],
  links: [{ label: "Product page", href: "https://atithione.com" }],
  description: "A CRM that carries a trip from inquiry to final bill: an event-based state machine, web and field apps, and a database move with no rewrite.",
};
