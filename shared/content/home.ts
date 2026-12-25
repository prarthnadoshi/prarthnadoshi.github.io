import type { Area, TextLink, Trend } from "./model";

/** The first screen, beside the portrait. */
export const hero = {
  role: "AI/ML Project Manager",
  title: "I lead AI products with a power engineer’s habit of testing first",
  lead: "I’m Prarthana Doshi. The teams I lead take eight AI and software products from the first requirement to release, and three are in production. REA, which I designed and built, reverse engineers any web application so that an AI agent can run it. I want a role leading AI products, or one that brings machine learning into power electronics, in doctoral research or in industry.",
};

/** The introduction, read beside the same portrait. */
export const intro = {
  title: "From power electronics to AI agents",
  text: [
    "I am the project manager for AI products at MindSyncX Labs and its sister company, Cognisun. Clients arrive with an idea and a deadline. I turn that into a scope, a number the product has to reach and a release the team can stand behind. I compare models and vendors on accuracy and cost before the build starts.",
    "For SyncX, our customer assistant, the evaluation and tuning program I led raised the share of correct answers on our test questions. It also turned down four changes that had sounded right. One was a second model to rank search results, dropped because even a perfect one would have gained too little. SyncX is in production today, and so are a private document AI product and an HR platform that I led a team of about ten to rebuild.",
    "When a product needs a part that does not exist, I build it. Most business software was made for people and often has no API a customer may use, so an AI agent has to guess its way through the screens. REA is the part I built for that. The customer provides a login to a test copy. REA works through it in real browsers, records the requests behind the screens and turns them into a documented API.",
    "An action has to pass a test before an agent may use it, and one that changes data waits until a person confirms that exact request. REA learned its first application in one discovery run, without any code written for that application. It goes to customers once its own evaluation passes.",
    "I learned to work this way on hardware. In my first job I wrote the firmware for a converter that turns grid power into direct current. It times six electronic switches, called thyristors, and a pulse sent too early at startup can destroy them. The tests I wrote for our boards began at low voltage and ended at full line voltage, so a faulty board gave itself away while it could do no harm. I release software the same way: a clinic’s phone agent ran its pilot on test patient records, and the HR platform’s move was rehearsed on a copy of production.",
    "At Virginia Tech I completed a master’s in computer engineering and co-authored two IEEE conference papers. One presents the method I developed to reassemble car trips that arrived scattered over several files. Then, as a data scientist at Datakalp, I built the benchmark and calibrated the confidence scores for a product that checks from video how hospital staff wash their hands.",
    "In a company, I want to lead AI products or build the AI inside power electronics. In a doctorate, I want to pursue one question. Can a model trained on one power converter’s waveforms catch a failing part early in another, and say when it is not sure? I have built pieces of it one at a time: firmware that stops a converter on a fault, vibration features for finding a failing bearing, and calibrated confidence scores.",
  ],
};

/** The four fields of the work: what I did in each, and the projects shown beside it. The first one is shown large. */
export const fields: { area: Area; title: string; text: string; projects: string[]; more: string }[] = [
  {
    area: "ai",
    title: "AI products and agents",
    text: "SyncX answers customers from a company’s own documents, in chat and on the phone, and checks every citation in code. Workmate answers questions about private files, and can run with no internet connection at all. A clinic’s phone agent, whose safety rules run in code ahead of the model on every turn, is in acceptance testing. Teams I lead build all three. I own the requirements, the evaluation and the release, and I stay with each product once it is live.",
    projects: ["mindsyncx-platform", "voice-agent", "workmate"],
    more: "All AI products",
  },
  {
    area: "ml",
    title: "Machine learning and evaluation",
    text: "I treat a model’s score as a claim that needs evidence. At Datakalp I ranked our vision models on one benchmark, and I split the data by site so that a test meant rooms and cameras they had never seen. On harder videos the ranking turned over, which taught me that one test set is not enough. I also wrote a C library for microcontrollers that turns raw vibration into features for finding a failing bearing, with one static buffer and no heap.",
    projects: ["hand-hygiene-vision", "vibration-feature-library"],
    more: "All machine learning projects",
  },
  {
    area: "data",
    title: "Vehicle data at the scale of a state",
    text: "As a graduate research assistant at Virginia Tech’s transportation institute, I rebuilt a state’s connected-car data into complete trips and tied almost every point to its road. One of our two papers at IEEE ITSC presents the restructuring method I developed. The other links the state’s road map to OpenStreetMap. I engineered the OpenStreetMap side of it, from the raw extracts to an independent check of the vehicle matches. In the EcoCAR EV Challenge I led the student team that designed driver assistance for an electric Cadillac.",
    projects: ["telematics-at-scale", "map-conflation", "autonomous-ev"],
    more: "All vehicle and data projects",
  },
  {
    area: "power",
    title: "Power electronics",
    text: "My first degree is in power electronics. The firmware from my first job fires the thyristors in step with the grid and stops the converter on six kinds of fault. I designed the power stage of a pulsed supply too, and simulation showed a startup voltage above the transistors’ rating, so a controlled start became the first requirement. As a student I led the team that built a four-phase buck converter, and I wrote its control firmware myself. That type of circuit feeds AI processors today.",
    projects: ["power-electronics", "pulsed-power-supply"],
    more: "All power electronics projects",
  },
];

