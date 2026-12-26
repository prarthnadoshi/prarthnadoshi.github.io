import type { WorkStory } from "../model";

export const cameraAttendance: WorkStory = {
  slug: "camera-attendance",
  title: "Camera Attendance: face recognition on existing CCTV cameras",
  area: "ml",
  topics: ["Computer vision", "Edge AI", "Private AI"],
  org: "MindSyncX Labs",
  role: "mindsyncx-cognisun",
  card: {
    kind: "Computer-vision product pilot",
    year: 2026,
    text: "An attendance product that recognizes enrolled people on live cameras and records when they arrive, take a break and leave.",
    mark: { value: "Live-camera pilot", label: "Two cameras, with up to 720 attendance snapshots a day from each" },
  },
  result: "Real-time face recognition and attendance tracking using enrolled identities and location validation.",
  brief: [
    "An attendance system that recognizes enrolled employees from live camera streams and converts confirmed sightings into attendance events.",
    "Managed development of an attendance product using existing site cameras rather than dedicated facial-recognition hardware.",
    "Worked with a computer-vision developer on requirements, codebase restructuring, containerization and pilot delivery.",
    "Separated face recognition from attendance calculation so the two could be tested independently.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "MindSyncX Labs" },
      { name: "My role", text: "Project Manager, requirements, planning, pilot and containerization" },
      { name: "Team", text: "Computer-vision developer and me" },
      { name: "Timeline", text: "March 2026 to September 2026" },
      { name: "Status", text: "Pilot on two live cameras" },
      { name: "Technologies", text: "Python, ONNX Runtime, SCRFD, ArcFace, FFmpeg, FastAPI, PostgreSQL, pgvector, Redis, Go, Docker" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "Existing CCTV cameras often capture faces from elevated angles, under varying lighting and at smaller image sizes.",
            "A single-frame match can be unreliable, and a false match can create an incorrect attendance record.",
            "The system needed to process multiple streams efficiently and identify people only when the evidence was sufficient.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "Pilot deployed on **2 live cameras**.",
            "Generated approximately **370 to 720 attendance snapshots per camera per day**.",
            "Correcting frame geometry increased face detections by approximately **70 to 120%**.",
            "A recommended matching threshold of **0.40** produced no impostor matches and no missed enrolled matches in the evaluated set.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Used SCRFD for face detection and ArcFace to generate 512-dimensional face embeddings.",
            "Preserved image aspect ratio through padding instead of distorting frames to fit detector input dimensions.",
            "Combined multiple observations over consecutive frames before confirming a person’s identity.",
            "Built a separate attendance service to interpret confirmed sightings as entry, break and departure events.",
            "Used movement-based frame selection to avoid processing every frame unnecessarily.",
            "Supported CPU inference through ONNX Runtime.",
        ]] },
      ],
      architecture: [
        { kind: "diagram", diagram: "camera-attendance" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Evaluated the recognition threshold across enrolled faces and impostor examples.",
            "Reviewed real ceiling-camera footage and traced missed detections to camera angle and frame geometry.",
            "Rehearsed the service against a stand-in recognition engine before deploying changes.",
            "Completed the live pilot on two cameras.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Preserved image proportions with padding instead of simply increasing model input size.",
            "Used multiple observations rather than trusting one frame.",
            "Selected an HNSW vector index to support incremental enrollment.",
            "Used a private mesh connector rather than requiring a VPN installation at each site.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Consent and retention settings are managed through the application.",
            "Face representations are stored as numerical embeddings rather than requiring original photographs for every comparison.",
            "Camera streams travel through a private network connector and are not exposed directly to the public internet.",
            "The connector runs without administrator rights on site computers.",
        ]] },
      ],
    },
  },
  tools: ["Python", "ONNX Runtime", "SCRFD", "ArcFace", "FFmpeg", "FastAPI", "PostgreSQL", "pgvector", "Redis", "Go", "Docker", "GitHub Actions"],
  links: [{ label: "MindSyncX Labs", href: "https://mindsyncx.com" }],
  description: "Attendance from live cameras: faces matched on an ordinary processor, rules for entry, breaks and departure, and a pilot on two cameras.",
};
