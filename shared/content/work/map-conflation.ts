import type { WorkStory } from "../model";

export const mapConflation: WorkStory = {
  slug: "map-conflation",
  title: "Road Conflation: linking Virginia’s state road network to OpenStreetMap",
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
  result: "Geospatial matching between Virginia’s road network and OpenStreetMap.",
  brief: [
    "A geospatial matching method connecting official roadway records with OpenStreetMap identifiers for transportation research.",
    "Developed the OpenStreetMap processing and matching workflow connecting Virginia’s official road network with open map data.",
    "The resulting identifiers allow roadway attributes, GPS observations and traffic events to be connected across different data sources.",
    "Contributed to match assembly, commercial map-service experiments and reconciliation of the final datasets.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Virginia Tech Transportation Institute" },
      { name: "My role", text: "Graduate Research Assistant, OSM engineering, match assembly and evaluation" },
      { name: "Team", text: "Program leads, state transportation staff, and me" },
      { name: "Timeline", text: "November 2023 to August 2024" },
      { name: "Status", text: "Published at IEEE ITSC 2025" },
      { name: "Technologies", text: "Python, Valhalla, OpenStreetMap, DuckDB Spatial, pandas, SciPy, HERE, TomTom, Folium" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "Official roadway inventories and OpenStreetMap describe the same roads using different geometries, segment lengths and identifiers.",
            "A simple nearest-road match can select the wrong road where ramps, service roads or parallel carriageways are close together.",
            "Researchers needed a reliable mapping that could connect state roadway attributes with connected-vehicle data.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "Matched approximately **1.78 million state road segments**.",
            "More than **98%** were within 12 meters of their matched OpenStreetMap geometry.",
            "Median matching distance was **2.5 meters**.",
            "The 90th-percentile distance was **4.9 meters**; the 99th percentile was **18.3 meters**.",
            "The broader vehicle-data workflow increased the share of trips associated with roads from approximately 92% to 96%.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Used Valhalla’s hidden Markov model and Viterbi search to match road sequences using both location and route continuity.",
            "Prepared state routes as geographic point sequences, filling large gaps and aligning milepost direction.",
            "Queried OpenStreetMap ways, nodes, tags and relations using DuckDB Spatial.",
            "Used spatial indexing and k-d trees to connect vehicle events with nearby map elements.",
            "Developed HERE and TomTom comparison experiments, including handling long drives that exceeded standard request limits.",
            "Reconciled final road assignments with connected-vehicle observations.",
        ]] },
        { kind: "model", model: "matching" },
      ],
      architecture: [
        { kind: "diagram", diagram: "map-conflation" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Evaluated both matching coverage and geometric distance instead of relying on one success rate.",
            "Reviewed samples and important routes visually.",
            "Compared assigned road identifiers against an independent nearest-node association.",
            "Reported performance by road type, exposing weaker results for ramps and shared-use paths.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Used open-source matching on institute infrastructure for the full dataset rather than relying on commercial services at statewide scale.",
            "Chose sequence-based map matching instead of independent nearest-road assignments.",
            "Reported coverage and geometric accuracy separately.",
            "Preserved long-drive samples in commercial comparisons instead of excluding them.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Used an independent matching method to identify possible road-assignment disagreements.",
            "Ran the complete dataset with open-source tools inside the institute.",
            "Sent only sample drives to commercial map-matching services.",
            "Reconciled trip totals and road assignments before downstream use.",
        ]] },
      ],
    },
  },
  tools: ["Python", "Valhalla", "OpenStreetMap", "DuckDB Spatial", "pandas", "SciPy", "HERE", "TomTom", "Folium"],
  links: [
    { label: "Paper on IEEE Xplore", href: "https://ieeexplore.ieee.org/document/11423782" },
    { label: "Paper as a PDF on arXiv", href: "https://arxiv.org/pdf/2507.13939" },
  ],
  description: "Linking Virginia’s state road map to OpenStreetMap with a hidden Markov model: 98% of 1.78 million segments matched within 12 meters.",
};
