import type { PostBody } from "../model";

export const converterAge: PostBody = {
  parts: [
    {
      title: "The signal changes as components age",
      text: [
        "A switching converter produces ripple at its input and output. The shape and size of that ripple depend on the power stage, switching conditions and the components connected to it.",
        "In an aluminum electrolytic capacitor, aging can change equivalent series resistance (ESR), capacitance and dissipation factor. Those changes affect heating and ripple behavior. ESR and impedance also depend on frequency and temperature, so a change in the measured waveform does not automatically mean the component has aged.",
        "The latest TDK technical guide, published in August 2026, explains that electrolyte resistance rises as temperature falls and that capacitance and impedance vary with temperature and frequency. The precise response depends on the capacitor series and measurement conditions. A model should use the component’s datasheet and operating range rather than assume one universal temperature multiplier. TDK technical information.",
      ],
      figure: "ripple",
      scene: { wear: 100, celsius: 20, unit: "first", rule: "fixed" },
      from: { wear: 0 },
    },
    {
      title: "A cold start can look like degradation",
      text: [
        "Imagine a model trained on measurements collected around room temperature. The same healthy converter starts operating in a colder environment. The capacitor’s impedance changes, the ripple changes, and the model may interpret that difference as aging.",
        "Load changes can create a similar problem. A converter operating at a different current, switching mode or transient profile may produce a different signal even when its components have not degraded.",
        "The model needs enough operating context to distinguish those effects. Depending on the system, that may include temperature, load, input voltage, switching frequency, operating mode and unit-specific baseline measurements.",
      ],
      figure: "ripple",
      scene: { wear: 0, celsius: 0, unit: "first", rule: "fixed" },
    },
    {
      title: "Test on conditions the model has not seen",
      text: [
        "Randomly splitting adjacent samples from the same device into training and test sets can make a model look better than it is. A stronger evaluation holds out operating conditions, time periods or entire converter units.",
        "For a practical study, compare at least three baselines: a simple threshold or physics-based model, a conventional machine-learning model, and the proposed temporal model. Test across temperatures and loads. Where possible, use real accelerated-aging data and verify whether the same indicators are present on hardware.",
        "Recent research is moving in this direction. A 2025 preprint, PE-TSFM, uses 141 million unlabeled timestamps from an operating converter to pre-train a power-electronics time-series model and reports 92% accuracy under unseen operating conditions in its experiments. A June 2026 study in Measurement: Energy reports more than 95% detection accuracy and fewer than 4% false alarms for an online capacitor-aging method evaluated on simulated ripple-voltage data under varying operating conditions. A separate 2026 IEEE study uses physics-informed simulation-to-hardware alignment on a three-phase traction inverter and reports 98.9% classification accuracy in its test setup. Both results are encouraging, but neither is a guarantee of performance on a different converter or field installation. PE-TSFM, the 2026 HTM study and the IEEE simulation-to-hardware study.",
      ],
      figure: "ripple",
      scene: { wear: 100, celsius: 20, unit: "next", rule: "temperature" },
    },
  ],
  check: {
    title: "What a credible aging model should prove",
    rows: [
      { name: "Temperature", text: "It has been tested across the operating range, including cold starts and thermal changes." },
      { name: "Load", text: "It distinguishes degradation from normal changes in current, voltage and switching mode." },
      { name: "Another unit", text: "It has been evaluated on a converter that was not used to train or tune the model." },
      { name: "Real degradation", text: "The test includes genuine aging evidence, not only a simulated parameter change or an inserted resistor." },
      { name: "Early warning", text: "It reports false alarms, missed detections and lead time, not accuracy alone." },
    ],
  },
  mine: {
    text: [
      "I have worked on streaming vibration-feature extraction for ARM hardware, where the goal was to preserve useful machine-condition information while reducing the data that needs to be stored or transmitted. That work leads to a research question I want to explore further in power electronics: can phase-level electrical signatures reveal which part of a converter is degrading, using measurements the converter already produces?",
      "The difficult part is not only detecting a changing waveform. It is proving that the change comes from degradation rather than temperature, load or a different unit.",
    ],
    links: [
      { label: "Vibration feature library", href: "/work/vibration-feature-library" },
      { label: "Converter-health research question", href: "/research#converter-health" },
      { label: "Phase-drift lab note", href: "/research#drift" },
    ],
  },
  refs: [
    { label: "TDK technical information", href: "https://www.tdk-electronics.tdk.com/download/530704/99d088dd0d238ab7f88c9bdaf8d0da02/pdf-generaltechnicalinformation.pdf" },
    { label: "PE-TSFM", href: "https://arxiv.org/abs/2511.08250" },
    { label: "2026 HTM study", href: "https://www.sciencedirect.com/science/article/pii/S2950345026000138" },
    { label: "IEEE simulation-to-hardware study", href: "https://vbn.aau.dk/da/publications/physics-informed-simulation-to-hardware-alignement-for-dc-link-ca/" },
  ],
  sources: [
    { label: "Aluminum Electrolytic Capacitors: General Technical Information", href: "https://www.tdk-electronics.tdk.com/download/530704/99d088dd0d238ab7f88c9bdaf8d0da02/pdf-generaltechnicalinformation.pdf", note: "TDK Electronics, August 2026." },
    { label: "PE-TSFM: Self-Supervised Time-Series Learning for Generalizable Power Converter Health Monitoring under Unseen Conditions", href: "https://arxiv.org/abs/2511.08250", note: "arXiv preprint, November 2025." },
    { label: "Hierarchical Temporal Memory-Based Predictive Maintenance of DC-Link Capacitors in Power Electronic Converters", href: "https://www.sciencedirect.com/science/article/pii/S2950345026000138", note: "Measurement: Energy, June 2026." },
    { label: "Physics-Informed Simulation-to-Hardware Alignment for DC-Link Capacitor Condition Monitoring", href: "https://vbn.aau.dk/da/publications/physics-informed-simulation-to-hardware-alignement-for-dc-link-ca/", note: "IEEE Transactions on Power Electronics, 2026." },
  ],
};
