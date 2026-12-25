import type { PostBody } from "../model";

export const ninetyPercentConfidence: PostBody = {
  parts: [
    {
      title: "A promise you can check",
      text: [
        "A model that says 90% should be right nine times in ten. So collect every answer it gave with about 90% confidence, and count. If only 75% of them were right, the number is decoration.",
        "Do that for every level of confidence and you get a reliability diagram. A model that keeps its promise follows the diagonal. Large neural networks were found to sit below it: they are right less often than they say [1]. Some newer designs do better [2]. The only way to know is to look.",
      ],
      figure: "calibration",
      scene: { temperature: 10, room: "known" },
    },
    {
      title: "One number can repair it",
      text: [
        "The cheapest repair is temperature scaling. Divide the model’s raw scores by one number before they become probabilities, and choose that number on data it was not trained on.",
        "The ranking of the answers stays the same, so the model gets no smarter. It becomes honest. In the study that made the method popular, the average gap on one image test fell from 17% to 1% [1].",
      ],
      figure: "calibration",
      scene: { temperature: 20, room: "known" },
    },
    {
      title: "Then the room changes",
      text: [
        "The repair fits the data it was made on. Move the camera to another room, or the model to another hospital, and the same number promises too much again.",
        "A large comparison on images, text and ad clicks found that the confidence of every method got worse as the data moved away from the training data [3]. So check again at every new site, with labeled cases from that site. A few hundred show the problem.",
      ],
      figure: "calibration",
      scene: { temperature: 20, room: "new" },
    },
    {
      title: "Let the costs set the limit",
      text: [
        "Once 90% means 90%, the limit for an alarm is arithmetic. If a right decision costs nothing, divide the cost of a false alarm by the cost of a false alarm plus the cost of a miss [4]. If both cost the same, act from 50%. If a miss costs nine times as much, act from 10%.",
        "Around the limit lies a gray zone. Give those cases to a person. “I am not sure” can be the most useful thing a model says.",
      ],
      figure: "threshold",
      scene: { miss: 9, limit: 10 },
      from: { miss: 1, limit: 50 },
    },
  ],
  check: {
    title: "Before you trust a score",
    rows: [
      { name: "Fresh cases", text: "Measure on cases the model has not seen, from the place where it will work." },
      { name: "The whole curve", text: "A small average gap can hide a large one near the limit, where the decisions are made." },
      { name: "Every group", text: "Check each site, device and class by itself. An average hides the one that is wrong." },
      { name: "The gray zone", text: "Decide who gets the unclear cases, and how many that person can handle in a day." },
    ],
  },
  mine: {
    text: "HAigenie watches a hand wash and names each step. Its raw scores could not be compared, because every step had a scale of its own. I fitted a curve for each step, and now the scores of all steps can be read on one scale.",
    links: [
      { label: "HAigenie", href: "/work/hand-hygiene-vision" },
      { label: "a lab model that states its chances", href: "/research#drift" },
    ],
  },
  sources: [
    { label: "On calibration of modern neural networks", href: "https://arxiv.org/abs/1706.04599", note: "ICML 2017. Reliability diagrams and temperature scaling." },
    { label: "Revisiting the calibration of modern neural networks", href: "https://arxiv.org/abs/2106.07998", note: "NeurIPS 2021. Newer image models are better calibrated." },
    { label: "Can you trust your model’s uncertainty?", href: "https://arxiv.org/abs/1906.02530", note: "NeurIPS 2019. What happens when the data moves." },
    { label: "The foundations of cost-sensitive learning", href: "https://cseweb.ucsd.edu/~elkan/rescale.pdf", note: "IJCAI 2001. Where the formula for the limit comes from." },
  ],
};
