import type { WorkStory } from "../model";

export const visionPlatforms: WorkStory = {
  slug: "vision-platforms",
  title: "Vehicle tracking: routes rebuilt from number plates on a laptop CPU",
  area: "ml",
  topics: ["Computer vision", "Edge AI", "Private AI"],
  org: "MindSyncX Labs",
  role: "mindsyncx-cognisun",
  card: {
    kind: "Computer-vision prototype",
    year: 2026,
    text: "A system that reads number plates across cameras and rebuilds the route a vehicle took, on one laptop with no graphics card.",
    mark: { value: "Working prototype", label: "From plan to running system in under two weeks" },
  },
  result: "Give it a number plate and it rebuilds the vehicle’s route across cameras, on one laptop with no graphics card. A search has to state its purpose, and every search is logged.",
  brief: [
    "The system answers a question about where a vehicle has been, which makes accuracy and accountability the same problem. A wrong match has a person at the other end of it.",
    "I scoped the prototype and led it from plan to working system in under two weeks. Everything had to run on one laptop, so each model and each service was chosen for what it asks of the processor.",
  ],
  facts: { role: "Project manager: scope, accuracy floors, delivery", team: "A second developer and me", period: "Aug 2026 to Sep 2026", status: "Working prototype" },
  tech: [
    { name: "A full pipeline on a CPU", text: "YOLOX-Tiny finds vehicles, a Kalman tracker follows them, YOLOv9 finds the plate and PP-OCRv4 reads it. All of it runs on ONNX Runtime with no GPU." },
    { name: "Reads that vote", text: "A plate counts only when its text fits the grammar of Indian plates and wins a vote across several frames." },
    { name: "Routes that obey physics", text: "The route query links sightings into a path and rejects any link the vehicle could not have driven in the time between them." },
    { name: "Expecting to misread", text: "Watchlist matching weighs common confusions such as 0 and O, so one wrong character does not lose a vehicle." },
    { name: "Every search leaves a trace", text: "A search has to declare its purpose, and a hash-chained log shows if a past entry was changed. Seven roles separate who may look from who may approve." },
    { name: "One screen for the control room", text: "A map, a wall of live video and the alerts share one web console. A finished route leaves it as a PDF, a spreadsheet or raw data." },
  ],
  diagram: "vision-platforms",
  results: [
    { value: "0.023 s", label: "to rebuild a route", context: "Down from 117 seconds, about 5,000 times faster, after work on the query.", evidence: ["E-MSXB-092"] },
    { value: "< 2 weeks", label: "from plan to working prototype", context: "Plate reading, watchlist alerts and route reconstruction on one laptop.", evidence: ["E-MSXB-081", "E-MSXB-083"] },
    { value: "87.5%", label: "of vehicles with their plate read", context: "On held-out synthetic video, at a median of 107 ms on the CPU.", evidence: ["E-MSXB-085"] },
  ],
  decisions: [
    { chose: "Decoding and reading in one process per camera group", over: "passing frames between services", because: "Video is heavy and events are light, so only events cross the message bus." },
    { chose: "Face search disabled until it earns its place", over: "shipping it with a warning", because: "It missed the accuracy floors set for it. When it is on, a person confirms every candidate." },
    { chose: "One alert per plate, camera and five minutes", over: "an alert for every sighting", because: "A car that waits at a light would raise the same alarm again and again, and people stop reading alarms that repeat." },
  ],
  tested: [
    "The plate reader on held-out synthetic video, scored per frame and per tracked vehicle.",
    "Route reconstruction on seeded routes, including links that had to be rejected as impossible.",
    "More than 2,200 unit tests, and browser tests that also check the console for accessibility.",
    "A restore from backup, timed at about 16 seconds.",
  ],
  notes: [
    { heading: "Services", points: [
      "Five FastAPI services exchange events over NATS JetStream. PostgreSQL with TimescaleDB and PostGIS stores sightings, alerts and the audit chain.",
      "The laptop has four cores and 16 GB of memory, and handled up to 15 cameras with software decoding.",
      "The watchlist refreshes every 30 seconds, and alerts went out in a median of 13.7 ms on the test fixtures.",
    ] },
    { heading: "Access and audit", points: [
      "Seven roles share 23 permissions. A search needs the right one and a purpose from a fixed list.",
      "Each entry in the log carries the hash of the entry before it, so a change in the past breaks the chain.",
      "Privileged accounts sign in with a second factor.",
    ] },
  ],
  questions: [
    "How much evidence should a system need before it tells anyone where a vehicle has been?",
    "How does accuracy move with camera angle, light and dirt on real roads?",
    "Could someone outside the organization verify the audit trail without seeing the data?",
  ],
  tools: ["Python", "ONNX Runtime", "YOLOX", "YOLOv9", "PP-OCRv4", "NATS", "PostgreSQL", "TimescaleDB", "PostGIS", "FastAPI", "React", "Docker"],
  links: [{ label: "MindSyncX products", href: "https://mindsyncx.com" }],
  description: "Vehicle routes rebuilt from number plates on a laptop CPU, with a vote on every plate, a stated purpose for every search and an audit trail.",
};
