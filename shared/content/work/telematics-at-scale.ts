import type { WorkStory } from "../model";

export const telematicsAtScale: WorkStory = {
  slug: "telematics-at-scale",
  title: "Telematics at Scale: transforming 59 billion GPS points into vehicle trips",
  area: "data",
  topics: ["Data engineering", "Transportation", "Published research"],
  org: "Virginia Tech Transportation Institute",
  role: "vtti",
  card: {
    kind: "Large-scale data engineering",
    year: 2025,
    text: "A data engineering pipeline that reorganized scattered connected-car GPS records into complete trips and linked points to the roads they traveled on.",
    mark: { value: "59 billion", label: "GPS points restructured into 121 million trips" },
  },
  result: "Processing 59 billion connected-vehicle GPS observations into 121 million complete trips.",
  brief: [
    "A data-engineering pipeline that reconstructs complete connected-car trips and links GPS observations to the road network.",
    "Designed and implemented a large-scale processing pipeline for connected-vehicle GPS data covering 24 weeks across Virginia.",
    "Reorganized approximately 59 billion GPS points into complete trips and connected the observations to OpenStreetMap road identifiers.",
    "The work supported transportation research and was published at IEEE ITSC 2025.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Virginia Tech Transportation Institute" },
      { name: "My role", text: "Graduate Research Assistant, pipeline engineering and data validation" },
      { name: "Team", text: "Program leads, data scientists, and me" },
      { name: "Timeline", text: "October 2023 to August 2024" },
      { name: "Status", text: "Published at IEEE ITSC 2025" },
      { name: "Technologies", text: "Python, DuckDB, SQL, Dask, PyArrow, Parquet, SLURM, Valhalla, OpenStreetMap, SciPy" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "Approximately 70,000 Parquet files contained scattered records, with more than 30% of trips split across files.",
            "Researchers needed complete journeys rather than disconnected fragments.",
            "GPS coordinates also had to be associated with the correct road, particularly around parallel roads, ramps and service roads.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "Processed approximately **59 billion GPS points** across **1.6 TB** of compressed input.",
            "Reconstructed **121 million trips** from approximately 70,000 files.",
            "Generated approximately **83 million vehicle-event trips**.",
            "Matched approximately 58.9 billion GPS records to road information.",
            "The published analysis reported 116 million successfully road-matched trips covering approximately 1.42 billion miles.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Generated approximately 205 million trip-fragment summaries and used an external merge sort to establish consistent trip numbering.",
            "Rewrote GPS data into date-based partitions so complete trips could be retrieved through a single trip identifier.",
            "Used Valhalla’s hidden Markov model to match GPS sequences to likely road paths.",
            "Joined matched road identifiers with reorganized movement records using DuckDB spatial operations.",
            "Built an independent event-data pipeline for emergency braking, stability-control and seat-belt events, using a k-d tree to associate events with nearby OpenStreetMap nodes.",
            "Created lookup files to retrieve individual trips efficiently.",
        ]] },
        { kind: "model", model: "matching" },
      ],
      architecture: [
        { kind: "diagram", diagram: "telematics-at-scale" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Scaled testing from one hour to one day and then larger date groups before processing the full dataset.",
            "Compared trip and GPS-point counts before and after each processing stage.",
            "Checked duplicated trips caused by retried writes and reviewed sample map-matching results.",
            "Reconciled final counts against the published research outputs.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Used date partitions and trip-ID ranges instead of creating a separate folder for every trip.",
            "Used one global sort to maintain consistent trip numbering across source files.",
            "Selected DuckDB after benchmarking five approaches on sample files.",
            "Split large processing runs into independent date-group jobs to make retries easier.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Added validation after each major processing stage to preserve trip and point counts.",
            "Detected and removed duplicate trips caused by retried writes.",
            "Processed the complete licensed dataset using open-source tools within the institute.",
            "Published research summaries rather than unrestricted licensed raw records.",
        ]] },
      ],
    },
  },
  tools: ["Python", "DuckDB", "SQL", "Dask", "PyArrow", "Parquet", "SLURM", "Valhalla", "OpenStreetMap", "SciPy"],
  links: [
    { label: "Paper on IEEE Xplore", href: "https://ieeexplore.ieee.org/document/11423638" },
    { label: "Paper as a PDF on arXiv", href: "https://arxiv.org/pdf/2507.13936" },
    { label: "Roadway speed tool", href: "https://dataviz.vtti.vt.edu/roadway_speed_summary_app/" },
    { label: "Trips by zip code tool", href: "https://dataviz.vtti.vt.edu/Movement-Trip-Summary-By-Zip-Code/" },
  ],
  description: "The pipeline that turned 59 billion connected-car GPS points into 121 million research-ready trips: DuckDB, Dask, SLURM and an IEEE paper.",
};
