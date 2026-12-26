import type { WorkStory } from "../model";

export const visionPlatforms: WorkStory = {
  slug: "vision-platforms",
  title: "Vehicle Tracking: reconstructing vehicle routes from number plates",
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
    "A CPU-only video analytics prototype that reads number plates across cameras and reconstructs vehicle movements.",
    "Scoped and led development of a multi-camera vehicle-tracking prototype with one additional developer.",
    "The complete processing pipeline runs on a four-core laptop with 16 GB RAM and no dedicated GPU.",
    "The product combines plate recognition, cross-camera sightings, route reconstruction, watchlists and an audited search interface.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs" },
      { name: "My role", text: "Project Manager, scope, accuracy requirements and delivery" },
      { name: "Team", text: "One additional developer and me" },
      { name: "Timeline", text: "August 2026 to September 2026" },
      { name: "Status", text: "Working prototype" },
      { name: "Technologies", text: "Python, ONNX Runtime, YOLOX, YOLOv9, PP-OCRv4, NATS, PostgreSQL, TimescaleDB, PostGIS, FastAPI, React, Docker" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "Each camera captures only part of a vehicle’s movement, often under different lighting and viewing conditions.",
            "One OCR result may contain incorrect characters, so a plate must be confirmed across multiple observations.",
            "Route reconstruction must reject physically impossible movements.",
            "Searches of historical vehicle locations also require accountability and access controls.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "Reduced route reconstruction time from **117 seconds to 0.023 seconds**, approximately **5,000× faster**.",
            "Achieved **87.5% plate-reading accuracy** on held-out synthetic video.",
            "Median plate-reading time was **107 ms**.",
            "Tested capacity of up to **15 cameras**.",
            "Implemented more than **2,200 unit tests**.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Used YOLOX-Tiny for vehicle detection, Kalman filtering for tracking, YOLOv9 for plate detection and PP-OCRv4 for text recognition.",
            "Aggregated plate readings over multiple frames and checked them against Indian registration-number patterns.",
            "Reconstructed routes using time and physical travel constraints, rejecting implausible links.",
            "Added fuzzy watchlist matching for common OCR confusions such as 0 and O.",
            "Built a control-room interface combining camera feeds, a map, sightings and alerts.",
        ]] },
      ],
      architecture: [
        { kind: "diagram", diagram: "vision-platforms" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Evaluated plate recognition on held-out synthetic video.",
            "Tested route reconstruction against seeded routes, including impossible camera-to-camera transitions.",
            "Used unit tests and browser tests, including accessibility checks.",
            "Rehearsed a database backup restore, which completed in approximately 16 seconds.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Processed video near camera groups rather than transferring every frame between backend services.",
            "Kept face search disabled because it had not met the required accuracy thresholds.",
            "Deduplicated watchlist alerts to avoid repeated notifications for the same vehicle.",
            "Required a declared purpose for historical searches instead of allowing unrestricted lookup.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Seven user roles share 23 permissions for search, review and approval.",
            "Every vehicle search requires a purpose and is recorded in a hash-chained audit log.",
            "Privileged accounts require a second authentication factor.",
            "Face search remains disabled; any future activation requires human confirmation of candidates.",
        ]] },
      ],
    },
  },
  tools: ["Python", "ONNX Runtime", "YOLOX", "YOLOv9", "PP-OCRv4", "NATS", "PostgreSQL", "TimescaleDB", "PostGIS", "FastAPI", "React", "Docker"],
  links: [{ label: "MindSyncX Labs", href: "https://mindsyncx.com" }],
  description: "Vehicle routes rebuilt from number plates on a laptop CPU, with a vote on every plate, a stated purpose for every search and an audit trail.",
};
