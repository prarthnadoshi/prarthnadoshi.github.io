import type { WorkStory } from "../model";

export const mapConflation: WorkStory = {
  slug: "map-conflation",
  title: "Road conflation: linking Virginia’s state road map to OpenStreetMap",
  area: "data",
  topics: ["Geospatial", "Transportation", "Published research"],
  org: "Virginia Tech Transportation Institute",
  role: "vtti",
  card: {
    kind: "Geospatial matching",
    year: 2025,
    text: "A reproducible method for matching Virginia’s linear-referencing road network to OpenStreetMap at statewide scale.",
    mark: { value: "2.5 m", label: "Median distance between matched road segments" },
  },
  result: "Links Virginia’s official road map to OpenStreetMap with open-source tools alone. More than 98% of 1.78 million road segments match within 12 meters on average, and the method is published at IEEE ITSC.",
  brief: [
    "A road agency files its crashes, traffic counts and speed limits by route and milepost. Most routing tools and vehicle data work on OpenStreetMap. Until the two maps are linked, neither side can use what the other one knows.",
    "The method in our paper walks each state route along OpenStreetMap and finds the road it most likely follows. As the graduate research assistant on the project, I engineered the OpenStreetMap side: the way IDs, the attributes and the matching that vehicle data needs to meet the state’s map.",
  ],
  facts: { role: "Graduate research assistant: OpenStreetMap engineering, match assembly, commercial tests", team: "Program leads, state transportation staff and me", period: "Nov 2023 to Aug 2024", status: "Published at IEEE ITSC 2025" },
  tech: [
    { name: "The likeliest road, not the nearest", text: "Valhalla scores candidate roads with a hidden Markov model, and a Viterbi search picks the best sequence for the whole route. Parallel roads and ramps stop being a coin toss." },
    { name: "One route at a time", text: "Each state route becomes a line of points with a milepost on every one. Gaps over 12 meters are filled every 10, and mileposts are reversed where the route runs the other way." },
    { name: "Way IDs as the shared key", text: "I keyed 59 billion vehicle points to OpenStreetMap way IDs. The conflation ties the same IDs to routes and mileposts, so speeds and road attributes can move between the two maps." },
    { name: "OpenStreetMap as a database", text: "I queried its raw extracts with DuckDB’s spatial extension, and matched vehicle events to nodes, ways, tags and relations with a k-d tree." },
    { name: "Checked by matching twice", text: "I gave vehicle events the way ID of their nearest OpenStreetMap node, then compared it with the hidden Markov match of the same points. A wrong key would show before anything was built on it." },
    { name: "Commercial engines, same drives", text: "I built the HERE and TomTom experiment from end to end. HERE took every long drive whole, up to about 134,000 points in one request." },
  ],
  model: "matching",
  diagram: "map-conflation",
  results: [
    { value: "98%", label: "of road segments matched", context: "Mean distance under 12 meters, over 1.78 million state road segments. The team’s published result.", evidence: ["E-VTTI-069", "E-VTTI-068"] },
    { value: "2.5 m", label: "median distance", context: "Between a state road segment and its match on OpenStreetMap.", evidence: ["E-VTTI-069"] },
    { value: "96%", label: "of vehicle trips on their roads", context: "Of about 121 million, up from 92% after 4.6 million trips were reprocessed. I assembled and reconciled the final tables.", evidence: ["E-VTTI-053", "E-VTTI-050", "E-VTTI-051", "E-VTTI-052"] },
  ],
  decisionsTitle: "What we chose, and why",
  decisions: [
    { chose: "Open-source matching on our own servers", over: "commercial services", because: "At this size commercial matching can cost too much, and an open method can be repeated by any agency." },
    { chose: "Reporting distance apart from coverage", over: "one success rate", because: "Processing 99.8% of segments says only that the job finished. The distance says how close each match is, and reviews by eye check that the road is the right one." },
    { chose: "Thinning long drives for TomTom", over: "skipping them", because: "All nine test drives were far over its limit of 5,000 points, so skipping would have left nothing to compare." },
  ],
  tested: [
    "The distance between every segment and its match, reported as a distribution and by type of road.",
    "Random samples and the most important routes reviewed by eye on the map.",
    "Way IDs compared between two independent matches, on the event points that appear in both datasets.",
    "Every merge of match results reconciled with the known total of trips.",
  ],
  notes: [
    { heading: "Published pipeline", points: [
      "Routes over 70,000 points are split into batches of 50,000 and sent to Valhalla’s trace_attributes service.",
      "Once fold-backs are removed, the lowest and highest milepost on each OpenStreetMap way become a row of the conflation table.",
      "Five Valhalla servers were fed by over 50 parallel jobs on a 48-node cluster, with 24 cores and 256 GB on each node.",
      "The table, the state data and the base map are public.",
    ] },
    { heading: "Quality by type of road", points: [
      "Within 12 meters: 99.5% of secondary roads, 98.2% of streets, 92.2% of interstate ramps and 26.5% of shared-use paths.",
      "The distance is 2.5 m at the 50th percentile, 4.9 m at the 90th and 18.3 m at the 99th.",
      "State segments average 0.17 miles and OpenStreetMap’s 0.31, so the two never break in the same places.",
    ] },
    { heading: "Vehicle data and map services", points: [
      "An early count found 91.8% of trips matched. Most failures had too few points to place.",
      "Of about 4.6 million reprocessed trips, only about 9,200 still failed.",
      "A class I wrote wraps HERE route matching and returns points and links as tables for any drive.",
      "Test drives came from research participants, so none appear here.",
    ] },
  ],
  questions: [
    "Can a match report its own confidence, so that people review only the doubtful roads?",
    "What would it take to match ramps and shared paths as well as streets?",
    "How should the link between two maps be kept up to date when both of them keep changing?",
  ],
  tools: ["Python", "Valhalla", "OpenStreetMap", "DuckDB Spatial", "pandas", "SciPy", "HERE", "TomTom", "folium"],
  links: [
    { label: "Paper on IEEE Xplore", href: "https://ieeexplore.ieee.org/document/11423782" },
    { label: "Paper as a PDF on arXiv", href: "https://arxiv.org/pdf/2507.13939" },
    { label: "Conflation data on GitHub", href: "https://github.com/gibran-ali/vdot-lrs-conflation" },
  ],
  description: "Linking Virginia’s state road map to OpenStreetMap with a hidden Markov model: 98% of 1.78 million segments matched within 12 meters.",
};
