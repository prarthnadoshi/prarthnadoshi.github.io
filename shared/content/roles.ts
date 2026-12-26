import type { RoleStory } from "./model";

/** Newest first. */
export const roles: RoleStory[] = [
  {
    slug: "mindsyncx-cognisun",
    title: "Project Manager, AI Products",
    org: "MindSyncX Labs and Cognisun Inc.",
    orgShort: "MindSyncX and Cognisun",
    fact: "Eight products, five of them in production",
    start: "Feb 2026",
    end: "present",
    startIso: "2026-02",
    location: "Ahmedabad, India",
    brief: [
      "I lead the development and delivery of eight AI and software products across two technology companies, working across product strategy, technical planning, engineering, evaluation and deployment.",
      "MindSyncX Labs develops AI-powered business solutions, while Cognisun focuses on enterprise software, including business operations and CRM platforms.",
      "My responsibilities cover the complete product lifecycle, from understanding business requirements and defining technical scope to coordinating development teams, evaluating solutions, managing releases and supporting production systems.",
    ],
    dossier: {
      text: "I lead eight AI and software products at two companies, from requirements and technical planning to evaluation, release and production support. Five of them are in production.",
      points: [
        { name: "Product delivery", text: "Turn business requirements into specifications, roadmaps and acceptance criteria, and coordinate developers, QA, design, architecture and clients." },
        { name: "ActionBridge", text: "Designed and built a system that learned 244 actions of a web application in one session, without code written for it. Every action is verified, and a person approves each change." },
        { name: "SyncX", text: "Raised the answers judged correct from 72% to 92% with fixed test sets, model-based judging and significance testing." },
        { name: "OM365", text: "Moved five organizations to the rebuilt business operations platform in a single cutover, three months after development began." },
        { name: "Healthcare voice AI", text: "Evaluated eleven vendors for a clinic’s phone receptionist and led it through a pilot on test patient records into acceptance testing." },
        { name: "More products", text: "Workmate for private documents, a travel CRM, a multilingual business card reader, camera attendance and vehicle tracking." },
        { name: "Infrastructure", text: "Run CI/CD on GitLab and GitHub, Docker on AWS and Azure, backups proven by restoring them, release approval and rollback." },
      ],
    },
    results: [
      { value: "92%", label: "of answers judged correct on SyncX", context: "On our test set, up from 72% before the evaluation program I led.", evidence: ["E-OWN-004"] },
      { value: "244", label: "actions learned from one application", context: "By ActionBridge, in one discovery and without code written for that application.", evidence: ["E-REA-001", "E-REA-002"] },
      { value: "5", label: "organizations moved in one cutover", context: "To the rebuilt OM365 platform, three months after development began.", evidence: ["E-MSXP-127", "E-MSXP-135"] },
    ],
    contributions: [
      {
        title: "AI product development and delivery",
        items: [
          "Lead eight AI and software products across multiple domains, with five successfully deployed to production.",
          "Translate business requirements into product specifications, technical roadmaps, milestones and measurable acceptance criteria.",
          "Coordinate multidisciplinary teams comprising backend, frontend, AI/ML, voice, computer vision and mobile developers, alongside QA, design and solution architecture.",
          "Manage client communication, delivery expectations, technical dependencies and product priorities.",
        ],
      },
      {
        title: "ActionBridge: Autonomous web application discovery for AI agents",
        project: "actionbridge",
        items: [
          "Designed and developed ActionBridge, a system that enables AI agents to interact with previously undocumented web applications.",
          "Built a discovery mechanism that learned 244 application actions in a single discovery session without requiring application-specific code.",
          "Reverse-engineered browser network requests to identify application operations and convert them into documented, reusable APIs.",
          "Introduced action verification and human approval before executing state-changing operations.",
        ],
      },
      {
        title: "SyncX: AI-powered RAG and agent platform",
        project: "mindsyncx-platform",
        items: [
          "Led an evaluation and improvement initiative that increased the proportion of answers judged correct from 72% to 92%.",
          "Introduced fixed evaluation datasets, model-based judging, significance testing and structured quality assessment.",
          "Worked on retrieval quality, answer grounding and multi-tenant AI workflows.",
        ],
      },
      {
        title: "OM365: Enterprise business operations platform",
        project: "om365",
        items: ["Coordinated the redevelopment and migration of a platform for projects, people, attendance and payroll.", "Successfully moved five organizations to the rebuilt platform in a single cutover, three months after development began."],
      },
      {
        title: "Healthcare voice AI",
        project: "voice-agent",
        items: [
          "Evaluated eleven voice AI vendors for a clinic’s automated phone receptionist.",
          "Led the selection, integration and development process through a functional pilot using test patient records.",
          "The pilot progressed into acceptance testing.",
        ],
      },
      {
        title: "More products",
        products: [
          { name: "Workmate", parts: [{ text: "Private document intelligence with cited answers, supporting cloud and on-premises deployment", project: "workmate" }] },
          { name: "Travel CRM", parts: [{ text: "Multi-role travel management platform with sales, booking and finance workflows", project: "hospitality-crm" }] },
          { name: "Business Card Reader", parts: [{ text: "Multilingual document AI for extracting business card information", project: "document-ai" }] },
          { name: "Computer Vision Solutions", parts: [{ text: "Camera-based attendance recognition", project: "camera-attendance" }, { text: "vehicle tracking prototypes", project: "vision-platforms" }] },
        ],
      },
      {
        title: "Infrastructure and release management",
        items: [
          "Manage deployment workflows and CI/CD pipelines using GitLab and GitHub.",
          "Work with AWS and Azure infrastructure, Docker and production environments.",
          "Oversee backup procedures and validate recovery through actual restoration tests.",
          "Establish release approval, acceptance testing and rollback practices.",
        ],
      },
    ],
    visual: "mindsyncx-platform",
    skills: ["AI Product Management", "Project Management", "Product Roadmaps", "Requirements Engineering", "LLM Evaluation", "RAG", "AI Agents", "API Reverse Engineering", "Browser Automation", "Voice AI", "Vendor Evaluation", "Client Management", "Release Management", "CI/CD", "AWS", "Azure", "Docker"],
    description: "Leading the development and delivery of eight AI and software products at MindSyncX Labs and Cognisun, and building ActionBridge, which opens web applications to AI agents.",
  },
  {
    slug: "datakalp",
    title: "Data Scientist",
    org: "Datakalp",
    orgShort: "Datakalp",
    fact: "Video AI for hand hygiene, tested and calibrated",
    start: "Aug 2024",
    end: "Jan 2026",
    startIso: "2024-08",
    endIso: "2026-01",
    location: "Bengaluru, India",
    brief: [
      "Worked on machine learning and computer vision solutions, focusing on model development, inference optimization, evaluation, calibration and embedded signal processing.",
      "My primary project involved HAigenie, a computer vision platform designed to monitor and assess hand hygiene compliance in healthcare environments.",
    ],
    dossier: {
      text: "Machine learning and computer vision, mainly for HAigenie, which monitors hand hygiene in healthcare from video.",
      points: [
        { name: "Inference", text: "Redesigned the two-stage video pipeline (MobileNetV2 and GRU) so that every model version runs through the same framework." },
        { name: "Evaluation", text: "Built a benchmark of 780 manually labeled videos and compared four model versions. The selected one reached a best F1 of 0.86 at 10% temporal overlap." },
        { name: "Calibration", text: "Brought all hand-washing steps to one decision threshold with logistic regression, with F1 within 0.01 on held-out segments." },
        { name: "Training", text: "Mined hard examples from about 1.5 million frames, and fine-tuned a Multiscale Vision Transformer on about 12,300 clips to 84.6% accuracy on unseen ones." },
        { name: "Predictive maintenance", text: "Wrote a streaming C library for ARM with CMSIS-DSP that computes 59 vibration features per channel to help find mechanical faults early." },
      ],
    },
    results: [
      { value: "0.86", label: "best F1 for a step", context: "From the selected model, at 10% overlap on the benchmark of 780 videos.", evidence: ["E-DK-028", "E-DK-029", "E-DK-018"] },
      { value: "6 to 1", label: "thresholds after calibration", context: "Six fitted curves share one threshold, and F1 on held-out segments stayed within 0.01 for every step.", evidence: ["E-DK-035", "E-DK-038"] },
      { value: "59", label: "vibration features per channel", context: "Computed as the signal streams in, in C for ARM.", evidence: ["E-DK-076", "E-DK-080"] },
    ],
    contributions: [
      {
        title: "HAigenie: Computer vision for hand hygiene monitoring",
        project: "hand-hygiene-vision",
        items: [
          "Redesigned the inference pipeline of a two-stage video recognition system using MobileNetV2 and GRU architectures.",
          "Developed a standardized inference framework that allowed multiple model versions to run through the same processing pipeline.",
          "Created a benchmark dataset of 780 manually labelled videos to evaluate and compare four model versions.",
          "Achieved a best F1 score of 0.86 on the selected model at 10% temporal overlap.",
          "Developed a calibration approach using logistic regression for individual hand-washing steps, enabling a shared decision threshold while maintaining F1 variation within 0.01 on held-out segments.",
          "Implemented hard-example mining in PyTorch to identify difficult and uncertain predictions across approximately 1.5 million frames.",
          "Fine-tuned a Multiscale Vision Transformer (MViT) on approximately 12,300 video clips, achieving 84.6% accuracy on unseen clips.",
        ],
      },
      {
        title: "Embedded signal processing and predictive maintenance",
        project: "vibration-feature-library",
        items: [
          "Developed a streaming C library for ARM-based embedded systems to calculate 59 vibration features per sensor channel.",
          "Implemented signal-processing functionality using CMSIS-DSP for real-time machine condition monitoring.",
          "Focused on extracting vibration characteristics that could help identify early indicators of mechanical faults.",
        ],
      },
    ],
    visual: "hand-hygiene-vision",
    skills: ["Python", "PyTorch", "TensorFlow", "Keras", "MobileNetV2", "GRU", "MViT", "Computer Vision", "Video Understanding", "Model Evaluation", "Probability Calibration", "Hard-Example Mining", "Embedded C", "CMSIS-DSP", "Predictive Maintenance"],
    description: "Data scientist at Datakalp: computer vision benchmarks and calibration for HAigenie, and a vibration DSP library in C for ARM.",
  },
  {
    slug: "vtti",
    title: "Junior Data Scientist & Graduate Research Assistant",
    titleShort: "Graduate Research Assistant",
    org: "Virginia Tech Transportation Institute (VTTI)",
    orgShort: "VTTI",
    fact: "59 billion GPS points, two IEEE papers",
    start: "Aug 2023",
    end: "Aug 2024",
    startIso: "2023-08",
    endIso: "2024-08",
    location: "Blacksburg, Virginia, USA",
    brief: [
      "Worked on large-scale transportation data engineering and connected-vehicle research in collaboration with the Virginia Department of Transportation.",
      "My research focused on processing connected-vehicle telematics data, reconstructing complete vehicle trips and matching GPS observations to road network information.",
    ],
    dossier: {
      text: "Data engineering and connected-vehicle research with the Virginia Department of Transportation.",
      points: [
        { name: "Trip data", text: "Rebuilt 121 million complete trips from 59 billion GPS points in about 70,000 files with Python, DuckDB, Dask and SLURM. More than 30% of the trips were split across files." },
        { name: "Road matching", text: "Reached about 96% trip-to-road coverage on OpenStreetMap with spatial indexing and k-d trees, and compared its roads with the state’s own maps." },
        { name: "Vehicle events", text: "Mapped about 83 million records of braking, stability and seat belt events." },
        { name: "Research", text: "Contributed to two IEEE ITSC 2025 papers, evaluated HERE and TomTom on recorded trips, and built an R Shiny application for traffic trends." },
      ],
    },
    results: [
      { value: "59 billion", label: "GPS observations processed", context: "24 weeks of data from across Virginia, spread over a year.", evidence: ["E-VTTI-025", "E-VTTI-023", "E-VTTI-005"] },
      { value: "121 million", label: "complete vehicle trips reconstructed", context: "From approximately 70,000 source files.", evidence: ["E-VTTI-025", "E-VTTI-005", "E-VTTI-023"] },
      { value: "96%", label: "trip-to-road matching coverage", context: "Approximately, on OpenStreetMap road segments.", evidence: ["E-VTTI-053", "E-VTTI-050", "E-VTTI-051", "E-VTTI-052"] },
      { value: "Two", label: "IEEE ITSC 2025 publications", context: "On telematics at scale and on road network conflation.", evidence: ["E-VTTI-067", "E-VTTI-075"] },
    ],
    contributions: [
      {
        title: "Large-scale connected-vehicle data processing",
        project: "telematics-at-scale",
        items: [
          "Processed approximately 59 billion GPS observations collected from connected vehicles across Virginia.",
          "Developed scalable data pipelines to reconstruct 121 million complete vehicle trips from approximately 70,000 source files.",
          "Addressed data fragmentation issues, where more than 30% of trips were distributed across multiple files.",
          "Used Python, DuckDB, Dask and SLURM-based computing infrastructure to process large datasets efficiently.",
          "Organized reconstructed trips into structured, research-ready datasets.",
        ],
      },
      {
        title: "Road network matching and geospatial analysis",
        project: "map-conflation",
        items: [
          "Developed large-scale workflows to associate GPS observations with OpenStreetMap road segments.",
          "Achieved approximately 96% trip-to-road matching coverage.",
          "Worked with OpenStreetMap ways, tags and relations using spatial indexing and k-d tree-based matching.",
          "Compared road network information with state-maintained road maps, contributing to road conflation research.",
          "Processed and mapped approximately 83 million vehicle event records, including braking, stability and seat-belt-related events.",
        ],
      },
      {
        title: "Research and data visualization",
        papers: true,
        items: [
          "Contributed to two IEEE ITSC 2025 research publications.",
          "Evaluated HERE and TomTom mapping services using recorded vehicle trajectories.",
          "Developed reusable mapping service integrations.",
          "Built an interactive R Shiny application for exploring transportation and traffic trends.",
          "Implemented data validation and reconciliation checks throughout the processing pipeline.",
        ],
      },
    ],
    visual: "telematics-at-scale",
    skills: ["Python", "SQL", "DuckDB", "Dask", "SLURM", "Parquet", "OpenStreetMap", "Geospatial Data Processing", "Map Matching", "HERE Maps", "TomTom", "R Shiny", "Large-Scale Data Engineering"],
    description: "Graduate research assistant at VTTI: 59 billion connected-car GPS points rebuilt into whole trips, behind two IEEE ITSC papers.",
  },
  {
    slug: "ecocar",
    title: "Connected and Automated Vehicle Team Lead",
    org: "Hokie Electric Vehicle Team, Virginia Tech",
    orgShort: "EcoCAR team",
    fact: "17 students, driver assistance for a Cadillac LYRIQ",
    start: "Aug 2022",
    end: "Jul 2023",
    startIso: "2022-08",
    endIso: "2023-07",
    location: "Blacksburg, Virginia, USA",
    brief: [
      "Led a team of 17 students working on connected and automated vehicle technologies as part of the EcoCAR EV Challenge, a competition supported by Argonne National Laboratory, the U.S. Department of Energy and General Motors.",
      "The project focused on designing advanced driver-assistance capabilities for an electric Cadillac LYRIQ.",
    ],
    dossier: {
      text: "Led 17 students in the EcoCAR EV Challenge, supported by Argonne National Laboratory, the U.S. Department of Energy and General Motors. The goal was driver assistance for an electric Cadillac LYRIQ.",
      points: [
        { name: "Leadership", text: "Coordinated three groups for sensors, algorithms and V2X with simulation, and owned five major competition deliverables." },
        { name: "System design", text: "Defined four Level 2 driver-assistance features with their sensors, speed ranges, conditions and limits." },
        { name: "Sensor fusion", text: "Tracked multiple objects from camera, radar and lidar, with Kalman filtering on highway driving data." },
        { name: "Toolchain and teaching", text: "Evaluated MathWorks and dSPACE, recorded camera data with RTMaps, and helped teach the team’s three-credit onboarding course." },
      ],
    },
    results: [
      { value: "17", label: "students led", context: "In three workgroups, with a system safety lead among them.", evidence: ["E-EV-012", "E-OWN-001"] },
      { value: "4", label: "driver-assistance features specified", context: "For a production electric car.", evidence: ["E-EV-041", "E-EV-042", "E-EV-046"] },
      { value: "5", label: "competition deliverables owned", context: "From the toolchain check to the compute design report.", evidence: ["E-EV-020"] },
    ],
    contributions: [
      {
        title: "Technical leadership",
        items: [
          "Led 17 students across three technical groups: sensors, algorithms and V2X with simulation.",
          "Coordinated technical deliverables, system requirements, development activities and integration planning.",
          "Owned five major competition deliverables, including toolchain evaluation and compute architecture documentation.",
        ],
      },
      {
        title: "Autonomous vehicle system design",
        project: "autonomous-ev",
        items: [
          "Defined four Level 2 driver-assistance features for an electric Cadillac LYRIQ.",
          "Specified sensor requirements, operating speed ranges, system conditions and functional limitations for each feature.",
          "Worked on multi-object tracking using camera, radar and lidar data.",
          "Implemented sensor fusion concepts using Kalman filtering on highway driving data.",
        ],
      },
      {
        title: "Development and simulation",
        items: ["Evaluated MathWorks and dSPACE development toolchains.", "Worked with RTMaps for camera recording and data acquisition.", "Contributed to V2X communication and simulation workflows."],
      },
      {
        title: "Technical education",
        items: ["Helped teach autonomous vehicle technologies through the team’s three-credit onboarding course.", "Supported new members in understanding autonomous driving concepts, tools and development practices."],
      },
    ],
    visual: "autonomous-ev",
    skills: ["Autonomous Vehicles", "ADAS", "Sensor Fusion", "Camera, Radar and LiDAR", "Kalman Filtering", "MATLAB", "Simulink", "dSPACE", "RTMaps", "V2X", "System Requirements", "Technical Leadership"],
    description: "Led 17 students through Level 2 driver assistance for an electric Cadillac LYRIQ in the EcoCAR EV Challenge at Virginia Tech.",
  },
  {
    slug: "ram-enterprise",
    title: "Research and Development Engineer",
    org: "RAM Enterprise Ltd. (now Paramvir Power Solutions)",
    orgShort: "RAM Enterprise",
    fact: "Firmware and driver cards for industrial converters",
    start: "Jun 2021",
    end: "Jun 2022",
    startIso: "2021-06",
    endIso: "2022-06",
    location: "Gandhinagar, India",
    brief: [
      "Worked on industrial power electronics systems.",
      "The work included embedded firmware development, PCB design, gate-driver circuits, protection mechanisms and high-voltage power supply design.",
    ],
    dossier: {
      text: "Embedded firmware, gate-driver cards and high-voltage power supplies for industrial power electronics.",
      points: [
        { name: "Firmware", text: "Developed dsPIC30F firmware that fires six thyristors in step with the AC grid and protects against six fault conditions." },
        { name: "Hardware", text: "Designed and revised IGBT and MOSFET gate-driver cards in Altium Designer." },
        { name: "Testing", text: "Wrote the production tests for three control cards, from low voltage up to full line voltage, and validated driver cards up to 1,100 V for a 1,200 V-class component." },
        { name: "Pulsed power supply", text: "Designed the power stage of an 800 V, 35 A supply in MATLAB and Simulink, and simulated it from rectification to the load." },
      ],
    },
    results: [
      { value: "1,200 V", label: "transistor class on the driver cards", context: "Clamp tested to 1,100 V.", evidence: ["E-RAM-004", "E-RAM-006", "E-RAM-011", "E-RAM-061"] },
      { value: "6", label: "protection functions tested", context: "Voltage, current, phase and external interlocks.", evidence: ["E-RAM-021", "E-RAM-027", "E-RAM-028"] },
      { value: "820 V, 36 A", label: "pulses reached in simulation", context: "Against a rating of 800 V and 35 A.", evidence: ["E-RAM-048", "E-RAM-049"] },
    ],
    contributions: [
      {
        title: "Embedded firmware development",
        project: "power-electronics",
        items: [
          "Developed dsPIC30F-based firmware for controlling six thyristors synchronized with the AC grid.",
          "Implemented firing pulse generation and phase-control logic.",
          "Developed protection mechanisms covering six fault conditions, including voltage, current, phase and external interlocks.",
        ],
      },
      {
        title: "PCB and hardware development",
        items: ["Designed and revised PCBs using Altium Designer for IGBT and MOSFET gate-driver cards.", "Worked with high-voltage semiconductor driver circuits.", "Supported component selection, circuit revisions and hardware validation."],
      },
      {
        title: "Testing and validation",
        items: [
          "Developed production testing procedures for three different electronic control cards.",
          "Designed step-by-step testing processes, progressing from low-voltage checks to full line-voltage operation.",
          "Validated driver card protection and switching performance, including testing against voltage levels up to 1,100 V for a 1,200 V-class component.",
        ],
      },
      {
        title: "High-voltage pulsed power supply",
        project: "pulsed-power-supply",
        items: [
          "Designed the power stage of an 800 V, 35 A pulsed power supply using MATLAB and Simulink.",
          "Modelled the complete power conversion chain, from rectification and energy storage to switching and load delivery.",
          "Simulated operating conditions and investigated voltage transients and power-stage behaviour.",
        ],
      },
    ],
    visual: "power-electronics",
    skills: ["Embedded C", "dsPIC30F", "Thyristor Control", "Phase Control", "IGBT and MOSFET Gate Drivers", "PCB Design", "Altium Designer", "MATLAB", "Simulink", "Power Electronics", "Protection Systems", "High-Voltage Testing"],
    description: "R&D engineer in industrial power electronics: dsPIC firing firmware, IGBT driver boards, production tests and an 800 V pulsed supply.",
  },
];

export const roleBySlug = (slug: string) => roles.find((r) => r.slug === slug);

/** When a role ran: "Feb 2026 to present". */
export const roleDates = (r: { start: string; end: string }) => `${r.start} to ${r.end}`;

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const inFull = (iso: string) => `${months[Number(iso.slice(5)) - 1]} ${iso.slice(0, 4)}`;
/** The same with the months written out: "February 2026 to present". */
export const fullDates = (s: { startIso: string; endIso?: string }) => `${inFull(s.startIso)} to ${s.endIso ? inFull(s.endIso) : "present"}`;
