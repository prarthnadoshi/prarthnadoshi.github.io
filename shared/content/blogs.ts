import type { PostHead } from "./model";

/** The words above the posts, on the home page and on the Blogs page. */
export const blogs = {
  title: "Blogs",
  index: "The blog",
  heading: "Engineering notes.",
  text: "Practical notes on building AI systems, working with data, and testing hardware.",
};

/** Every post as the lists show it, in their order. The texts are in posts/, so that the home page does not load them. */
export const postHeads: PostHead[] = [
  {
    slug: "what-an-ai-agent-has-to-prove",
    area: "ai",
    field: "AI Engineering",
    title: "What an AI agent has to prove before it ships",
    summary: "Test actions, not just answers. A practical release checklist for tool-using assistants.",
    description: "What to test before an AI agent may act: the saved record, repeated runs, the failure rate you can rule out, and the step where a person says yes.",
    minutes: 2,
  },
  {
    slug: "from-gps-points-to-whole-trips",
    area: "data",
    field: "Data Engineering",
    title: "From GPS points to whole trips",
    summary: "Why getting the trip right matters more than making the point table bigger.",
    description: "Connected cars send billions of positions, but every useful question is about trips. Where to cut a trip, how to store it, and what to check first.",
    minutes: 1,
  },
  {
    slug: "why-interleave-a-buck-converter",
    area: "power",
    field: "Power Electronics",
    title: "Why interleave a buck converter?",
    summary: "A short note on phase offsets, ripple cancellation, and what to check on the bench.",
    description: "Four small phases that take turns ripple less than a single large one. How the cancellation works, where it is complete, and what to check on the bench.",
    minutes: 1,
  },
  {
    slug: "when-a-rag-answer-is-wrong",
    area: "ai",
    field: "AI Engineering",
    title: "When a RAG answer is wrong, check the search first",
    summary: "Four failures end in the same wrong answer. Three measurements tell them apart.",
    description: "The same wrong answer can come from four different failures. How to measure the search, the reading and the citations apart, and which one to repair.",
    minutes: 2,
  },
  {
    slug: "what-90-percent-confidence-means",
    area: "ml",
    field: "Machine Learning",
    title: "What should 90% confidence mean?",
    summary: "How to tell whether a model’s score can be trusted, and when to hand a case to a person.",
    description: "A calibrated model that says 90% is right nine times in ten. How to check that, what one number can repair, and where to hand a case to a person.",
    minutes: 2,
  },
  {
    slug: "why-ai-data-centers-move-to-800-volts",
    area: "power",
    field: "Power Electronics",
    title: "Why AI data centers are moving to 800 volts",
    summary: "The arithmetic of current and copper behind the new power racks, and what gets harder.",
    description: "Fifteen times less current for the same power. The arithmetic behind 800-volt racks, the shorter way down to the chip, and the safety work it brings.",
    minutes: 2,
  },
  {
    slug: "can-a-model-hear-a-converter-age",
    area: "ml",
    field: "Machine Learning",
    title: "Can a model hear a converter age?",
    summary: "What wear does to a waveform, why a cold morning looks the same, and what changes on the next converter.",
    description: "Capacitor wear shows in the output ripple, and so does a cold morning. What a model has to know about temperature and about the converter in front of it.",
    minutes: 2,
  },
];
