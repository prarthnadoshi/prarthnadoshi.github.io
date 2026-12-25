import type { DiagramSpec } from "../diagram-types";

/** Vehicle tracking. Arrows follow the data. Numbers give the order things happen. */
const diagram: DiagramSpec = {
  id: "vision-platforms",
  title: "Data flow: from a camera to a route",
  nodes: [
    {
      id: "cameras",
      label: "Camera feeds",
      sublabel: "Up to 15 on a laptop",
      kind: "device",
      icon: "camera",
      detail: "Video from each group of cameras is decoded on the machine that reads it. A four-core laptop handled up to 15 cameras.",
      evidence: ["E-MSX-047", "E-MSXB-083"],
    },
    {
      id: "reader",
      label: "Plate reader",
      sublabel: "On the CPU",
      kind: "service",
      icon: "car",
      step: 1,
      detail: "Runs beside each camera group’s decoder. It finds and tracks vehicles, reads each plate and confirms a read by a vote across frames.",
      evidence: ["E-MSXB-083", "E-MSXB-084"],
    },
    {
      id: "correlator",
      label: "Correlator",
      sublabel: "Watchlist alerts",
      kind: "service",
      icon: "zap",
      step: 2,
      detail: "Checks each confirmed plate against a watchlist refreshed every 30\u00a0seconds and raises one alert per entry, camera and 5-minute window.",
      evidence: ["E-MSXB-083"],
    },
    {
      id: "routes",
      label: "Route API",
      sublabel: "Audited queries",
      kind: "service",
      icon: "map",
      step: 3,
      detail: "Rebuilds a vehicle’s path from its sightings and rejects impossible links. Each query goes into a hash-chained audit log.",
      evidence: ["E-MSXB-083", "E-MSXB-097"],
    },
  ],
  groups: [],
  edges: [
    { from: "cameras", to: "reader", label: "stream video to", style: "data" },
    { from: "reader", to: "correlator", label: "sends confirmed plates to", style: "data" },
    { from: "correlator", to: "routes", label: "passes sightings to", style: "data" },
  ],
  names: { device: "Camera" },
  caption: "Plates are read next to the cameras, so only events travel on. A vehicle is followed from camera to camera by its plate.",
  alt: "The system reads plates from camera feeds, checks them against a watchlist and rebuilds routes from the sightings.",
};

export default diagram;
