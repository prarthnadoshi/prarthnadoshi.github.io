import type { WorkStory } from "../model";

const lead = "A power-electronics design study for an approximately 800 V, 35 A pulsed power supply, covering the complete power path from three-phase AC input through rectification, energy storage, transistor switching, and output delivery.";

export const pulsedPowerSupply: WorkStory = {
  slug: "pulsed-power-supply",
  title: "Pulsed Power Supply: simulation and power-stage design for an 800 V, 35 A pulsed supply",
  area: "power",
  topics: ["Power electronics", "Simulation"],
  org: "RAM Enterprise",
  role: "ram-enterprise",
  card: {
    kind: "Power-stage design and simulation",
    year: 2021,
    text: "A high-voltage pulsed supply design in which simulation exposed a startup surge above the switching devices’ rating and made controlled startup a core requirement.",
    mark: { value: "800 V · 35 A", label: "Target output specification" },
  },
  result: "800 V, 35 A power-stage design and simulation using MATLAB and Simulink.",
  brief: [
    lead,
    "I independently developed the Simulink and Simscape Electrical models, selected the proposed power-stage components, and presented the design for review within the R&D team at RAM Enterprise.",
    "An important result came from examining startup behaviour. Although the simulated output reached the required voltage and current under steady-state operation, the second LC filter produced a transient voltage of approximately 1,470 V during startup, exceeding the rating of the proposed 1,200 V transistor modules.",
    "Identifying this condition before building hardware made controlled startup a key requirement for the next design stage.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "RAM Enterprise." },
      { name: "My role", text: "Sole designer, responsible for circuit modeling, power-stage architecture, component selection, and simulation." },
      { name: "Team", text: "Independent design study within the R&D team." },
      { name: "Timeline", text: "July 2021 to October 2021." },
      { name: "Status", text: "Simulation study presented for design review; hardware not built." },
      { name: "Technologies", text: "MATLAB, Simulink, Simscape Electrical, IGBT modules, and diode modules." },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "A pulsed power supply must convert an incoming electrical source into a controlled DC bus and then deliver repeatable high-voltage pulses to a load.",
            "The steady-state output is only one part of the design. The startup sequence, filter behaviour, stored energy, and semiconductor voltage stress are equally important.",
            "The objective was to design and simulate an 800 V, 35 A-class power stage capable of producing controlled pulses into a resistive load.",
            "The model needed to capture both normal switching operation and transient behaviour before any hardware components were selected for implementation.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { value: "800 V, 35 A", label: "Target supply rating" },
            { before: "Approximately", value: "820 V", label: "Simulated pulse voltage", evidence: ["E-RAM-048", "E-RAM-049"] },
            { before: "Approximately", value: "36 A", label: "Simulated pulse current", evidence: ["E-RAM-048", "E-RAM-049"] },
            { value: "23 Ω", label: "Load resistance" },
            { value: "20 kHz", label: "Switching frequency", evidence: ["E-RAM-040"] },
            { before: "Approximately", value: "1,470 V", label: "Startup transient", evidence: ["E-RAM-048", "E-LAB-003"] },
            { value: "1,200 V", label: "Proposed transistor rating" },
          ],
        },
        {
          kind: "text",
          text: [
            "The steady-state simulation met the intended output range, but the startup transient exceeded the proposed transistor voltage rating.",
            "This was the main design issue identified during the study.",
          ],
        },
      ],
      work: [
        {
          kind: "parts",
          numbered: true,
          parts: [
            {
              title: "Building the complete power-stage model",
              text: [
                "The system begins with a three-phase AC source feeding a six-diode rectifier bridge.",
                "An LC filter produces the DC link, which supplies two switching stages operating at approximately 20 kHz.",
                "A second LC filter sits between the switching stages, separating their electrical behaviour before the final stage generates the output pulses.",
                "The model was built incrementally, beginning with the rectifier and gradually adding the filters and switching stages.",
                "This made it easier to identify which component or stage introduced a particular transient.",
              ],
            },
            {
              title: "Separating stages through filtering",
              text: [
                "The design used a 6 mH inductor and a 6,800 µF capacitor in the DC-link filter.",
                "A second 100 mH inductor and 6,800 µF capacitor formed the intermediate filter between the transistor stages.",
                "Both transistor stages operated at 20 kHz, with the first stage near full duty and the second stage using a 50% pulse to shape the output.",
              ],
            },
            {
              title: "Increasing simulation resolution",
              text: [
                "The switching stages operate at 20 kHz, giving a switching period of 50 µs.",
                "I used a simulation solver step of 0.1 µs rather than 10 µs to capture switching transitions and transient behaviour more accurately.",
                "A coarse step can miss the voltage peaks and switching details that determine semiconductor stress.",
              ],
            },
          ],
        },
      ],
      architecture: [
        { kind: "text", text: ["The proposed power path consists of:"] },
        { kind: "diagram", diagram: "pulsed-power-supply" },
        { kind: "text", text: ["A 12-pulse rectifier using star and delta windings was also modeled as an alternative input-stage architecture."] },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "The simulated voltage and current were checked against the load resistance.",
            "An 820 V output across 23 Ω corresponds to approximately 35.7 A, consistent with the simulated current of around 36 A.",
            "The input voltage, DC-link voltage, filter transients, and output pulses were reviewed from the simulation plots and presented to the R&D team.",
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            ["Controlled startup", "Rely on settled DC-link voltage", "The startup transient exceeded the transistor rating."],
            ["1,600 V-class rectifier modules", "Lower-voltage diode class", "Provides additional voltage margin for the rectifier stage."],
            ["0.1 µs simulation step", "10 µs step", "Captures switching edges and transient peaks."],
            [
              "Build and test each stage independently",
              "Model the complete circuit immediately",
              "Helps isolate errors as new circuit elements are introduced.",
            ],
          ],
        },
      ],
      security: [
        {
          kind: "parts",
          parts: [
            {
              title: "Identifying the startup voltage surge",
              text: [
                "The DC link settles near 830 V under the simulated operating conditions.",
                "However, when the second filter is energized, its transient response produces a peak of approximately 1,470 V. Energy returned through the filter also raises the DC-link voltage to approximately 1,300 V.",
                "The proposed transistor modules were rated for 1,200 V.",
                "The result showed that choosing components based only on steady-state voltage would have been insufficient. The startup transient needed to be addressed through controlled energization or a higher-rated component selection.",
              ],
            },
            {
              title: "Shortlisting semiconductor devices",
              text: [
                "The study considered 1,600 V-class diode modules and 1,200 V, 200 A transistor modules from two suppliers.",
                "The devices were represented in the model to evaluate the intended power stage and component requirements.",
                "The startup transient made a controlled-start strategy essential if the proposed transistor class was retained.",
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "The study ended with the design review, and no hardware was built.",
            "The findings were used to identify the startup problem and inform component selection for a possible hardware design.",
            "A hardware version would begin with a controlled start and then bring up one stage at a time, in the order the model was built.",
          ],
        },
      ],
    },
  },
  tools: ["MATLAB", "Simulink", "Simscape Electrical", "IGBT Modules", "Diode Modules"],
  description: "Simulink design of an 800 V, 35 A pulsed supply, and the startup surge above device limits that it caught before hardware.",
};
