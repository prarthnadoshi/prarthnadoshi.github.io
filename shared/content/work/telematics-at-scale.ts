import type { WorkStory } from "../model";

const lead = "A large-scale vehicle-data engineering project that transformed connected-car GPS records into complete, road-referenced trips for transportation research.";

export const telematicsAtScale: WorkStory = {
  slug: "telematics-at-scale",
  title: "Telematics at Scale: transforming 59 billion GPS points into research-ready vehicle trips",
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
    lead,
    "The dataset covered 24 weeks of vehicle movement across Virginia and contained approximately 59 billion GPS points distributed across tens of thousands of Parquet files. More than 30% of trips were split across multiple files, making them difficult to retrieve, analyze, and map-match as complete journeys.",
    "As a Graduate Research Assistant at the Virginia Tech Transportation Institute, I designed and implemented the data-processing pipeline used to reorganize the records, join GPS points with road-network information, validate the results, and generate efficient trip lookups.",
    "The project produced 121 million reconstructed trips and road-referenced movement data. The methodology was published at IEEE ITSC 2025.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Virginia Tech Transportation Institute." },
      { name: "My role", text: "Graduate Research Assistant, responsible for pipeline design, engineering, data validation, and processing." },
      { name: "Team", text: "Program leads, data scientists, and me." },
      { name: "Timeline", text: "October 2023 to August 2024." },
      { name: "Status", text: "Published at IEEE ITSC 2025." },
      { name: "Technologies", text: "Python, DuckDB, SQL, Dask, PyArrow, Parquet, SLURM, Valhalla, OpenStreetMap, and SciPy." },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "Connected vehicles generate location updates every few seconds. Aggregated across an entire state, these records provide valuable information about traffic movement, roadway usage, speeds, and driving behaviour.",
            "However, the raw data was not organized around complete trips.",
            "It arrived in approximately 70,000 compressed Parquet files, and a single vehicle trip could be distributed across several of them. This made it difficult for researchers to retrieve individual trips and run subsequent analyses efficiently.",
            "The data also needed to be connected to the road network. GPS coordinates alone do not establish which road a vehicle was travelling on, particularly where parallel roads, ramps, and service roads are close together.",
            "The project therefore involved two major engineering challenges: reconstructing complete trips and attaching road identifiers to individual GPS points.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { value: "59 billion", label: "Raw GPS points", evidence: ["E-VTTI-025", "E-VTTI-023", "E-VTTI-005", "E-VTTI-076"] },
            { value: "121 million", label: "Reconstructed trips", evidence: ["E-VTTI-025", "E-VTTI-005", "E-VTTI-023"] },
            { value: "1.6 TB", label: "Compressed input data" },
            { before: "Approximately", value: "70,000", label: "Input Parquet files" },
            {
              before: "Approximately",
              value: "83 million",
              label: "Road-referenced event trips",
              evidence: ["E-VTTI-042", "E-VTTI-044", "E-VTTI-045"],
            },
            { before: "Approximately", value: "58.9 billion", label: "Total matched GPS records" },
          ],
        },
        {
          kind: "text",
          text: [
            "More than 30% of the original trips had been split across files. The processing pipeline reorganized the data so that each trip could be located through a single trip identifier and corresponding output file.",
          ],
        },
      ],
      work: [
        {
          kind: "parts",
          numbered: true,
          parts: [
            {
              title: "Reconstructing trips scattered across files",
              text: [
                "The first challenge was identifying all pieces belonging to the same trip.",
                "I generated one summary row for every trip fragment in each source file. This produced approximately 205 million summary rows.",
                "I then used an external merge sort to number trips in chronological order.",
                "The sorted trip identifiers were used to rewrite the underlying GPS records into date-based partitions, with output files named by their trip-ID ranges.",
                "Each trip was stored completely in one file rather than being scattered across multiple source files.",
                "This made downstream retrieval and processing much more efficient.",
              ],
            },
            {
              title: "Matching GPS points to OpenStreetMap roads",
              text: [
                "After restructuring the data, vehicle GPS points needed to be associated with their corresponding road segments.",
                "Valhalla’s map-matching service uses a hidden Markov model to select the most likely sequence of roads for an entire trip.",
                "It evaluates both the distance between GPS observations and candidate roads and the likelihood of travelling between consecutive road candidates.",
                "I used the matched road information to attach OpenStreetMap way IDs to the original GPS points.",
                "A DuckDB spatial join then connected the matched results with the reorganized movement records.",
                "The process ran in groups of dates using SLURM, allowing each batch to be retried independently.",
              ],
            },
            {
              title: "Benchmarking the join before full-scale processing",
              text: [
                "Before running the full pipeline, I compared five approaches on the same 50 sample files.",
                "DuckDB was among the fastest options, could read directly from object storage, and avoided requiring a persistent processing cluster for the join itself.",
                "This made it a practical choice for the full dataset.",
              ],
            },
            {
              title: "Efficient access to individual trips",
              text: [
                "The reorganized dataset also needed to support efficient access from the team’s research applications.",
                "I generated lookup files mapping trip identifiers to the output files that contained them.",
                "This allowed the application to retrieve individual trips from a dataset containing more than 110 million records in a few seconds.",
              ],
            },
            {
              title: "Processing vehicle-event data",
              text: [
                "The project also included separate datasets containing vehicle events, including automatic emergency braking, stability control, and seat-belt-related events.",
                "These events did not initially contain road identifiers.",
                "I built a separate processing pipeline that flattened the nested event data, numbered trips, and matched event locations to nearby OpenStreetMap nodes using a k-d tree.",
                "Where the movement dataset contained corresponding observations, the assigned road identifiers were compared against the road selected by the hidden Markov model.",
                "This provided an independent consistency check.",
              ],
            },
          ],
        },
        { kind: "model", model: "matching" },
      ],
      architecture: [
        { kind: "text", text: ["The overall processing pipeline included:"] },
        { kind: "diagram", diagram: "telematics-at-scale" },
        {
          kind: "text",
          text: [
            "The result is a research-ready dataset in which individual trips can be retrieved whole and GPS points carry associated road information.",
          ],
        },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "The pipeline was scaled progressively.",
            "We first tested one hour of data, then a full day, and then larger date groups before processing the complete dataset.",
            "At each stage, the results were compared with the known source counts.",
            "The validation process included:",
            [
              "Comparing points per trip before and after processing.",
              "Reconciling all major totals with the original data.",
              "Detecting duplicated trips caused by retrying writes.",
              "Checking map-matching results on sample journeys.",
              "Recording processing times for each batch.",
            ],
            "The final published dataset counts were also reconciled against the research paper.",
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            ["Date partitions with trip-ID ranges", "One folder per trip", "Avoided creating approximately 121 million individual folders."],
            ["One global external sort", "Numbering trips independently per file", "Ensured consistent trip numbering across the full dataset."],
            ["DuckDB for the join", "Pandas or Dask", "Faster in the tested configurations and able to read directly from object storage."],
            ["Independent date-group jobs", "One large processing run", "Made failures easier to isolate and rerun."],
          ],
        },
      ],
      security: [
        {
          kind: "parts",
          parts: [
            {
              title: "Preserving data integrity across billions of records",
              text: [
                "At this scale, correctness cannot be established by inspecting a few sample rows.",
                "I added validation after every major stage, comparing point counts, trip counts, duplicates, and total records against the source dataset.",
                "Repeated trips created by retried writes were identified and removed.",
                "Each output partition could be processed and checked independently, which made failures easier to isolate.",
              ],
            },
            {
              title: "Licensed records, open summaries",
              text: [
                "The vehicle records came under a license with a fixed term.",
                "The team published summaries of trips and road segments.",
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          title: "Research contribution and published findings",
          text: [
            "The project produced road-referenced movement data and supported the team’s study of connected-vehicle movement across Virginia.",
            "The IEEE ITSC 2025 paper reports approximately 1.42 billion miles across the 116 million trips that were successfully matched to roads.",
            "The event dataset also included approximately 83 million vehicle-event trips, although only 7.42 million trips appeared in both the movement and event datasets.",
            "The work highlights the importance of data providers delivering complete trips rather than distributing individual journeys across unrelated files.",
          ],
        },
        {
          kind: "text",
          title: "What the next dataset needs",
          text: [
            "Vehicle classes and usage measures would show whether connected cars represent traffic as a whole. The paper names both as ways to understand sampling bias.",
          ],
        },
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
