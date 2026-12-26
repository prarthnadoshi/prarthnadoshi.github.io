import type { PostBody } from "../model";

export const pointsToTrips: PostBody = {
  parts: [
    {
      title: "The useful question is about the journey",
      text: [
        "A connected vehicle can generate a location point every few seconds. At scale, that becomes billions of observations spread across files, devices and time periods.",
        "But most transportation questions are not about an isolated latitude and longitude. They are about journeys: where a trip began, which roads it followed, how long it took, and where it ended.",
        "The first engineering problem is therefore reconstruction. Records need to be associated with the right vehicle, placed in time order, checked for duplicates and grouped into trips without losing the gaps and uncertainty in the source data.",
      ],
      figure: "trips",
      scene: { view: "arrive", gap: 5 },
    },
    {
      title: "The trip boundary is a modeling decision",
      text: [
        "A vehicle stopping at a traffic signal has not necessarily ended its trip. The same is true of a railway crossing or a short pickup. A long stop at a shop may be the end of one journey and the start of another.",
        "A fixed dwell-time threshold makes this decision simple, but not necessarily correct. A short threshold can split one journey into several trips. A long threshold can merge separate journeys. The right rule depends on sampling frequency, the purpose of the analysis, the available vehicle signals and the definition of a trip used by the study.",
        "Do not choose the threshold because it produces a convenient number of trips. Test several values against a labeled set of journeys and measure both false splits and false merges. Keep uncertain boundaries visible rather than pretending every gap has an obvious answer.",
      ],
      figure: "trips",
      scene: { view: "map", gap: 1 },
    },
    {
      title: "Match the route, not just the nearest point",
      text: [
        "GPS measurements contain noise. In a dense road network, the nearest road to one point may be the wrong road, especially near parallel streets, ramps or intersections.",
        "Map matching works better when it evaluates the sequence of observations. A Hidden Markov Model, for example, combines measurement distance with the connectivity of the road network to estimate the most likely route for the whole trajectory. The classic Newson and Krumm study tested this approach under GPS noise and sparse sampling: Hidden Markov Map Matching Through Noise and Sparseness.",
      ],
      figure: "trips",
      scene: { view: "map", gap: 5 },
    },
    {
      title: "Store trips logically whole, not as millions of tiny files",
      text: [
        "Once trips are reconstructed, the storage layout should support the questions analysts actually ask. Keep trip identifiers and timestamps consistent, organize data into manageable partitions, and sort within those partitions by useful keys such as vehicle, time or trip identifier.",
        "Columnar formats such as Parquet can store row-group and page statistics. Its optional page index can help readers skip pages that cannot satisfy a filter. This is most useful when the data layout and query predicates work together; it does not turn an unsorted file into a general-purpose database index. See the Apache Parquet page-index documentation.",
        "Avoid creating one tiny file for every trip when the dataset contains millions of trips. Keep the trip as a logical entity while batching physical storage into files and row groups that can be read efficiently.",
      ],
      figure: "trips",
      scene: { view: "sorted", gap: 5 },
    },
    {
      title: "Location data is sensitive even when names are removed",
      text: [
        "A mobility trace can reveal home, work and regular routines. A well-known study of 1.5 million people found that four spatiotemporal points uniquely identified 95% of individuals in its dataset. That result used hourly location data at mobile-network antenna resolution; it is not a universal re-identification rate for every GPS dataset. It does show why removing names is not enough. Unique in the Crowd.",
        "Use access controls, retention limits, aggregation and careful handling of raw trajectories. Treat location histories as sensitive data from the beginning of the pipeline.",
      ],
      figure: "trips",
      scene: { view: "map", gap: 6 },
    },
  ],
  mine: {
    text: [
      "At the Virginia Tech Transportation Institute, I worked on rebuilding a state-scale connected-vehicle dataset: approximately 59 billion GPS observations into 121 million reconstructed vehicle trips. More than 30% of the trips were split across source files, making reconstruction and file-aware processing important parts of the pipeline.",
    ],
    links: [
      { label: "Telematics at scale", href: "/work/telematics-at-scale" },
      { label: "Road matching research", href: "/research#matching" },
    ],
  },
  refs: [
    { label: "Hidden Markov Map Matching Through Noise and Sparseness", href: "https://www.microsoft.com/en-us/research/publication/hidden-markov-map-matching-noise-sparseness/" },
    { label: "Apache Parquet page-index documentation", href: "https://parquet.apache.org/docs/file-format/pageindex/" },
    { label: "Unique in the Crowd", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3607247/" },
  ],
  sources: [
    { label: "Assessing Connected Vehicle Data Coverage on New Jersey Roadways", href: "https://arxiv.org/abs/2208.04703", note: "2022." },
    { label: "Hidden Markov Map Matching Through Noise and Sparseness", href: "https://www.microsoft.com/en-us/research/publication/hidden-markov-map-matching-noise-sparseness/", note: "ACM SIGSPATIAL, 2009." },
    { label: "Apache Parquet: Page Index", href: "https://parquet.apache.org/docs/file-format/pageindex/", note: "Official documentation." },
    { label: "Unique in the Crowd: The Privacy Bounds of Human Mobility", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3607247/", note: "Scientific Reports, 2013." },
  ],
};
