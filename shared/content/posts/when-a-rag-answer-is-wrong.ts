import type { PostBody } from "../model";

export const ragAnswerIsWrong: PostBody = {
  parts: [
    {
      title: "One wrong answer, four causes",
      text: [
        "A customer asks how long an opened item can be returned. The assistant says 30 days. The right answer is 14.",
        "The first idea is usually a new prompt or a larger model. Look first at where the right passage went.",
        "Perhaps nobody wrote it down. Perhaps the search ranked it ninth, and the model reads only five. Perhaps it was found and then cut for space. Or the model had it and overlooked it. A study of three systems names all four among its points of failure [1].",
      ],
      figure: "trace",
      scene: { failure: "missing" },
    },
    {
      title: "Three questions find the place",
      text: [
        "Take the questions that went wrong and mark the passage that answers each one. Then ask three things in this order. Is it in the documents? Is it among the results that are read? Is it in the prompt?",
        "The first no is the place to repair. Three times yes means that the search did its work and the model did not. Counted over a whole test set, the second question is called recall at k. It needs no language model, so it can run on every change.",
      ],
      figure: "trace",
      scene: { failure: "ranked" },
    },
    {
      title: "A right answer can hide a bad search",
      text: [
        "Answers alone will mislead you. In one study, leading models were still right 35% to 62% of the time when the passages did not hold enough to answer [2]. The authors believe that most of those answers came from training, and some were lucky guesses. For your own return policy, that luck runs out.",
        "Passages can also make a model bolder. In the same research, one open model was wrong on 10% of the questions without any passages. With passages that were not enough, it was wrong on 66% [3]. It said far less often that it did not know.",
      ],
      figure: "trace",
      scene: { failure: "cut" },
    },
    {
      title: "Repair the step that failed",
      text: [
        "A missing page needs an author. A passage ranked too low needs a better search. In one vendor’s test, giving each passage its context, adding keyword search and reranking the results cut failed searches by 67% [4]. A passage cut for space needs a stricter ranking, so that fewer passages say more.",
        "Only the last case is mainly about the prompt or the model. In the first, the assistant should also have said that it does not know.",
      ],
      figure: "trace",
      scene: { failure: "skipped" },
    },
  ],
  check: {
    title: "Before you touch the prompt",
    rows: [
      { name: "A marked test set", text: "Keep a few hundred real questions, each with the passage that answers it." },
      { name: "Four boxes", text: "Count found and right, found and wrong, not found and right, not found and wrong. Each box has another cause." },
      { name: "Questions without an answer", text: "Include some that the documents cannot answer, and count an honest no as a pass." },
      { name: "Citations", text: "Compare each citation with the passage it names. Across ten models with web search, 31% of citations misstated their source or had no support in it [5]." },
      { name: "The order", text: "Put the right passage first, last and in the middle. Some models still lose a task that stands in the middle [6]." },
      { name: "Every change", text: "Run the search test each time the documents, the splitting or the ranking changes." },
    ],
  },
  mine: {
    text: "SyncX, the support assistant I lead at MindSyncX Labs, was improved in this order. The right passage used to reach the model for 73% of the questions that the documents can answer. Now it does for 91%, and correct answers rose from 72% to 86%.",
    links: [
      { label: "SyncX", href: "/work/mindsyncx-platform" },
      { label: "an assistant that has to prove its answer", href: "/research#agent" },
    ],
  },
  sources: [
    { label: "Seven failure points when engineering a RAG system", href: "https://arxiv.org/abs/2401.05856", note: "AI engineering conference CAIN, 2024. Three case studies." },
    { label: "Sufficient context: a new lens on RAG systems", href: "https://arxiv.org/abs/2411.06037", note: "ICLR 2025. Answers with and without enough evidence." },
    { label: "The role of sufficient context", href: "https://research.google/blog/deeper-insights-into-retrieval-augmented-generation-the-role-of-sufficient-context/", note: "Google Research, 2025. The same study, explained by its authors." },
    { label: "Introducing contextual retrieval", href: "https://www.anthropic.com/research/contextual-retrieval", note: "Anthropic, 2024. The vendor’s own test, for the first 20 results." },
    { label: "Verified misguidance", href: "https://arxiv.org/abs/2605.28565", note: "arXiv, 2026. Citations of ten models, checked against their sources." },
    { label: "Positional failures in long-context models", href: "https://arxiv.org/abs/2605.23170", note: "arXiv, 2026. The same task in the middle and at the end of a long text." },
  ],
};
