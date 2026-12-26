import type { ResearchQuestion } from "./model";

export const researchIntro = {
  title: "Questions at the edge of AI and physical systems.",
  text: "I am interested in research that makes intelligent systems more dependable: models that know when they are uncertain, and agents that can prove what they are about to do.",
};

/** The heads of the parts below it: a label, the title under it and what stands before the rows. */
export const publishedWork = {
  label: "Published work",
  title: "Research and publications",
  text: "Co-authored two research papers presented/published through the IEEE Intelligent Transportation Systems Conference 2025. The work involved large-scale GPS processing, geospatial data engineering, road network analysis and transportation data validation.",
};
export const openProblems = {
  label: "Research interests and future directions",
  title: "Research questions I want to explore",
  text: "My interests lie in building intelligent engineering systems that can operate reliably despite incomplete information, uncertain predictions and real-world constraints.",
};
export const direction = {
  title: "Overall research",
  accent: "direction",
  text: [
    "A common theme connects these interests: building AI and engineering systems that remain dependable when information is incomplete, failure is difficult to observe or decisions have real-world consequences.",
    "I am open to research collaborations and doctoral opportunities in these areas.",
  ],
  link: "Talk about research or doctoral opportunities",
};

export const questions: ResearchQuestion[] = [
  {
    id: "converter-health",
    area: "power",
    field: "Machine Learning for Power Electronics",
    question: "Can machine learning identify early signs of failure in power converters?",
    short: [
      "I am interested in developing models that can learn from electrical waveforms, identify component degradation and detect emerging faults across different converter architectures.",
      "An important challenge is generalization: can a model trained on one converter recognize early faults in another while understanding when its predictions are uncertain?",
    ],
    visual: "multiphase-buck-converter",
    text: "In a balanced four-phase converter, the ripple left at the output sits at four times the switching frequency. When one phase changes, a line returns at the switching frequency itself, and its timing points to that phase. No two sets of parts are identical, so a new board shows a small line too. I want to find how small a change the output voltage can reveal, which kinds of wear show up in it, and how sure the answer can be.",
    shown: [
      "The ideal model in the lab reads the output voltage 16 times in each switching period, at 12% duty and with noise at 40% of a ripple. A plain least-squares fit catches a 13% fall in one phase’s inductance about half the time. At 20% it names the right phase in two readings out of three. In nearly all the rest it cannot tell that fall from a rise in the opposite phase. A learned model has to beat that.",
      "Inductance leaves a clear mark. A worn switch does not: with half as much resistance again, it adds less than 1% of a phase’s ripple at the switching frequency. It shows in how the phases share the current, so I expect to need both signals.",
    ],
    test: "I would begin in simulation, where the true values are known, then use a four-phase board with a current sensor in every phase, so that each estimate can be checked. The baseline is a plain least-squares fit, and the test is a converter the model has never seen. If the plain fit does as well, the learned model has not earned its place.",
    bring: "Firing and protection firmware, and a four-phase converter taken from model to bench with a current sensor in every phase. A streaming feature library for machine vibration adds methods I would carry to much faster signals.",
    bringLinks: [
      { label: "The drifting phase in the lab", href: "/research#drift" },
      { label: "Interleaved Buck Converter", href: "/work/multiphase-buck-converter" },
      { label: "Thyristor Firing Controller", href: "/work/power-electronics" },
      { label: "Vibration Features on ARM", href: "/work/vibration-feature-library" },
    ],
    papers: [
      { label: "Characterization of Steady-State Current Ripple in Interleaved Power Converters Under Inductance Mismatches", href: "https://doi.org/10.1109/tpel.2013.2270005", note: "Works out what unequal inductors do to the ripple. I want to run that calculation backwards, from the ripple to the phase." },
      { label: "A Fast and Simple Fault Diagnosis Method for Interleaved DC-DC Converters Based on Output Voltage Analysis", href: "https://doi.org/10.3390/electronics10121451", note: "Finds a phase that has failed outright, from the same line in the output voltage. My question is about a phase that still works and is drifting." },
      { label: "Phase Current Unbalance Estimation in Multiphase Buck Converters", href: "https://doi.org/10.1109/tpel.2007.911840", note: "Estimates how the phases share the current from the input capacitor’s voltage, which is the other half of the picture." },
      { label: "Self-Evolving Digital Twin-Based Online Health Monitoring of Multiphase Boost Converters", href: "https://doi.org/10.1109/tpel.2023.3311710", note: "Tracks every phase of a 75 kW prototype, with the current of each phase measured." },
      { label: "Uncertainty-Aware Parameter Estimation for Condition Monitoring of Power Converters", href: "https://arxiv.org/abs/2609.00218", note: "Separates real aging from measurement noise on a laboratory buck converter with one phase." },
      { label: "Uncertainty-Aware IGBT Aging State Classification for Traction Inverters Using Bayesian Residual Networks", href: "https://doi.org/10.23919/IPEC-Nagasaki2026-EC64663.2026.11596910", note: "Grades how worn an inverter’s switches are, and declines to answer when it is not sure. All of its data comes from one 5 kW inverter." },
      { label: "PE-TSFM: Self-Supervised Time-Series Learning for Generalizable Power Converter Health Monitoring under Unseen Conditions", href: "https://arxiv.org/abs/2511.08250", note: "Holds up on a driving cycle it had not seen. A converter it has not seen is the next step." },
    ],
  },
  {
    id: "learned-interfaces",
    area: "ai",
    field: "Trustworthy AI Agents",
    question: "How much evidence should an AI agent need before it is allowed to take action?",
    short: [
      "I want to explore methods for building agents that can interact with unfamiliar software applications while maintaining reliable and verifiable behaviour.",
      "This includes application discovery, API reconstruction, action validation, permission boundaries and human approval for consequential operations.",
    ],
    visual: "actionbridge",
    text: "An agent can learn how software behaves by using it and watching what it sends. What it sees is always a sample. An action learned from three recordings may fail on the fourth, and the software can change a week later. I want to know how much evidence makes a learned action safe to run, and how an agent can tell that its evidence has gone stale.",
    shown: [
      "ActionBridge treats every learned action as a claim that needs proof. On its first application, a strict rule held back six actions that were fine, and one narrow exception freed them. That was one application and one judgment. It should be a measured trade between actions wrongly held back and actions wrongly let through.",
    ],
    test: "I would take applications whose API is documented, hide the documentation and let the tool rebuild it from the screens. Then I would count what it found, what it missed and what it got wrong as the number of recordings grows. The baseline is an agent that reads the screen and clicks.",
    bring: "A working system that has mapped a full business application, with the evidence kept for every operation and a person’s click tied to each request.",
    bringLinks: [
      { label: "ActionBridge", href: "/work/actionbridge" },
      { label: "The discovery model in the lab", href: "/research#discovery" },
    ],
    papers: [
      { label: "APISENSOR: Robust Discovery of Web API from Runtime Traffic Logs", href: "https://arxiv.org/abs/2603.23852", note: "Groups raw traffic into an application’s APIs without labels, at an F1 score of about 95% on six web applications. What makes one of those APIs safe to act on is my question." },
      { label: "WALT: Web Agents that Learn Tools", href: "https://arxiv.org/abs/2510.01524", note: "Turns what a site can already do, such as search, filter and post, into tools an agent can call." },
      { label: "The Tool Illusion: Rethinking Tool Use in Web Agents", href: "https://arxiv.org/abs/2604.03465", note: "A large retest. Tools the site itself offers helped every model, and tools that a model wrote helped mainly the weaker ones." },
      { label: "ToolContractGate: Versioned Trusted Contracts for Drift-Safe Agent Tool Invocation", href: "https://arxiv.org/abs/2610.33108", note: "Checks each call against a stored fingerprint of the API, and catches the drift it was given. The cases are synthetic." },
    ],
  },
  {
    id: "design-with-models",
    area: "ai",
    field: "AI-Assisted Engineering Design",
    question: "Can an AI design assistant identify missing engineering constraints before proposing a solution?",
    short: [
      "I am interested in AI systems that can interpret engineering specifications, identify missing requirements and evaluate design decisions against electrical, thermal, mechanical and operational constraints.",
    ],
    visual: "pulsed-power-supply",
    text: "A language model can propose a converter in seconds, and a simulator can check it against the specification. The specification is the weak point. I designed a pulsed supply that was specified as 800 V and 35 A. Nothing in those two numbers mentions power-on, when the simulated link swung to about 1,300 V, above what its transistors can take.",
    test: "I would take complete converter specifications and remove one requirement at a time. Then I would count how often the model asks for it, and how often the design would have failed without it. The baseline is a fixed checklist.",
    bring: "That design study, and products built on the same split. In SyncX the model proposes an action, and a deterministic engine decides whether it may run.",
    bringLinks: [
      { label: "Pulsed Power Supply", href: "/work/pulsed-power-supply" },
      { label: "SyncX", href: "/work/mindsyncx-platform" },
    ],
    papers: [
      { label: "PowerFix: Physics-Guided Iterative Repair for LLM-Assisted Power Converter Design", href: "https://arxiv.org/abs/2611.33712", note: "A model ranks the repairs for a failing design, and a compiler applies and checks them. Its authors note that a repair can pass every check and still miss a requirement." },
      { label: "HWE-Bench: Can Language Models Perform Board-level Schematic Designs?", href: "https://arxiv.org/abs/2603.18102", note: "300 board-level design tasks, each with its full requirements. Incomplete ones are the open part." },
      { label: "Ambig-SWE: Interactive Agents to Overcome Underspecificity in Software Engineering", href: "https://arxiv.org/abs/2502.13069", note: "Finds that models struggle to tell a complete instruction from an incomplete one, in software." },
    ],
  },
  {
    id: "sure-enough",
    area: "ml",
    field: "Model Evaluation Under Rare Events",
    question: "How do we evaluate an AI system when the most important failures are rarely observed?",
    short: [
      "Many machine learning systems perform well on standard test datasets but struggle with unusual conditions.",
      "I want to explore evaluation strategies, uncertainty estimation, calibration and targeted testing methods for rare but consequential events.",
    ],
    visual: "hand-hygiene-vision",
    text: "A clinic’s phone agent has to pass every emergency to staff. In the calls we reviewed it did. That proves less than it seems: even a hundred emergencies without a miss would leave room for a true miss rate of 3%. Nobody can wait for enough real emergencies to find out. I want to know how far simulated failures can be mixed with the few real ones before the estimate can no longer be believed.",
    test: "I would build an interval from both kinds of case, then check on real failures held out from the start that it covers the truth as often as it claims. The baseline is the interval from the real cases alone, which is safe and often too wide to use.",
    bring: "A stress set of videos that changed a benchmark’s ranking, a bootstrap test ahead of every release, and a voice pilot reviewed call by call.",
    bringLinks: [
      { label: "HAigenie", href: "/work/hand-hygiene-vision" },
      { label: "Clinic Voice Agent", href: "/work/voice-agent" },
      { label: "The release test in the lab", href: "/research#release" },
    ],
    papers: [
      { label: "Measuring Five-Nines Reliability: Sample-Efficient LLM Evaluation in Saturated Benchmarks", href: "https://arxiv.org/abs/2605.11209", note: "Searches for the places where failures cluster, with up to 156 times fewer trials." },
      { label: "Evaluating Real-Time Voice Agents: A Survey from Component Quality to Grounded Outcomes", href: "https://arxiv.org/abs/2609.30798", note: "Only 13 of the 91 evaluations it covers check what the agent did." },
      { label: "Leakage-Robust Evaluation and Data-Scale Sensitivity of Attention-Enhanced Multi-Task Learning for Joint Fault Diagnosis and Remaining Useful Life Estimation", href: "https://arxiv.org/abs/2607.16493", note: "Shows how careless data splits turn 20 to 60% accuracy into 99.9%." },
    ],
  },
  {
    id: "connected-cars",
    area: "data",
    field: "Electric Vehicle Reliability",
    question: "Can real-world driving data help predict the long-term reliability of electric vehicle power electronics?",
    short: [
      "I am interested in connecting connected-vehicle telematics and real-world driving patterns with the operating conditions, degradation and lifetime of EV power conversion systems.",
    ],
    visual: "telematics-at-scale",
    text: "The lifetime of a converter is usually predicted from a few standard drive cycles. Connected cars record millions of real trips, but only a point every few seconds, and the short bursts of current that heat the switches fall between the points.",
    test: "I would take drives recorded many times a second, thin them to one point every three seconds, and compare the lifetimes predicted from each. The baseline is a standard drive cycle. If the thinned trips come closer to the truth than the cycle does, a whole state’s driving becomes usable.",
    bring: "A pipeline that rebuilt 121 million trips and tied them to their roads, and a year leading driver assistance for an electric car.",
    bringLinks: [
      { label: "Telematics at Scale", href: "/work/telematics-at-scale" },
      { label: "Road Conflation", href: "/work/map-conflation" },
      { label: "EcoCAR Driver Assistance", href: "/work/autonomous-ev" },
    ],
    papers: [
      { label: "Real-Life Mission Profile-Oriented Lifetime Estimation of a SiC Interleaved Bidirectional HV DC/DC Converter for Electric Vehicle Drivetrains", href: "https://doi.org/10.1109/JESTPE.2021.3083198", note: "Predicts lifetime from three recorded drives, where earlier studies used only standard cycles." },
      { label: "Physics Informed Surrogate Model for Lifetime Prediction in Power Electronics Assembly based on Mission Profiles", href: "https://www.iisb.fraunhofer.de/content/dam/iisb2014/en/Documents/presentations/2026/CIPS-2026-Bose.pdf", note: "A learned stand-in for the thermal simulation, fast enough to run over long and varied driving." },
    ],
  },
];
