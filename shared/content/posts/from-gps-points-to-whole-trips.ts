import type { PostBody } from "../model";

export const pointsToTrips: PostBody = {
  parts: [
    {
      title: "Nobody asks about points",
      text: [
        "A connected car sends its position every few seconds. In New Jersey, one month came to 8 billion positions from 22 million trips [1]. They arrive in files, mixed with everybody else’s.",
        "The questions are about trips: where people go, how long it takes, which road they choose. So the first job is to put each car’s positions in order and decide where one trip ends.",
      ],
      figure: "trips",
      scene: { view: "arrive", gap: 5 },
    },
    {
      title: "The cut is a decision",
      text: [
        "A red light holds a car for a minute or two, a railroad crossing for four, a stop at school for six. Cut at every stop and this morning falls into six trips. Wait for ten minutes and the school and the gas station disappear.",
        "In a study of 12 households, a limit of 45 seconds found about 1,500 trips where people had made 885 [2]. Try the slider: only a narrow range finds the four trips this driver made.",
      ],
      figure: "trips",
      scene: { view: "map", gap: 1 },
    },
    {
      title: "Then keep each trip whole",
      text: [
        "Questions about trips read whole trips, so store them whole: sorted by trip and time, with each trip in one file. A reader can then skip the rest. Parquet files can record the range of values on every page, so a search for one trip opens a few pages instead of the whole table [3]. Without that order, more machines only read the wrong pages faster.",
      ],
      figure: "trips",
      scene: { view: "sorted", gap: 5 },
    },
  ],
  check: {
    title: "Before you trust the trips",
    rows: [
      { name: "Order", text: "Sort by the time on the device, and remove positions that were sent twice." },
      { name: "The cut", text: "Compare it with trips that people wrote down and somebody checked. Count the ends it missed and the ends it invented." },
      { name: "The road", text: "Match the whole route to the map. A single point can lie closer to the wrong street [4]." },
      { name: "Privacy", text: "Trips start at home. In a study of phone data, four places and times were enough to single out 95% of people [5]." },
    ],
  },
  mine: {
    text: "At the Virginia Tech Transportation Institute I rebuilt a state’s connected-car data this way: 59 billion points in 121 million trips. More than 30% of those trips had been split across files.",
    links: [
      { label: "telematics at scale", href: "/work/telematics-at-scale" },
      { label: "which road the car was on", href: "/research#matching" },
    ],
  },
  sources: [
    { label: "Assessing connected vehicle data coverage on New Jersey roadways", href: "https://arxiv.org/abs/2208.04703", note: "arXiv, 2022. Two months of connected-car data, compared with traffic counts." },
    { label: "Analysis of travel route data from a system efficiency perspective", href: "https://rosap.ntl.bts.gov/view/dot/5526", note: "New England University Transportation Center, 2005. Limits compared with recorded trips." },
    { label: "Parquet page index", href: "https://parquet.apache.org/docs/file-format/pageindex/", note: "Apache Parquet. How a reader skips pages it does not need." },
    { label: "Hidden Markov map matching through noise and sparseness", href: "https://www.microsoft.com/en-us/research/publication/hidden-markov-map-matching-noise-sparseness/", note: "Microsoft Research, 2009. Finds the likeliest route for all points together." },
    { label: "Unique in the crowd", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3607247/", note: "Scientific Reports, 2013. Movement data of 1.5 million people." },
  ],
};
