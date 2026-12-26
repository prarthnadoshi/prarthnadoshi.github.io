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
    summary: "A successful reply is not proof that an agent completed the task. Test the state it changed, whether it repeats reliably, and whether approval protects the exact action.",
    description: "How to evaluate tool-using AI agents before release: verify backend state, measure repeatability, test retries and prompt injection, and bind human approval to the exact action.",
    minutes: 3,
  },
  {
    slug: "from-gps-points-to-whole-trips",
    area: "data",
    field: "Data Engineering",
    title: "From GPS points to whole trips",
    summary: "A larger location table is not necessarily a better mobility dataset. The useful unit is a correctly reconstructed trip.",
    description: "How to turn raw GPS observations into reliable vehicle trips: handle timestamps and gaps, choose trip boundaries, map-match trajectories, store data efficiently and protect location privacy.",
    minutes: 3,
  },
  {
    slug: "why-interleave-a-buck-converter",
    area: "power",
    field: "Power Electronics",
    title: "Why interleave a buck converter?",
    summary: "Interleaving spreads current across phases and reduces the ripple seen by the input and output networks. The benefit depends on timing, operating point and layout.",
    description: "A practical explanation of four-phase buck converters: 90-degree phase shifts, ripple cancellation, current sharing, layout effects and what to measure on the bench.",
    minutes: 3,
  },
  {
    slug: "when-a-rag-answer-is-wrong",
    area: "ai",
    field: "AI Engineering",
    title: "When a RAG answer is wrong, check the evidence first",
    summary: "A wrong RAG answer can begin with missing documents, poor retrieval, broken context assembly or unsupported generation. Measure each stage before changing the model.",
    description: "Diagnose RAG failures by checking source coverage, retrieval recall, context assembly, answer correctness and citation support. Learn why better prompts cannot repair missing evidence.",
    minutes: 3,
  },
  {
    slug: "what-90-percent-confidence-means",
    area: "ml",
    field: "Machine Learning",
    title: "What should 90% confidence mean?",
    summary: "A model’s confidence is useful only when it matches observed outcomes on the data where the model will be used.",
    description: "What probability calibration means, how to check whether 90% confidence is really correct nine times in ten, why temperature scaling helps, and what changes under distribution shift.",
    minutes: 3,
  },
  {
    slug: "why-ai-data-centers-move-to-800-volts",
    area: "power",
    field: "Power Electronics",
    title: "Why AI data centers are moving toward 800 V DC",
    summary: "Higher-voltage DC distribution reduces current for a given power level, but the real engineering challenge is the complete conversion, protection and safety architecture.",
    description: "Why AI data centers are adopting 800 V DC: the current calculation, the path from 800 V to GPU voltage, the latest OCP ecosystem work and the protection challenges.",
    minutes: 3,
  },
  {
    slug: "can-a-model-hear-a-converter-age",
    area: "ml",
    field: "Machine Learning",
    title: "Can a model tell when a converter is aging?",
    summary: "A rise in ripple can indicate component degradation, but temperature and load can create similar changes. A useful model has to separate operating conditions from wear.",
    description: "How machine learning can detect power-converter aging from electrical signals, why temperature and load can imitate degradation, and how to validate models on unseen operating conditions and hardware.",
    minutes: 3,
  },
];
