import type { WorkStory } from "../model";

export const pulsedPowerSupply: WorkStory = {
  slug: "pulsed-power-supply",
  title: "Pulsed power supply: 800 V, 35 A power-stage design in Simulink",
  area: "power",
  topics: ["Power electronics", "Simulation"],
  org: "RAM Enterprise",
  role: "ram-enterprise",
  card: {
    kind: "Power-stage design and simulation",
    year: 2022,
    text: "A high-voltage pulsed supply design in which simulation exposed a startup surge above the switching devices’ rating and made controlled startup a core requirement.",
    mark: { value: "800 V · 35 A", label: "Target output specification" },
  },
  result: "The power stage of an 800 V, 35 A pulsed supply, designed from the three-phase input to the pulses at the load. Simulation met the rating and exposed a startup surge above what the transistors can take, before any hardware was built.",
  brief: [
    "A pulsed supply has to store energy, then release it in sharp, repeatable bursts. The steady state is the simple part. Power-on is where devices die.",
    "I owned this study inside the R&D team: every model, the proposed power stage, the choice of devices and the design review.",
  ],
  facts: { role: "Sole designer: models, power stage, device selection", team: "Within the R&D team at RAM Enterprise", period: "Jul 2021 to Oct 2021", status: "Design study, presented for review" },
  tech: [
    { name: "Rectify, store, switch", text: "A six-diode bridge and an LC filter turn three-phase power into a DC link that settles near 830 V. A 415 V line would give only about 560 V, so the model’s source is set higher. Two transistor stages at 20 kHz, with a filter between them, turn the link into pulses at the load." },
    { name: "The surge before the calm", text: "At power-on the second filter rings up to about 1,470 V, and the energy it gives back lifts the link to about 1,300 V. The transistors are rated for 1,200 V, so a controlled start became the first requirement for the hardware." },
    { name: "Devices shortlisted", text: "1,600 V diode modules and 1,200 V, 200 A transistor modules from two suppliers, labeled on the model for the review. With surges like these, the transistors need the controlled start or a higher class." },
    { name: "Grown one stage at a time", text: "Each stage began as a model of its own, from a single rectifier up to the full chain, so that every new effect had one possible cause." },
  ],
  diagram: "pulsed-power-supply",
  results: [
    { value: "820 V, 36 A", label: "pulses at the load", context: "In simulation, into 23 Ω, against a rating of 800 V and 35 A.", evidence: ["E-RAM-048", "E-RAM-049"] },
    { value: "1,470 V", label: "surge caught before hardware", context: "After the second filter at startup, and about 1,300 V on the DC link. The transistors are rated for 1,200 V.", evidence: ["E-RAM-048", "E-LAB-003"] },
    { value: "20 kHz", label: "switching in both stages", context: "With a filter between them to separate the two.", evidence: ["E-RAM-040"] },
  ],
  decisions: [
    { chose: "A controlled start", over: "relying on the settled voltage", because: "The link swings to about 1,300 V before it settles near 830 V, and the devices have to survive both." },
    { chose: "Diode modules rated 1,600 V", over: "a lower class", because: "The rectifier sits on the line and needs margin above the DC link." },
    { chose: "A solver step of 0.1 µs", over: "10 µs", because: "At 20 kHz a full cycle lasts 50 µs, and a coarse step blurs the edges that matter." },
  ],
  tested: [
    "Results checked by hand: 820 V across 23 Ω gives 35.7 A, in line with the 36 A on the plot.",
    "Input, DC link and output read from the plots and presented in a design review.",
  ],
  notes: [
    { heading: "Power stage", points: [
      "A 6 mH inductor and 6,800 µF of capacitance smooth the rectified voltage.",
      "A second filter of 100 mH and 6,800 µF sits between the two transistor stages.",
      "Stage one runs near full duty. Stage two runs at 50% and shapes the pulses.",
      "The load feels the same surge: its current first peaks at about 64 A, which is about 1,470 V across 23 Ω, and then settles.",
    ] },
    { heading: "Models", points: [
      "The work began with a bridge on 415 V sources and moved through LC filters and pulsed stages to the full supply.",
      "A 12-pulse rectifier with star and delta windings was modeled as an alternative.",
      "Everything ran in Simulink with Simscape Electrical.",
    ] },
  ],
  questions: [
    "How far can a trained model stand in for the circuit simulator when thousands of designs have to be searched?",
    "Can pulse shape, device stress and losses be traded off in one search?",
    "What is the fastest start that never crosses a device’s limit?",
  ],
  tools: ["MATLAB", "Simulink", "Simscape Electrical", "IGBT modules", "Diode modules"],
  description: "Simulink design of an 800 V, 35 A pulsed supply, and the startup surge above device limits that it caught before hardware.",
};
