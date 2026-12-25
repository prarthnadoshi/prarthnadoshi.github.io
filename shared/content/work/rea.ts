import type { WorkStory } from "../model";

export const rea: WorkStory = {
  slug: "rea",
  title: "REA: reverse engineering any website into actions an AI agent can run",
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
  result: "Give it a login to a test copy of any web application. It drives the screens in real browsers, records every request behind them, and returns a documented API with a set of proven actions that an AI agent can run.",
  brief: [
    "Most business software was built for people. It has screens and forms, and often no API that a customer may use, so an AI agent has to guess its way through the pages.",
    "I designed and built the way around that. REA, short for reverse engineering of APIs, works through an application the way a new colleague would and watches what the browser sends. What it learns is stored as data, so opening up the next application takes a discovery run and no new code.",
  ],
  facts: { role: "Designed and built it: discovery, proof and the engine that acts", team: "Part of the SyncX platform", period: "Dec 2026", status: "First application mapped, behind a feature flag" },
  steps: {
    title: "How REA learns an application",
    intro: "Six steps lead from a login to an action somebody can confirm. Fixed code does the counting and the proving, and models do the exploring and the reading.",
    items: [
      { title: "Walk every screen, as every role", scene: "roles", text: "It signs in to a test copy of the software with test accounts the customer provides, once for each role. The front desk sees bookings, a manager also sees reports, so the plan covers the union of what both can open. Work that crosses roles, such as a request one person makes and another approves, is planned as one piece." },
      { title: "Record what the browser sends", scene: "record", text: "A recording proxy stands between the browser and the server. Each capture has its own browser, its own screen and its own recording, and it writes down every finished request as it happens. A capture that stops early keeps its evidence. Fonts, analytics and other noise are dropped." },
      { title: "Find the pattern in the addresses", scene: "pattern", text: "Two bookings give two addresses that differ in one place. What varies becomes a parameter with a name, and what stays is the address. Merged over every recording, the result is an OpenAPI description, and each operation in it points back to the requests that prove it." },
      { title: "Let every field prove itself", scene: "proof", text: "The tool types a tag and the field’s own label into every field on the screen. When that text turns up in a request, the label says which screen field became which API field, and the tag says which capture sent it. IDs get the same treatment in reverse: for each one sent, it finds the read that showed that ID next to a name." },
      { title: "Set an exam", scene: "exam", text: "A fresh model that has seen nothing but the finished pack answers test requests. It passes when it understands the request, sends what the application itself would send and makes up no value at all. An action that fails in three versions is taken out of use, with the reason beside it." },
      { title: "Act, with a person’s yes", scene: "act", text: "Now someone can say what they want in their own words. The model names an action and the values it heard. Code finds the booking, draws a card with the exact change and waits. The click approves that one request and nothing else, and it leaves from the person’s own browser, in their own session." },
    ],
  },
  tech: [
    { name: "Every role, every menu", text: "It signs in once for each role, joins the menus they see and plans captures of up to 12 actions each. Work that crosses roles, where one person asks and another approves, is planned as one piece." },
    { name: "Three browsers side by side", text: "Each capture has its own browser, its own screen and its own recording proxy. Reads and writes run in separate lanes. A capture that has met nothing new for 15 minutes stops and keeps what it has." },
    { name: "Addresses become an API", text: "Numbers, UUIDs and codes that change between requests become named parameters. Two passes over the merged recordings write an OpenAPI 3.1 description, and every operation in it points to the requests that prove it." },
    { name: "Fields that prove themselves", text: "Every field is filled with a tag and its own label on the screen. When that text turns up in a request, code can tell which screen field became which API field. No model has to guess." },
    { name: "Names traced to IDs", text: "The API wants customer 318 and a person says Maya. For every ID the application sent, the tool finds the read that showed that ID beside a name. An action that writes stays off until its lookups are proven." },
    { name: "It hunts for what it missed", text: "It lists the addresses in the application’s own JavaScript that no recording called, the IDs with no known source and the screens nobody opened. Up to three more rounds of capture work through that list." },
    { name: "An exam for the result", text: "A fresh model that has seen nothing but the finished pack answers test requests. It is scored on understanding, on sending what the application itself would send, and on invented values, where only zero passes." },
    { name: "The model names, code acts", text: "At run time the model picks an action and never sees an address, a token or an ID. An engine without a model finds the record and draws the card. A hash ties the person’s click to that exact request." },
    { name: "No password to steal", text: "The request leaves from the person’s own browser, in the session they already have, so the application’s own permissions still decide. Nothing on our side holds a credential." },
    { name: "It notices change", text: "A fingerprint of the application’s scripts travels with the pack. When three separate visitors report different scripts, an alert goes out, and the actions that write can be paused with it." },
  ],
  model: "discovery",
  results: [
    { value: "244", label: "actions from the first application", context: "Each one with its inputs, lookups, confirmation text and API steps, from one discovery and without code written for that application.", evidence: ["E-REA-001", "E-REA-002"] },
    { value: "0", label: "invented values allowed", context: "The final test fails if a model working from the finished pack makes up a single value.", evidence: ["E-REA-003"] },
    { value: "4,000", label: "random lists, nothing invented", context: "The code that turns raw records into readable tables added about 3,800 columns in that run. None was made up, private or empty.", evidence: ["E-REA-004"] },
  ],
  control: {
    title: "What runs by itself, and what waits for a person",
    intro: "An agent that can act needs limits that do not depend on the agent. These are kept in code.",
    rows: [
      { what: "Explore the test copy", decides: "An administrator starts the run. After that it works by itself.", recorded: "Every request, with a live view of the browsers.", stopped: "The run can be ended at any time, and what it has found so far is kept." },
      { what: "Publish a set of actions", decides: "Fixed checks first, then an administrator takes it live.", recorded: "Every revision, every check, and who passed over one and why.", stopped: "Each action has its own switch, and one step goes back to the set before." },
      { what: "Read something for a person", decides: "It runs by itself, inside that person’s own permissions.", recorded: "One audit row for each request, never its contents.", stopped: "Five failures in a row pause the action." },
      { what: "Change something for a person", decides: "That person, by confirming a card with the exact request.", recorded: "The audit row, and how the request ended.", stopped: "A limit per person and hour. If a fifth of all requests fail within ten minutes, every change pauses." },
    ],
  },
  lesson: {
    title: "When it was too careful",
    paragraphs: [
      "On the first application the tool learned to read a person’s message thread and to mark it as read. Both were proven, because the person’s ID could be traced to the contacts list. Sending a message into that same thread was not, so the most useful of the three stayed off, with no way to turn it on.",
      "The strict rule was right to distrust a guess and wrong about this case. I added one narrow exception. A lookup now counts as proven when another action has already proven the same list for the same place in the same address. It never applies to an action’s own claim, to a different list or to a value in the body.",
      "On that first set, six actions moved from “not proven” to “a person may turn it on”, and nothing else changed. Risky changes still stay off until somebody switches them on.",
    ],
    cases: [
      { name: "Read the thread", before: "Proven", after: "Proven" },
      { name: "Mark it as read", before: "Proven", after: "Proven" },
      { name: "Send a message", before: "Blocked, with no way to turn it on", after: "Off until a person turns it on" },
    ],
  },
  decisions: [
    { chose: "Actions as data, run by one engine", over: "one tool per action", because: "A tool with required fields invites a model to fill them with a guess. The engine can ask the person instead, and the next application needs no code." },
    { chose: "The eight best matches", over: "all 244 actions in every prompt", because: "The full set is about 110,000 characters per turn, past the point where models still choose well." },
    { chose: "A card with a hash", over: "a model that writes and runs code", because: "Generated code needs a sandbox and has no place for a person to confirm. A typed yes can be faked in a conversation. The hash of a request cannot." },
  ],
  tested: [
    "Fixed rules decide what counts as proven. A model may judge a result, and its opinion alone never turns an action on.",
    "While a run works, a checker sends the read actions for real and compares the answers with the table a person would see.",
    "An action that fails in three versions is taken out of use, with the reason written beside it.",
    "Publishing waits for a gate that refuses to finish until every file passes its checks.",
  ],
  notes: [
    { heading: "The workspace of a run", points: [
      "Each run gets a throwaway container and volume with 4 GB of memory, 2 CPUs and at most three browsers. No more than three runs work at once.",
      "The browsers reach only the hosts on the run’s list: the application, its login page and up to ten more.",
      "An administrator can watch the terminal and the browsers live. A stopped run resumes from its saved state.",
      "A run may take up to 60 captures and 48 hours.",
    ] },
    { heading: "What a run leaves behind", points: [
      "An OpenAPI description, a catalog for people, a report of the run, the action pack, and a guide to screens, words and permissions.",
      "Every operation carries its evidence, and its confidence and risk are computed from that evidence.",
      "Each file has revisions, and each action has its own switch.",
    ] },
    { heading: "Privacy and limits", points: [
      "It works on a test copy, with test accounts the customer provides, and documents how the software behaves. It does not collect the data inside.",
      "Passwords and tokens are masked in plain, URL, form, JSON and HTML spellings. The step that publishes refuses a file that still holds one.",
      "Live checks of actions that write are off by default. When they are on, at most ten test records are created, read back and deleted.",
      "Five failures in a row pause an action. If a fifth of the requests fail within ten minutes, every action that writes pauses.",
    ] },
    { heading: "Open tools it stands on", points: [
      "Playwright drives Chromium, mitmproxy records and mitmproxy2swagger drafts the first description.",
      "FastAPI runs the service that starts the containers, and Traefik puts a sign-in in front of the live view.",
    ] },
  ],
  next: [
    { name: "One catalog for every way in", text: "Actions from REA, from an official API document, from MCP servers and from ready-made connectors will sit side by side, behind the same checks.", state: "planned" },
    { name: "Actions without a browser", text: "A signed token for the person, so that an approved action can also run from a phone call or a workflow.", state: "planned" },
  ],
  questions: [
    "How can an agent show that it has seen all of an interface, and not only the part it happened to open?",
    "When an application changes, which of the learned actions are still safe to run?",
    "How little does a model need to see to pick the right action out of hundreds?",
  ],
  tools: ["Python", "Playwright", "mitmproxy", "OpenAPI", "FastAPI", "Docker", "Traefik", "MongoDB", "React", "JavaScript"],
  links: [{ label: "SyncX, the platform it belongs to", href: "/work/mindsyncx-platform" }],
  description: "How REA reverse engineers any web application into a documented API and proven actions for AI agents, each change confirmed by a person.",
};
