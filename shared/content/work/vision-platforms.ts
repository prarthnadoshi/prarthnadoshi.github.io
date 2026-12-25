import type { WorkStory } from "../model";

export const visionPlatforms: WorkStory = {
  slug: "vision-platforms",
  title: "Vision AI: plate-based vehicle tracking and face attendance",
  area: "ml",
  topics: ["Computer vision", "Edge AI", "Private AI"],
  org: "MindSyncX Labs",
  role: "mindsyncx-cognisun",
  result: "Give it a number plate and it rebuilds the vehicle’s route across cameras, on one laptop with no graphics card. A second product marks attendance from live cameras and has run in a pilot.",
  brief: [
    "Both products answer a question about who or what passed a camera, which makes accuracy and accountability the same problem. A wrong match has a person at the other end of it.",
    "I scoped both, and led the vehicle-tracking prototype from plan to working system in under two weeks. I took the attendance product from requirements into a two-camera pilot, with the developer who built its recognition engine.",
  ],
  facts: { role: "Project manager: scope, accuracy floors, pilot, deployment", team: "A computer vision developer, a second developer and me", period: "Mar 2026 to Sep 2026", status: "Working prototype and a pilot" },
  tech: [
    { name: "A full pipeline on a CPU", text: "YOLOX-Tiny finds vehicles, a Kalman tracker follows them, YOLOv9 finds the plate and PP-OCRv4 reads it. All of it runs on ONNX Runtime with no GPU." },
    { name: "Reads that vote", text: "A plate counts only when its text fits the grammar of Indian plates and wins a vote across several frames." },
    { name: "Routes that obey physics", text: "The route query links sightings into a path and rejects any link the vehicle could not have driven in the time between them." },
    { name: "Expecting to misread", text: "Watchlist matching weighs common confusions such as 0 and O, so one wrong character does not lose a vehicle." },
    { name: "Every search leaves a trace", text: "A search has to declare its purpose, and a hash-chained log shows if a past entry was changed. Seven roles separate who may look from who may approve." },
    { name: "Framing beats a bigger model", text: "In the attendance product, doubling the detector’s input size barely helped. The frames were being squashed to fit it, and padding them to shape did far more." },
  ],
  diagram: "vision-platforms",
  results: [
    { value: "0.023 s", label: "to rebuild a route", context: "Down from 117 seconds, about 5,000 times faster, after work on the query.", evidence: ["E-MSXB-092"] },
    { value: "< 2 weeks", label: "from plan to working prototype", context: "Plate reading, watchlist alerts and route reconstruction on one laptop.", evidence: ["E-MSXB-081", "E-MSXB-083"] },
    { value: "70 to 120%", label: "more faces found", context: "On real ceiling-camera footage, once each frame was padded to shape and no longer squashed.", evidence: ["E-MSXB-067", "E-MSXB-142"] },
  ],
  decisions: [
    { chose: "Decoding and reading in one process per camera group", over: "passing frames between services", because: "Video is heavy and events are light, so only events cross the message bus." },
    { chose: "Face search disabled until it earns its place", over: "shipping it with a warning", because: "It missed the accuracy floors set for it. When it is on, a person confirms every candidate." },
    { chose: "A connector that installs nothing", over: "a VPN client at each site", because: "Remote cameras join a private mesh without admin rights, a browser login or anyone approving routes by hand." },
  ],
  tested: [
    "The plate reader on held-out synthetic video, scored per frame and per tracked vehicle.",
    "Route reconstruction on seeded routes, including links that had to be rejected as impossible.",
    "A sweep of the face-match threshold on the enrolled faces, which found the setting that let no impostor through and missed no genuine face.",
    "A restore from backup, timed at about 16 seconds.",
  ],
  notes: [
    { heading: "Vehicle tracking", points: [
      "Five FastAPI services exchange events over NATS JetStream. PostgreSQL with TimescaleDB and PostGIS stores sightings, alerts and the audit chain.",
      "On the synthetic test video the reader got 87.5% of plates per tracked vehicle, at a median of 107 ms.",
      "The laptop has four cores and 16 GB of memory, and handled up to 15 cameras with software decoding.",
      "The watchlist refreshes every 30 seconds, and alerts went out in a median of 13.7 ms on the test fixtures.",
    ] },
    { heading: "Face attendance", points: [
      "SCRFD detects faces and ArcFace turns each into a 512-number embedding, matched against the enrolled gallery.",
      "At a threshold of 0.35, 1.4% of impostors got through. At 0.40 none did. At 0.50 the system began to miss real people.",
      "First sighting counts as entry, and paired cameras at the gate record breaks and departure.",
      "Consent and retention settings are part of the admin side.",
    ] },
  ],
  questions: [
    "How much evidence should a system need before it tells anyone where a vehicle has been?",
    "How does accuracy move with camera angle, light and dirt on real roads?",
    "Does the match threshold hold on faces that had no part in setting it?",
    "Could someone outside the organization verify the audit trail without seeing the data?",
  ],
  tools: ["Python", "ONNX Runtime", "YOLOX", "YOLOv9", "PP-OCRv4", "ArcFace", "NATS", "PostgreSQL", "TimescaleDB", "PostGIS", "FastAPI", "React"],
  links: [{ label: "MindSyncX products", href: "https://mindsyncx.com" }],
  description: "Vehicle routes rebuilt from number plates on a laptop CPU, and face attendance from live cameras, with accuracy floors and an audit trail.",
};
