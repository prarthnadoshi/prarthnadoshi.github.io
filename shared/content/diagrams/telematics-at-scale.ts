import type { DiagramSpec } from "../diagram-types";

/**
 * I-08 (and I-18 on the VTTI role page): the connected-vehicle data pipeline, with volumes where the ledger has them.
 * Arrows follow the data. Numbers give the order things happen.
 */
const diagram: DiagramSpec = {
  id: "telematics-at-scale",
  title: "From scattered files to whole trips that know their roads",
  nodes: [
    {
      id: "raw",
      label: "Raw GPS files",
      sublabel: "About 70,000 files",
      kind: "store",
      icon: "hard-drive",
      detail: "The movement data as it arrived, 1.6\u00a0TB compressed in about 70,000 parquet files. Over 30% of trips sat in more than one file.",
      evidence: ["E-VTTI-005"],
    },
    {
      id: "numbering",
      label: "Trip numbering",
      sublabel: "Summaries and merge sort",
      kind: "service",
      icon: "activity",
      step: 1,
      detail: "One summary row per trip piece in each file, about 205 million rows, then an external merge sort that numbered the trips in start-time order.",
      evidence: ["E-VTTI-020", "E-VTTI-021"],
    },
    {
      id: "partitions",
      label: "Date partitions",
      sublabel: "One trip, one file",
      kind: "store",
      icon: "database",
      step: 2,
      detail: "Whole trips, written by date into files named by trip-id range, so each trip id leads to exactly one file.",
      evidence: ["E-VTTI-022", "E-VTTI-023", "E-VTTI-024"],
    },
    {
      id: "matching",
      label: "Map matching",
      sublabel: "Valhalla",
      kind: "service",
      icon: "map",
      detail: "Valhalla matched the original points to OpenStreetMap roads, giving points, edges and a trip summary for each batch.",
      evidence: ["E-VTTI-028", "E-VTTI-049"],
    },
    {
      id: "join",
      label: "DuckDB join jobs",
      sublabel: "One per date group",
      kind: "service",
      icon: "cpu",
      step: 3,
      detail: "Batch jobs joined the matched roads onto the rewritten points, one group of dates per job, and kept one row for every point.",
      evidence: ["E-VTTI-030", "E-VTTI-017"],
    },
    {
      id: "checks",
      label: "Checks and lookups",
      sublabel: "Counts, trip-to-file",
      kind: "service",
      icon: "check-circle",
      step: 4,
      detail: "Points per trip were compared before and after, and trips written twice were removed. Lookups take a trip number to its file.",
      evidence: ["E-VTTI-034", "E-VTTI-035", "E-VTTI-036"],
    },
    {
      id: "events",
      label: "Event data",
      sublabel: "A separate dataset",
      kind: "store",
      icon: "file-text",
      detail: "The event datasets that came with the movement data, as nested files.",
      evidence: ["E-VTTI-005", "E-VTTI-041"],
    },
    {
      id: "eventPipeline",
      label: "Event pipeline",
      sublabel: "About 83 million trips",
      kind: "service",
      icon: "git-branch",
      step: 5,
      detail: "Flattened the event files, numbered about 83 million trips by start time and tagged each point with its nearest OpenStreetMap node.",
      evidence: ["E-VTTI-041", "E-VTTI-042", "E-VTTI-045"],
    },
    {
      id: "team",
      label: "Papers and tools",
      kind: "person",
      icon: "users",
      detail: "The two papers, the team’s trip-check app and the public tools all read the finished data.",
      evidence: ["E-VTTI-036"],
    },
  ],
  groups: [],
  // A data pipeline: arrows follow the data from each stage to the next.
  edges: [
    { from: "raw", to: "numbering", label: "are summarized by", style: "data" },
    { from: "numbering", to: "partitions", label: "writes whole trips into", style: "data" },
    { from: "partitions", to: "join", label: "supply points to", style: "data" },
    { from: "matching", to: "join", label: "supplies matched roads to", style: "data" },
    { from: "join", to: "checks", label: "passes joined trips to", style: "data" },
    { from: "checks", to: "team", label: "give lookups and counts to", style: "data" },
    { from: "events", to: "eventPipeline", label: "are flattened by", style: "data" },
    { from: "eventPipeline", to: "team", label: "gives road-tagged points to", style: "data" },
  ],
  names: { store: "Files", service: "Processing job", person: "Users" },
  caption: "Once every trip sat whole in one file, each later job could run one group of dates at a time.",
  alt: "Raw GPS files are numbered, rewritten as whole trips by date, joined with matched roads in DuckDB jobs, checked, and read by the papers and tools. Event data follows a pipeline of its own.",
};

export default diagram;
