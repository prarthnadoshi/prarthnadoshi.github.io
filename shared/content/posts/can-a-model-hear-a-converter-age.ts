import type { PostBody } from "../model";

export const converterAge: PostBody = {
  parts: [
    {
      title: "Wear shows in the ripple",
      text: [
        "Every switching converter leaves a small ripple on its output. Part of it comes from the resistance inside the output capacitor. As an electrolytic capacitor dries out, that resistance rises, and the ripple rises with it.",
        "There is a common limit for the end of its life: the resistance has doubled, or a fifth of the capacitance is gone [1]. So a model that listens to the ripple should hear the end coming.",
      ],
      figure: "ripple",
      scene: { wear: 100, celsius: 20, unit: "first", rule: "fixed" },
      from: { wear: 0 },
    },
    {
      title: "A cold morning sounds the same",
      text: [
        "Cool the same capacitor to freezing point while it is new. Its resistance rises too, to two or three times its value at room temperature [2], and the ripple crosses the limit. The alarm calls a healthy part worn out.",
        "Tell the alarm the temperature and the mistake is gone. A learned model needs the same help. Without the temperature it learns the weather.",
      ],
      figure: "ripple",
      scene: { wear: 0, celsius: 0, unit: "first", rule: "fixed" },
    },
    {
      title: "The next converter has its own voice",
      text: [
        "Now move the alarm to another converter, one with a better capacitor. It ripples less from its first day. A worn part stays under the limit, and nobody is warned. It helps to compare each converter with its own first day. So record the first hours of every unit, at a few temperatures, and keep them.",
        "Learned models have the same trouble. On one 5 kW drive, common models graded the wear of a power switch correctly 52% to 57% of the time on load patterns they knew. On a new pattern they reached 34% to 46% [3]. A new design that had first read millions of unlabeled measurements reached more than 90%. Even that was the same machine, and the next machine is the open question.",
      ],
      figure: "ripple",
      scene: { wear: 100, celsius: 20, unit: "next", rule: "temperature" },
    },
  ],
  check: {
    title: "Before you believe an aging model",
    rows: [
      { name: "Temperature", text: "Is it recorded with every measurement, and did the test include a cold start?" },
      { name: "Another machine", text: "Was the model tested on a converter it never saw, or only on new days of the same one?" },
      { name: "A plain rival", text: "Does it beat a fitted line with two inputs? If not, use the line." },
      { name: "Real wear", text: "Did the parts age, or did somebody swap in a resistor? Both help, but they prove different things." },
    ],
  },
  mine: {
    text: "This is close to the first question I would take into a PhD: which phase of a converter is wearing out, read from its output alone. The lab has an ideal version to try.",
    links: [
      { label: "the research question", href: "/research#converter-health" },
      { label: "the drifting phase in the lab", href: "/research#drift" },
      { label: "features from machine vibration", href: "/work/vibration-feature-library" },
    ],
  },
  sources: [
    { label: "Review of health monitoring for capacitors in converters", href: "https://www.mdpi.com/1424-8220/20/13/3740", note: "Sensors, 2020. Limits for the end of life." },
    { label: "Application guide for aluminum electrolytic capacitors", href: "https://www.cde.com/resources/technical-papers/KNO_CD_AEappGuide_R2.pdf", note: "Cornell Dubilier. Resistance against temperature." },
    { label: "PE-TSFM: self-supervised learning for converter health", href: "https://arxiv.org/abs/2511.08250", note: "arXiv, 2025. Four levels of wear on one 5 kW drive." },
  ],
};
