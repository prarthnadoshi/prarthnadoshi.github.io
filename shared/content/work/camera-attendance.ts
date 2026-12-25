import type { WorkStory } from "../model";

export const cameraAttendance: WorkStory = {
  slug: "camera-attendance",
  title: "Camera attendance: enrolled faces recognized on live cameras",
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
  result: "Marks attendance from the cameras a site already has. It recognizes the people who enrolled, counts the first sighting as entry and records breaks and departure. It has run in a pilot on two live cameras.",
  brief: [
    "Schools and offices want attendance taken by the cameras they already have. A wrong match marks the wrong person present, so a doubtful face has to stay without a name.",
    "I took the product from requirements into a two-camera pilot, with the developer who built its recognition engine. I also restructured the code and set up its containers.",
  ],
  facts: { role: "Project manager: requirements, plan, pilot, containers", team: "A computer vision developer and me", period: "Mar 2026 to Sep 2026", status: "Pilot on live cameras" },
  tech: [
    { name: "A face as 512 numbers", text: "SCRFD finds the faces in a frame and ArcFace turns each one into 512 numbers. The closest enrolled person is the match, if the two are close enough." },
    { name: "Framing beats a bigger model", text: "Doubling the detector’s input size barely helped. The frames were being squashed to fit it, and padding them to shape did far more." },
    { name: "More than one look", text: "A tracker follows each face from frame to frame and puts its matches to a vote, so a single bad frame marks nobody present." },
    { name: "The rules of a working day", text: "The first sighting is the entry. Paired cameras at the gate record breaks and departure, and cameras further inside confirm who is there." },
    { name: "Only the frames that matter", text: "The engine skips frames in which nothing moves and works through the rest by priority, because it has to keep up on an ordinary processor." },
    { name: "Personal data under rules", text: "Consent and retention are settings on the admin side. Faces are stored as numbers in PostgreSQL with pgvector." },
  ],
  diagram: "camera-attendance",
  results: [
    { value: "2", label: "live cameras in the pilot", context: "Each of them produced 370 to 720 attendance snapshots a day.", evidence: ["E-MSXB-069"] },
    { value: "70 to 120%", label: "more faces found", context: "On real ceiling-camera footage, once each frame was padded to shape and no longer squashed.", evidence: ["E-MSXB-067", "E-MSXB-142"] },
    { value: "0.40", label: "match threshold recommended", context: "On the enrolled faces, no impostor got through at this setting and no genuine face was missed.", evidence: ["E-MSXB-066"] },
  ],
  decisions: [
    { chose: "A connector that installs nothing", over: "a VPN client at each site", because: "Remote cameras join a private mesh without admin rights, a browser login or anyone approving routes by hand." },
    { chose: "Padding frames to shape", over: "a larger input for the detector", because: "The larger input barely moved the match scores. Frames in their true proportions gave the detector far more faces to work with." },
    { chose: "A search index that grows (HNSW)", over: "one that is trained first (IVFFlat)", because: "People enroll one at a time, and the index takes each of them in without being built again." },
  ],
  tested: [
    "A sweep of the face-match threshold on the enrolled faces, which found the setting that let no impostor through and missed no genuine face.",
    "A review of accuracy on ceiling-camera footage, which traced the losses to four causes. The angle of the camera came first.",
    "A rehearsal of the whole service against a stand-in for the engine, run with every change.",
    "A pilot on two live cameras.",
  ],
  notes: [
    { heading: "Recognition", points: [
      "SCRFD detects faces and ArcFace turns each into a 512-number embedding, matched against the enrolled gallery.",
      "At a threshold of 0.35, 1.4% of impostors got through. At 0.40 none did. At 0.50 the system began to miss real people.",
      "The models run on ONNX Runtime, on the processor or on a graphics chip where there is one.",
    ] },
    { heading: "Attendance", points: [
      "The server asks the engine about once a second per camera and applies the rules in one transaction.",
      "Each organization has its own live dashboard, with leave, shifts, reports and alerts.",
      "People enroll in several poses, so that a turned head still matches.",
    ] },
    { heading: "Operation", points: [
      "The engine runs on site or on a server, and remote cameras reach it over a private mesh.",
      "A health check reports the share of faces recognized and the share left unknown.",
      "Every change passes dependency audits and tests, and a person starts each deployment.",
    ] },
  ],
  questions: [
    "Does the match threshold hold on faces that had no part in setting it?",
    "How well does a face seen from the ceiling match one enrolled at eye level?",
    "What does consent mean for a camera that also sees everyone who never enrolled?",
  ],
  tools: ["Python", "ONNX Runtime", "SCRFD", "ArcFace", "FFmpeg", "FastAPI", "PostgreSQL", "pgvector", "Redis", "Go", "Docker", "GitHub Actions"],
  links: [{ label: "MindSyncX products", href: "https://mindsyncx.com" }],
  description: "Attendance from live cameras: faces matched on an ordinary processor, rules for entry, breaks and departure, and a pilot on two cameras.",
};