export const reaHome = {
  title: "REA: any website, turned into actions an AI agent can run",
  text: [
    "REA is short for reverse engineering of APIs. It opens an application nobody has documented, finds the API behind its screens and proves which actions an AI agent can safely run.",
    "This is a small version of it, running in your browser on a made-up bike shop. Let it explore, and watch three lists fill up: what the browser sends, the API those requests reveal and the actions an agent may use. Then ask for something in your own words.",
  ],
  /** Names of the technical details shown here, from the REA project. */
  rows: ["Addresses become an API", "Fields that prove themselves", "Names traced to IDs", "The model names, code acts"],
  link: { label: "How REA works, step by step", href: "/work/rea" } satisfies TextLink,
};

const tiPower = "https://www.ti.com/en-us/about-ti/newsroom/news-releases/2026/2026-03-16-ti-unveils-complete-800-vdc-power-architecture-for-future-generation-ai-data-centers-with-nvidia";

export const trendsIntro = "Eleven shifts in AI, power electronics and machine learning. Open one to read what is happening, who reports it and what I have built on the same subject.";

export const trends: Trend[] = [
  {
    area: "ai",
    visual: "rea",
    trend: "Agents that run software built for people",
    now: "Over 729 business tasks, two leading models did as well with one plain API tool as they did driving a browser, at 16 to 22 times lower cost.",
    source: { label: "Study of agents in business software", href: "https://arxiv.org/abs/2604.00073" },
    mine: "Most software has no API to hand to an agent. REA works one out from the requests the application already makes, and proves every action before an agent may use it.",
    links: [
      { label: "REA", href: "/work/rea" },
      { label: "Let it explore a website", href: "/lab#discovery" },
    ],
  },
  {
    area: "ai",
    visual: "rea",
    trend: "Approval tied to the exact request",
    now: "An audit looked at what happens after a person approves an agent’s action. In four of the eight runtimes it could measure, the arguments could still change.",
    source: { label: "Audit of agent runtimes", href: "https://arxiv.org/abs/2610.21063" },
    mine: "In SyncX the card a person confirms is bound to its request by a hash, checked in three places. Typing yes approves nothing, and a changed request needs a new click.",
    links: [
      { label: "REA", href: "/work/rea" },
      { label: "Try to change an approved action", href: "/lab#agent" },
    ],
  },
  {
    area: "power",
    visual: "multiphase-buck-converter",
    trend: "800 volts for AI data centers",
    now: "Racks are moving to 800 V DC. TI’s 2026 design steps it down to 6 V, then a multiphase buck feeds the processor below 1 V.",
    source: { label: "TI’s announcement", href: tiPower },
    mine: "I led the student team that built a four-phase buck with digital control, and wrote its firmware. It is the same last stage, on a bench instead of in a rack.",
    links: [{ label: "Interleaved buck converter", href: "/work/multiphase-buck-converter" }],
  },
  {
    area: "power",
    visual: "pulsed-power-supply",
    trend: "Agents that work with a converter simulator",
    now: "Agents with access to Simulink repaired 73% of the faulty converter models in a 2026 test. Building one from a specification still failed most of the time.",
    source: { label: "Local agents in power electronics simulation", href: "https://arxiv.org/abs/2611.24880" },
    mine: "I have designed converters in MATLAB and Simulink, and I build agents whose every action is checked before it runs. My research question starts where these two meet: what a specification leaves out.",
    links: [
      { label: "The research question", href: "/research#design-with-models" },
      { label: "Pulsed power supply", href: "/work/pulsed-power-supply" },
    ],
  },
  {
    area: "ml",
    visual: "power-electronics",
    trend: "Learned models that watch over converters",
    now: "A foundation model trained only on converter data judged device health at 92% accuracy under conditions it had never seen. General models reached about 60%.",
    source: { label: "PE-TSFM on arXiv", href: "https://arxiv.org/abs/2511.08250" },
    mine: "I know both halves: firmware and protection for real converters, and calibrated models with benchmarks behind them. Joining the two is the research I want to do.",
    links: [
      { label: "Research questions", href: "/research" },
      { label: "Find a drifting phase", href: "/lab#drift" },
    ],
  },
  {
    area: "ai",
    visual: "mindsyncx-platform",
    trend: "Evaluation before release",
    now: "87% of teams now run evaluations on their agents. Only 12% are confident that they would catch a drop in quality in production.",
    source: { label: "LangChain’s agent survey", href: "https://www.langchain.com/state-of-agent-engineering" },
    mine: "Every change to SyncX answers the same questions as the version before it, and ships only if the gain is larger than chance could explain.",
    links: [{ label: "Try the release test", href: "/lab#release" }],
  },
  {
    area: "ai",
    visual: "voice-agent",
    trend: "Voice agents that call tools",
    now: "In a 2026 comparison every tool call added about a second to a spoken answer. An “ok” spoken over the agent was sometimes recorded as consent.",
    source: { label: "Two designs for voice agents, compared", href: "https://arxiv.org/abs/2611.19118" },
    mine: "Our clinic receptionist copes with interruptions, routes each turn in under 60 ms and keeps its safety rules in code, outside the model.",
    links: [{ label: "Voice agent", href: "/work/voice-agent" }],
  },
  {
    area: "ai",
    visual: "workmate",
    trend: "Private AI on small models",
    now: "Tested step by step, the best local model reached 91.8% where a frontier model reached 95.4%. The advice is to test each step of a workflow on its own.",
    source: { label: "Small models, one step at a time", href: "https://arxiv.org/abs/2610.09021" },
    mine: "Workmate answers questions about private files with a local Llama model, signed releases and no internet connection.",
    links: [{ label: "Workmate", href: "/work/workmate" }],
  },
  {
    area: "ai",
    visual: "mindsyncx-platform",
    trend: "Rules for AI that talks to people",
    now: "The EU now requires that people are told when they are dealing with an AI system.",
    source: { label: "The amended EU AI Act", href: "https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng" },
    mine: "SyncX says so at the start of a conversation. It also screens messages for prompt injection and removes card numbers, national IDs and secrets before a transcript is stored.",
    links: [{ label: "SyncX", href: "/work/mindsyncx-platform" }],
  },
  {
    area: "ml",
    visual: "vibration-feature-library",
    trend: "AI beside the sensor",
    now: "Control chips now ship with a small neural processor, so a model that spots a failing bearing can run next to the control loop.",
    source: { label: "TI on neural units in control chips", href: "https://www.ti.com/lit/sprt822" },
    mine: "My C library for ARM computes 59 vibration features per channel while the signal streams in, in fixed memory.",
    links: [
      { label: "Vibration features on ARM", href: "/work/vibration-feature-library" },
      { label: "Hear a bearing fail", href: "/lab#bearing" },
    ],
  },
  {
    area: "data",
    visual: "telematics-at-scale",
    trend: "Vehicle data that owners can use",
    now: "In the EU, drivers now have a legal right to the data their car produces, and new products must be designed to hand it over.",
    source: { label: "The EU Data Act", href: "https://digital-strategy.ec.europa.eu/en/factpages/data-act-explained" },
    mine: "I tied 59 billion points from connected cars to the roads they were driven on, so that speeds and events can be read road by road.",
    links: [
      { label: "Telematics at scale", href: "/work/telematics-at-scale" },
      { label: "Match a drive to its roads", href: "/lab#matching" },
    ],
  },
];

