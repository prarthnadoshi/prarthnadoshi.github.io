import type { WorkStory } from "../model";

export const telematicsAtScale: WorkStory = {
  slug: "telematics-at-scale",
  title: "Telematics at scale: 59 billion GPS points into research-ready trips",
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
  result: "I rebuilt a state’s connected-car data so that every trip can be read whole and almost every point knows its road: 59 billion GPS points in 121 million trips. Our IEEE paper presents the method.",
  brief: [
    "Modern cars report where they are every few seconds. For a road agency that is a record of how a whole state drives. But it arrives as tens of thousands of files, and one trip can be scattered over several of them.",
    "As the graduate research assistant on the project, I designed and ran the pipeline between those raw files and the team’s research. It covers the restructuring, the join that ties points to roads, the checks, the lookups and the event data.",
  ],
  facts: { role: "Graduate research assistant: pipeline design, engineering, validation", team: "VTTI program leads, data scientists and me", period: "Oct 2023 to Aug 2024", status: "Published at IEEE ITSC 2025" },
  tech: [
    { name: "One trip, one file", text: "More than 30% of trips were split across files. I located every piece first, numbered the trips with an external merge sort, and rewrote them so that a trip number points to exactly one file." },
    { name: "A road for every point", text: "My DuckDB join put an OpenStreetMap way ID on 59 billion points, reading straight from object storage. It ran on SLURM, one group of dates at a time, so a failed date could run again by itself." },
    { name: "Timed before it was scaled", text: "I timed five ways to join on the same 50 files before running any of them on the full data. DuckDB tied for the fastest, read straight from object storage and left no cluster to look after." },
    { name: "Counts that have to add up", text: "Points per trip, duplicates and totals were checked after each stage against the original 121 million trips." },
    { name: "Events placed on the map", text: "Hard braking, stability control and seat-belt events came with no road attached. A k-d tree over OpenStreetMap’s nodes gave each event the road of its nearest node, with that road’s attributes. Where the movement data held the same points, I compared that road with the one the hidden Markov model had chosen." },
    { name: "Any trip in seconds", text: "Lookup files split by trip number let the team’s app find any one of more than 110 million trips in a few seconds." },
  ],
  model: "matching",
  diagram: "telematics-at-scale",
  results: [
    { value: "59 billion", label: "GPS points tied to their roads", context: "24 weeks of data from across Virginia, spread over a year.", evidence: ["E-VTTI-025", "E-VTTI-023", "E-VTTI-005", "E-VTTI-076"] },
    { value: "121 million", label: "trips, each whole in one file", context: "More than 30% of them had been split across files.", evidence: ["E-VTTI-025", "E-VTTI-005", "E-VTTI-023"] },
    { value: "83 million", label: "event trips given roads", context: "Braking, stability, seat-belt and other vehicle events.", evidence: ["E-VTTI-042", "E-VTTI-044", "E-VTTI-045"] },
  ],
  decisions: [
    { chose: "Folders by date, files by trip number", over: "one folder per trip", because: "Folders per trip worked for a sample of eight and would have meant 121 million of them at full scale." },
    { chose: "One global sort for trip numbers", over: "numbering file by file", because: "File by file, every new file has to read a table of earlier trips that never stops growing." },
    { chose: "DuckDB for the join", over: "pandas or Dask", because: "Each group of dates becomes one batch job that can fail, be fixed and run again without touching the others." },
  ],
  tested: [
    "Points per trip compared before and after each stage, and every total reconciled with the original.",
    "Repeated trips left by retried writes found and removed in a final pass.",
    "One hour of data first, then a day, then a group of dates, with timings logged before each full run.",
    "The finished dataset counted from end to end. The paper prints those counts.",
  ],
  notes: [
    { heading: "Data", points: [
      "About 70,000 parquet files, 1.6 TB compressed and about ten times larger in memory, with one point every 3 seconds or so.",
      "Thirteen movement and thirteen event datasets, including automatic emergency braking, wipers and lights.",
      "Many trips held only one or two points, some lasted several days and some timestamps were missing.",
      "The trip data is licensed, so this page shows totals only.",
    ] },
    { heading: "Restructuring", points: [
      "About 205 million summary rows located every piece of every trip before a single point moved.",
      "Sorted chunks of a million rows were merged with a heap, because the full sort did not fit in memory.",
      "Each output file holds at least 10,000 complete trips in time order. A batch of 320,000 trips took 7 to 11 minutes.",
      "For this step the paper lists a Dask cluster of 1,536 cores and 8 TB of memory.",
    ] },
    { heading: "Join", points: [
      "No single column linked the two datasets, so the join uses trip, latitude, longitude, original trip key and time.",
      "ROW_NUMBER keeps one row per point, and COPY writes parquet partitioned by date.",
      "Sixteen groups of dates ran with 24 tasks each. The full run took about 174 hours of job time.",
      "On six dates run both ways, the DuckDB jobs took 45% less time than Dask, on different hardware.",
      "The matched data came to 58.9 billion rows and 4.2 TB.",
    ] },
    { heading: "Published findings", points: [
      "The paper reports 1.42 billion miles from the 116 million trips that matched a road.",
      "Only 7.42 million trips appear in both the movement and the event data.",
      "It asks data providers to ship each full trip in one file, and it comes with two public tools for exploring speeds and trips.",
    ] },
  ],
  questions: [
    "What can connected cars tell an agency about the risk on a road before a crash happens there?",
    "How should results be corrected when only some cars, and some kinds of driver, are in the data?",
    "Could trips be matched to roads as they are driven, and not a year later?",
  ],
  tools: ["Python", "DuckDB", "SQL", "Dask", "PyArrow", "Parquet", "SLURM", "Valhalla", "OpenStreetMap", "SciPy"],
  links: [
    { label: "Paper on IEEE Xplore", href: "https://ieeexplore.ieee.org/document/11423638" },
    { label: "Paper as a PDF on arXiv", href: "https://arxiv.org/pdf/2507.13936" },
    { label: "Roadway speed tool", href: "https://dataviz.vtti.vt.edu/roadway_speed_summary_app/" },
    { label: "Trips by zip code tool", href: "https://dataviz.vtti.vt.edu/Movement-Trip-Summary-By-Zip-Code/" },
  ],
  description: "The pipeline that turned 59 billion connected-car GPS points into 121 million research-ready trips: DuckDB, Dask, SLURM and an IEEE paper.",
};
