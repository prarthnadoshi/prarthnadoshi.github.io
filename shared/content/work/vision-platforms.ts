import type { WorkStory } from "../model";

const lead = "Vehicle Tracking is a video analytics prototype that reads vehicle number plates across multiple cameras and reconstructs the routes taken by individual vehicles.";

export const visionPlatforms: WorkStory = {
  slug: "vision-platforms",
  title: "Vehicle Tracking: reconstructing vehicle routes from number plates on a CPU-only laptop",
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
  result: "License-plate-based vehicle tracking and route reconstruction across multiple camera feeds.",
  brief: [
    lead,
    "The complete video-processing pipeline runs on a laptop without a dedicated graphics card. It detects vehicles, tracks them across frames, reads their number plates, confirms readings over multiple observations, and links sightings across cameras to reconstruct a vehicle’s movement.",
    "The system also supports watchlist alerts and audited vehicle searches. Every search must include a declared purpose, and every query is recorded in a hash-chained audit log.",
    "I scoped the prototype and led its development with another developer, taking it from initial planning to a working system in under two weeks.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs." },
      { name: "My role", text: "Project Manager, responsible for scope, accuracy requirements, and delivery." },
      { name: "Team", text: "One additional developer and me." },
      { name: "Timeline", text: "August 2026 to September 2026." },
      { name: "Status", text: "Working prototype." },
      {
        name: "Technologies",
        text: "Python, ONNX Runtime, YOLOX, YOLOv9, PP-OCRv4, NATS, PostgreSQL, TimescaleDB, PostGIS, FastAPI, React, and Docker.",
      },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "A vehicle’s movement may be recorded by several cameras distributed across a location or road network. Each camera sees only a portion of the route, and the same vehicle may appear under different lighting, viewing angles, and image conditions.",
            "Reconstructing a route therefore requires more than detecting a number plate once. The system needs to identify the same vehicle across multiple observations, account for recognition errors, and reject movements that are physically implausible.",
            "There is also an accountability requirement. A system that can reconstruct where a vehicle has been must control who can search for that information and record why each search was performed.",
            "The additional constraint was computational: everything had to run on an ordinary four-core laptop with 16 GB of memory and no GPU.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { value: "0.023 seconds", label: "Time to reconstruct a route", evidence: ["E-MSXB-092"] },
            { value: "117 seconds", label: "Previous query time", evidence: ["E-MSXB-092"] },
            { before: "Approximately", value: "5,000×", label: "Query speed improvement", evidence: ["E-MSXB-092"] },
            { value: "87.5%", label: "Vehicle plate-reading accuracy", evidence: ["E-MSXB-085"] },
            { value: "107 ms", label: "Median plate-reading time", evidence: ["E-MSXB-085"] },
            { before: "Up to", value: "15", label: "Camera capacity tested" },
          ],
        },
        {
          kind: "text",
          text: [
            "The 87.5% result was measured on held-out synthetic video. The performance figures should therefore be understood as prototype evaluation results, not field accuracy on live road networks.",
          ],
        },
      ],
      work: [
        {
          kind: "parts",
          numbered: true,
          parts: [
            {
              title: "A complete vision pipeline without a GPU",
              text: [
                "The system uses several lightweight models and processing stages:",
                [
                  "YOLOX-Tiny detects vehicles.",
                  "A Kalman filter tracks them across frames.",
                  "YOLOv9 identifies number-plate regions.",
                  "PP-OCRv4 reads the plate characters.",
                  "ONNX Runtime executes the models on the CPU.",
                ],
                "Video decoding and recognition run close to the camera group. This avoids repeatedly transferring large video frames between backend services.",
                "Only confirmed sightings need to move through the rest of the system.",
              ],
            },
            {
              title: "Confirming plate readings across multiple frames",
              text: [
                "A single OCR result may contain incorrect characters, particularly when plates are blurred, partially covered, or viewed from an angle.",
                "The system therefore aggregates readings across multiple frames and confirms a plate only when enough observations agree.",
                "It also checks the result against the structure of Indian registration numbers.",
                "This allows the system to reject implausible readings and use repeated visual evidence to identify the vehicle more reliably.",
              ],
            },
            {
              title: "Reconstructing routes using physical constraints",
              text: [
                "Once sightings are confirmed, the route API links them into a sequence of camera observations.",
                "It considers the time between sightings and whether a vehicle could plausibly travel between the corresponding locations in that interval.",
                "Links that violate the configured travel constraints are rejected rather than included in the reconstructed route.",
                "This prevents a sequence of matching plate strings from automatically becoming a route when the movement itself is implausible.",
              ],
            },
            {
              title: "Watchlist matching despite recognition errors",
              text: [
                "A plate may occasionally be read with one or more character substitutions.",
                "The watchlist matcher accounts for common OCR confusions, including characters such as 0 and O.",
                "This helps identify likely matches without relying entirely on exact string equality.",
                "A plate can therefore be compared against a watchlist even when a minor recognition error occurs.",
              ],
            },
            {
              title: "A unified control-room interface",
              text: [
                "The web console combines live camera feeds, a map, vehicle sightings, and watchlist alerts.",
                "Completed routes can be exported as PDFs, spreadsheets, or raw data for further analysis.",
                "This brings monitoring and historical route investigation into the same interface.",
              ],
            },
          ],
        },
      ],
      architecture: [
        {
          kind: "text",
          text: [
            "Five FastAPI services exchange events through NATS JetStream. PostgreSQL, TimescaleDB, and PostGIS store sightings, alerts, spatial information, and the audit chain.",
          ],
        },
        { kind: "diagram", diagram: "vision-platforms" },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "The prototype was evaluated using held-out synthetic video, with performance measured per frame and per tracked vehicle.",
            "Route reconstruction was tested against seeded routes, including examples where physically impossible links had to be rejected.",
            "The implementation included more than 2,200 unit tests and browser tests that also inspect the interface for accessibility issues.",
            "A backup restore was also tested, completing in approximately 16 seconds.",
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            [
              "Process video near the cameras",
              "Send frames through multiple services",
              "Video is expensive to move; confirmed events are much smaller.",
            ],
            ["Keep face search disabled", "Release it with a warning", "The face-recognition prototype had not met its accuracy requirements."],
            ["Deduplicate watchlist alerts", "Alert on every sighting", "Prevents repeated alarms for a vehicle remaining in the same area."],
            ["Purpose-based audited searches", "Unrestricted historical search", "Adds accountability to access to vehicle-location information."],
          ],
        },
      ],
      security: [
        {
          kind: "parts",
          parts: [
            {
              title: "A complete audit trail for every search",
              text: [
                "The system requires a search purpose before a user can query vehicle movement.",
                "Seven roles share 23 permissions, separating who may search, who may review, and who may approve access.",
                "Every search is recorded in a hash-chained audit log. Each entry contains the hash of the previous entry, so modifying an earlier record breaks the chain.",
                "Privileged accounts also require a second authentication factor.",
              ],
            },
            {
              title: "Face search stays switched off",
              text: [
                "Face search remained disabled because it had not met its accuracy floors. The design requires human confirmation for every candidate if that feature is enabled.",
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "The system is a working prototype on a single laptop.",
            "The next step is to measure plate reading on recorded road traffic, because the current accuracy comes from synthetic video.",
            "After that comes decoding the video in hardware, to go beyond the 15 cameras tested so far.",
          ],
        },
      ],
    },
  },
  tools: ["Python", "ONNX Runtime", "YOLOX", "YOLOv9", "PP-OCRv4", "NATS", "PostgreSQL", "TimescaleDB", "PostGIS", "FastAPI", "React", "Docker"],
  links: [{ label: "MindSyncX Labs", href: "https://mindsyncx.com" }],
  description: "Vehicle routes rebuilt from number plates on a laptop CPU, with a vote on every plate, a stated purpose for every search and an audit trail.",
};
