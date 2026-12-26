import type { WorkStory } from "../model";

const lead = "A geospatial data-engineering project that connects Virginia’s official roadway inventory with OpenStreetMap, allowing transportation agencies and researchers to combine information across two different road-network representations.";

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
    lead,
    "The method uses open-source map-matching tools to associate state road segments with their corresponding OpenStreetMap ways. The resulting identifiers provide a common reference for connecting roadway attributes, vehicle speeds, traffic events, and other transportation data.",
    "As a Graduate Research Assistant at the Virginia Tech Transportation Institute, I worked on the OpenStreetMap engineering, match assembly, and evaluation of commercial map-matching alternatives. I also assembled and reconciled the final tables connecting vehicle observations to the road network.",
    "The project achieved a published matching result of more than 98% of 1.78 million state road segments within 12 metres on average, with a median distance of 2.5 metres. The work was published at IEEE ITSC 2025.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Virginia Tech Transportation Institute." },
      {
        name: "My role",
        text: "Graduate Research Assistant, responsible for OpenStreetMap engineering, match assembly, and commercial matching experiments.",
      },
      { name: "Team", text: "Program leads, state transportation staff, and me." },
      { name: "Timeline", text: "November 2023 to August 2024." },
      { name: "Status", text: "Published at IEEE ITSC 2025." },
      { name: "Technologies", text: "Python, Valhalla, OpenStreetMap, DuckDB Spatial, pandas, SciPy, HERE, TomTom, and Folium." },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "Transportation agencies maintain official road inventories containing information such as route identifiers, mileposts, speed limits, traffic volumes, and crash locations.",
            "At the same time, many routing applications and connected-vehicle datasets use OpenStreetMap.",
            "The two systems describe the same physical roads, but they do not share identical geometry, segmentation, or identifiers.",
            "A state road segment may cover a different length or follow a slightly different geometric path from the corresponding OpenStreetMap way.",
            "Without a reliable relationship between the two networks, it is difficult to combine official roadway attributes with vehicle movement data.",
            "The goal was to establish a shared mapping between the networks that could support transportation research and data integration.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { value: "1.78 million", label: "State road segments" },
            { before: "More than", value: "98%", label: "Segments matched within 12 metres", evidence: ["E-VTTI-069", "E-VTTI-068"] },
            { value: "2.5 metres", label: "Median matching distance", evidence: ["E-VTTI-069"] },
            { value: "4.9 metres", label: "90th-percentile distance" },
            { value: "18.3 metres", label: "99th-percentile distance" },
            {
              before: "Approximately",
              value: "96%",
              label: "Vehicle trips matched to roads",
              evidence: ["E-VTTI-053", "E-VTTI-050", "E-VTTI-051", "E-VTTI-052"],
            },
          ],
        },
        {
          kind: "text",
          text: [
            "The road-segment matching figures are the team’s published results. My contribution included the OpenStreetMap-side engineering, matching operations, and reconciliation of the vehicle-data tables.",
          ],
        },
      ],
      work: [
        {
          kind: "parts",
          numbered: true,
          parts: [
            {
              title: "Matching the most likely road, not simply the closest one",
              text: [
                "A GPS point or route segment can be close to multiple roads, especially where parallel roads, service lanes, and highway ramps run alongside each other.",
                "Choosing the nearest road independently for each point can therefore produce incorrect matches.",
                "The project used Valhalla’s hidden Markov model and Viterbi search to select the most likely sequence of roads for an entire route.",
                "This considers both spatial proximity and continuity of movement, producing more reliable matches than nearest-road selection alone.",
              ],
            },
            {
              title: "Preparing state routes for matching",
              text: [
                "Each state route was represented as a sequence of geographical points with associated mileposts.",
                "Large gaps greater than 12 metres were filled with additional points at approximately 10-metre intervals.",
                "Mileposts were also reversed where the direction of the route required it.",
                "This produced a consistent route representation for map matching.",
              ],
            },
            {
              title: "OpenStreetMap as a queryable spatial database",
              text: [
                "I worked with raw OpenStreetMap extracts using DuckDB’s spatial extension.",
                "The implementation queried ways, nodes, tags, and relations and used spatial indexing methods, including a k-d tree, to associate movement events with nearby map elements.",
                "The resulting OpenStreetMap way IDs became the shared key connecting the official state road network and vehicle movement data.",
              ],
            },
            {
              title: "Connecting the road network with connected-vehicle data",
              text: [
                "The broader project contained approximately 59 billion GPS observations.",
                "I worked on assigning OpenStreetMap way IDs to these points so that matched vehicle observations could be related to roadway attributes and mileposts from the state map.",
                "The same way ID allowed data from two different sources to be joined without requiring both systems to use the same original geometry.",
                "I also assembled the final tables, reconciling vehicle trips and their road assignments.",
                "The proportion of vehicle trips associated with roads increased from approximately 92% to 96% after around 4.6 million trips were reprocessed.",
              ],
            },
            {
              title: "Evaluating commercial map-matching services",
              text: [
                "I also developed the HERE and TomTom comparison experiment.",
                "A challenge was that the sample drives contained more points than the standard request limits accepted by the services.",
                "Rather than discard the longest drives, I implemented a method to handle long journeys. HERE was tested on complete drives containing up to approximately 134,000 points in one request.",
                "This allowed the commercial services to be compared using the same underlying journeys.",
              ],
            },
          ],
        },
        { kind: "model", model: "matching" },
      ],
      architecture: [
        { kind: "diagram", diagram: "map-conflation" },
        { kind: "text", text: ["The project brought together three major datasets:"] },
        {
          kind: "facts",
          rows: [
            { name: "State road network", text: "Virginia’s official road segments, routes, and mileposts." },
            { name: "OpenStreetMap", text: "Open-source road geometry, nodes, way identifiers, and associated attributes." },
            { name: "Connected-vehicle data", text: "GPS observations and vehicle-event information linked to individual trips." },
          ],
        },
        {
          kind: "text",
          text: [
            "The pipeline prepared state routes, matched them using Valhalla, extracted OpenStreetMap way IDs, joined those identifiers to movement data using DuckDB, and independently checked the results.",
            "The final conflation table connected route and milepost information to the same road identifier used by vehicle observations.",
          ],
        },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "The evaluation considered both matching coverage and geometric accuracy.",
            [
              "Distances between state road segments and their matched OpenStreetMap geometries were measured across the full dataset.",
              "Random samples and important routes were reviewed visually.",
              "Road identifiers were compared across independent matching approaches for overlapping event points.",
              "Vehicle-trip totals were reconciled following every major merge.",
            ],
            "Accuracy also varied by road type. More than 99% of secondary roads and 98% of streets were within 12 metres, while interstate ramps and shared-use paths were considerably more difficult.",
            "This variation is important because a single overall accuracy figure can hide weaknesses in particular roadway classes.",
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            [
              "Open-source matching on our infrastructure",
              "Commercial services for the entire dataset",
              "More practical and reproducible for large transportation datasets.",
            ],
            ["Hidden Markov model", "Independent nearest-road matching", "Uses route continuity as well as spatial proximity."],
            [
              "Report distance and coverage separately",
              "A single success percentage",
              "Distinguishes a completed match from a geometrically accurate one.",
            ],
            ["Split long requests when required", "Skip drives exceeding service limits", "Preserves the comparison dataset."],
          ],
        },
      ],
      security: [
        {
          kind: "parts",
          parts: [
            {
              title: "Independently checking the road assignments",
              text: [
                "A second matching method was used to provide an independent check on the assigned road identifiers.",
                "For event points, I associated the nearest OpenStreetMap node and its way ID, then compared this result with the hidden Markov match for corresponding movement observations.",
                "Disagreements provided a way to identify potentially incorrect associations before the data was used in downstream analysis.",
              ],
            },
            {
              title: "Open tools on our own servers",
              text: [
                "The complete dataset was matched with open-source tools inside the institute.",
                "Only sample drives went to the commercial services.",
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          title: "Research contribution",
          text: [
            "The completed method produced a public conflation table connecting Virginia’s state road network with OpenStreetMap.",
            "The project demonstrated how agencies can make official roadway information usable alongside open map data and connected-vehicle observations.",
            "The results were published at IEEE ITSC 2025, with the associated paper, conflation data, and tools made available for further use.",
          ],
        },
        {
          kind: "text",
          title: "Where the method can improve",
          text: [
            "Ramps, shared-use paths, and reversible expressway lanes are the hardest cases, so the next improvement should start there.",
          ],
        },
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