/** The live circuit: where power electronics and AI already meet. */
export const circuit = {
  title: "The last circuit before an AI chip",
  text: [
    "The processors behind today’s AI run below one volt, at currents heading toward 2,000 amperes. The circuit that feeds them is a multiphase buck: several small converters that switch in turn, so that their ripples cancel.",
    "I led the student team that built one with four phases, and I wrote its control firmware. Today I lead products that run on those chips.",
  ],
  caption: "A live simulation. Move the duty cycle, or take phases away and watch the ripple come back.",
  /** The way down from the rack to the chip, with the current that carries one kilowatt at each voltage. */
  path: {
    title: "One kilowatt on its way to the chip",
    steps: [
      { volts: "800 V", amps: "1.25 A", name: "into the rack" },
      { volts: "6 V", amps: "167 A", name: "across the board" },
      { volts: "0.7 V", amps: "1,430 A", name: "into the processor" },
    ],
    note: "The lower the voltage, the more current it takes to carry the same power, so the last step has to stand right beside the chip. Losses are left out.",
  },
  links: [
    { label: "The converter I built", href: "/work/multiphase-buck-converter" },
    { label: "More live models in the lab", href: "/lab" },
  ] satisfies TextLink[],
  sources: [
    { label: "TI on power for AI data centers", href: tiPower },
    { label: "Review of power delivery to AI processors", href: "https://arxiv.org/abs/2611.21982" },
  ] satisfies TextLink[],
};

export const contact = {
  title: "Get in touch",
  text: "Write to me about a product or project role in AI, a role in power electronics, or a research position that joins the two. Email reaches me fastest.",
};
