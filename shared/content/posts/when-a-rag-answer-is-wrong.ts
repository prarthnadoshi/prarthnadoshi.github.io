import type { PostBody } from "../model";

export const ragAnswerIsWrong: PostBody = {
  parts: [
    {
      title: "One wrong answer can have several causes",
      text: [
        "A customer asks how long an opened item can be returned. The support assistant replies, “30 days.” The policy says 14.",
        "The obvious reaction is to rewrite the prompt or switch to a larger model. But first ask where the correct answer disappeared.",
        "The policy may not exist in the indexed documents. The retriever may have ranked the right passage too low. The passage may have been retrieved but removed during context assembly. Or the model may have received the evidence and still misread it.",
        "These are different failure modes and need different fixes. A prompt change cannot retrieve a document that was never indexed. A better embedding model cannot restore text that was truncated before generation.",
      ],
      figure: "trace",
      scene: { failure: "missing" },
    },
    {
      title: "Trace the evidence through the pipeline",
      text: [
        "For each failed question, identify the exact passage that supports the answer. Then check the pipeline in order:",
        {
          steps: [
            { name: "Source coverage", text: "Does the knowledge base contain the answer, and is the document current?" },
            { name: "Retrieval", text: "Does the answer-bearing passage appear in the top-k results? Track recall@k and ranking quality on a labeled test set." },
            { name: "Context assembly", text: "Does the complete passage reach the model, with the relevant title, section and surrounding context?" },
            { name: "Generation", text: "Does the answer follow from the supplied evidence? Does the model abstain when the evidence is insufficient?" },
            { name: "Citations", text: "Does each citation point to a passage that actually supports the sentence beside it?" },
          ],
        },
        "The 2026 ACL paper The Bottleneck Is Retrieval, Not Reading makes a related point: chunk-based retrieval can lose document-level relationships needed to answer multi-document questions. Its evidence-based generation approach evaluates answer correctness together with line-level supporting evidence.",
      ],
      figure: "trace",
      scene: { failure: "ranked" },
    },
    {
      title: "A plausible answer is not proof of grounding",
      text: [
        "A model may know a fact from pretraining and answer correctly even when the retrieved documents do not support it. It may also produce a confident answer from incomplete or irrelevant passages. A RAG evaluation therefore needs questions the documents cannot answer, with a correct abstention counted as success.",
        "Citations need their own evaluation. A 2026 arXiv study examined more than 761,000 citation pairs from ten search-augmented models. In that sample, 30.6% of citations distorted their sources and 27.1% came from domain-inappropriate sources. These figures describe that study’s test set, not every deployed RAG system, but they show why the presence of a citation is not enough. Verified Misguidance.",
      ],
      figure: "trace",
      scene: { failure: "skipped" },
    },
    {
      title: "Repair the stage that failed",
      text: [
        {
          points: [
            { text: "Missing or outdated content needs better source ingestion and document ownership." },
            { text: "Poor recall needs retrieval work: chunking, metadata, hybrid search, contextual information or reranking." },
            { text: "Truncated evidence needs better context selection and token-budget management." },
            { text: "Unsupported answers need generation constraints, evidence checks and an abstention path." },
            { text: "Weak citations need source-level validation, not just citation formatting." },
          ],
        },
        "Anthropic’s Contextual Retrieval is one example of combining contextual embeddings, keyword retrieval and reranking to reduce retrieval failures in its own evaluation. The result should be treated as a vendor-reported benchmark, not a guaranteed improvement for every corpus.",
      ],
      figure: "trace",
      scene: { failure: "cut" },
    },
  ],
  mine: {
    text: [
      "In SyncX at MindSyncX Labs, we improved the supporting-passage retrieval rate from 73% to 91% and correct answers from 72% to 92% on a fixed evaluation set of 333 questions. The important part was measuring retrieval and answer quality separately. A better final-answer score alone would not have shown which stage improved.",
    ],
    links: [
      { label: "SyncX", href: "/work/mindsyncx-platform" },
      { label: "RAG and agent research notes", href: "/research#agent" },
    ],
  },
  refs: [
    { label: "The Bottleneck Is Retrieval, Not Reading", href: "https://aclanthology.org/2026.findings-emnlp.2222/" },
    { label: "Verified Misguidance", href: "https://arxiv.org/abs/2605.28565" },
    { label: "Contextual Retrieval", href: "https://www.anthropic.com/research/contextual-retrieval" },
  ],
  sources: [
    { label: "The Bottleneck Is Retrieval, Not Reading: Diagnosing Evidence-Based Generation with RAG for Long Context Question Answering", href: "https://aclanthology.org/2026.findings-emnlp.2222/", note: "Findings of EMNLP 2026." },
    { label: "Verified Misguidance: Measuring Structural Citation Failures in Search-Augmented LLMs", href: "https://arxiv.org/abs/2605.28565", note: "arXiv, 2026." },
    { label: "Seven Failure Points When Engineering a Retrieval Augmented Generation System", href: "https://arxiv.org/abs/2401.05856", note: "2024." },
    { label: "Sufficient Context: A New Lens on Retrieval Augmented Generation Systems", href: "https://arxiv.org/abs/2411.06037", note: "Revised 2025." },
    { label: "Introducing Contextual Retrieval", href: "https://www.anthropic.com/research/contextual-retrieval", note: "Anthropic, 2024." },
  ],
};
