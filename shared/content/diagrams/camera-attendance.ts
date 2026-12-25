import type { DiagramSpec } from "../diagram-types";

/** Attendance from live cameras. Arrows follow the data. Numbers give the order things happen. */
const diagram: DiagramSpec = {
  id: "camera-attendance",
  title: "Data flow: from a camera to an attendance record",
  nodes: [
    {
      id: "cameras",
      label: "Site cameras",
      sublabel: "Two in the pilot",
      kind: "device",
      icon: "camera",
      detail: "Cameras at the site, on its own local network. The pilot ran on two.",
      evidence: ["E-MSXB-069", "E-MSXB-060"],
    },
    {
      id: "connector",
      label: "Site connector",
      sublabel: "Private mesh",
      kind: "service",
      icon: "globe",
      step: 1,
      detail: "Links cameras on a remote local network to the engine over a private mesh, with no admin rights needed.",
      evidence: ["E-MSXB-060", "E-MSXB-072"],
    },
    {
      id: "engine",
      label: "Face engine",
      sublabel: "Detect and match",
      kind: "service",
      icon: "users",
      step: 2,
      detail: "Samples each camera’s frames, keeps those with motion, finds faces, drops poor ones and matches the rest to enrolled people.",
      evidence: ["E-MSXB-060"],
    },
    {
      id: "attendance",
      label: "Attendance API",
      sublabel: "Entry, breaks, exit",
      kind: "service",
      icon: "check-circle",
      step: 3,
      detail: "Asks the engine about once a second per camera and turns sightings into entry, breaks, exit and presence.",
      evidence: ["E-MSXB-060"],
    },
  ],
  groups: [],
  edges: [
    { from: "cameras", to: "connector", label: "stream video through", style: "data" },
    { from: "connector", to: "engine", label: "relays streams to", style: "data" },
    { from: "engine", to: "attendance", label: "supplies matched faces to", style: "data" },
  ],
  names: { device: "Camera" },
  caption: "Sightings of enrolled people become attendance records. The rules for entry, breaks and exit sit in one place, after the recognition.",
  alt: "The system takes video from site cameras through a connector, matches faces in an engine and turns the matches into attendance.",
};

export default diagram;
