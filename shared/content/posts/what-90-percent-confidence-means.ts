import type { PostBody } from "../model";

export const ninetyPercentConfidence: PostBody = {
  parts: [
    {
      title: "Confidence is a promise that can be measured",
      text: [
        "If a classifier assigns about 90% confidence to a group of predictions, roughly nine out of ten of those predictions should be correct. That is the idea behind calibration.",
        "It does not mean that every individual prediction with a score of 0.90 has a 90% chance of being correct in isolation. Calibration is a property measured across a set of predictions. Collect the predictions, group them by confidence, and compare each group’s average confidence with its observed accuracy. Plot the results in a reliability diagram. A well-calibrated model stays close to the diagonal.",
        "A model can have high accuracy and still be overconfident. It can also be well calibrated but not very accurate. Those are different properties, so measure both.",
      ],
      figure: "calibration",
      scene: { temperature: 10, room: "known" },
    },
    {
      title: "Temperature scaling can adjust confidence, not fix the model",
      text: [
        "For a classifier that produces logits, temperature scaling divides the logits by a learned scalar before applying softmax. The temperature is fitted on a held-out calibration set.",
        "Because the same scalar is applied to every logit, the predicted class ranking does not change. The model’s decisions do not become more accurate simply because the probabilities look better. The purpose is to make the confidence scores better match observed frequencies on a representative calibration set.",
        "Temperature scaling is a useful baseline, not a universal repair. It should be evaluated with a reliability diagram and appropriate metrics such as Brier score or log loss. Expected calibration error can be useful too, but its value depends on how confidence bins are defined.",
      ],
      figure: "calibration",
      scene: { temperature: 20, room: "known" },
    },
    {
      title: "The environment can change the promise",
      text: [
        "A model calibrated in one hospital, factory, camera setup or operating condition may become miscalibrated somewhere else. Temperature, hardware, class prevalence, sensor placement and user behavior can all change the data distribution.",
        "A 2026 study at ICML examined calibration under distribution shift in mixture-of-experts models. It found that calibrating individual experts does not automatically guarantee calibration of a soft-routed mixture. The broader lesson is practical: measure the complete deployed system, including its routing and decision logic, rather than assuming that calibration at one component transfers to the whole pipeline. Toward Calibrated Mixture-of-Experts Under Distribution Shift.",
      ],
      figure: "calibration",
      scene: { temperature: 20, room: "new" },
    },
    {
      title: "Let the cost of an error set the decision threshold",
      text: [
        "Calibration helps turn probabilities into decisions, but the threshold should reflect the cost of mistakes.",
        "For a simple binary decision with no cost assigned to correct outcomes, let C_FP be the cost of a false positive and C_FN the cost of a false negative. Acting on the positive class is preferred when:",
        { formula: { left: "p >", top: "C_FP", bottom: "C_FP + C_FN", says: "p is greater than C FP divided by the sum of C FP and C FN" } },
        "If a missed positive is nine times as costly as a false alarm, the threshold is 10%, not 90%. In a real system, the costs may be uncertain and operational constraints matter, but the equation shows why a universal 0.5 threshold is not always sensible.",
        "Cases near the decision boundary can be routed to a person. Decide in advance how many such cases the review team can handle and how the system behaves when that capacity is reached.",
      ],
      figure: "threshold",
      scene: { miss: 9, limit: 10 },
      from: { miss: 1, limit: 50 },
    },
  ],
  check: {
    title: "Before trusting a confidence score",
    rows: [
      { text: "Use a calibration set separate from the model-training data." },
      { text: "Report accuracy and calibration separately." },
      { text: "Inspect the full reliability curve, not only one average metric." },
      { text: "Re-evaluate after a site, sensor, model, class distribution or routing change." },
      { text: "Include an abstention or human-review path for uncertain cases." },
    ],
  },
  mine: {
    text: [
      "In HAigenie, which recognizes individual steps in a hand-hygiene video, raw confidence scores were not directly comparable across steps. I fitted a calibration curve for each step so that the resulting probabilities could be interpreted against observed outcomes. The next question is whether that calibration remains valid when the camera, site or operating conditions change.",
    ],
    links: [
      { label: "HAigenie", href: "/work/hand-hygiene-vision" },
      { label: "Calibration and model drift", href: "/research#drift" },
    ],
  },
  refs: [
    { label: "Toward Calibrated Mixture-of-Experts Under Distribution Shift", href: "https://arxiv.org/abs/2606.20544" },
  ],
  sources: [
    { label: "On Calibration of Modern Neural Networks", href: "https://arxiv.org/abs/1706.04599", note: "ICML 2017." },
    { label: "Revisiting the Calibration of Modern Neural Networks", href: "https://arxiv.org/abs/2106.07998", note: "NeurIPS 2021." },
    { label: "Can You Trust Your Model’s Uncertainty? Evaluating Predictive Uncertainty Under Dataset Shift", href: "https://arxiv.org/abs/1906.02530", note: "NeurIPS 2019." },
    { label: "Toward Calibrated Mixture-of-Experts Under Distribution Shift", href: "https://arxiv.org/abs/2606.20544", note: "ICML 2026." },
    { label: "The Foundations of Cost-Sensitive Learning", href: "https://cseweb.ucsd.edu/~elkan/rescale.pdf", note: "IJCAI 2001." },
  ],
};
