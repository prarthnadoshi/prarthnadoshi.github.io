import type { WorkStory } from "../model";

export const pulsedPowerSupply: WorkStory = {
  slug: "pulsed-power-supply",
  title: "Pulsed Power Supply: simulation and power-stage design for an 800 V, 35 A supply",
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
    "A high-voltage pulsed supply study where detailed simulation exposed a startup transient above the proposed transistor rating.",
    "Independently modeled an approximately 800 V, 35 A pulsed power supply from three-phase input through rectification, filtering and transistor switching.",
    "Selected proposed power-stage components and presented the simulation results to the R&D team.",
    "Examined both steady-state output and startup transients before any hardware implementation.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "RAM Enterprise" },
      { name: "My role", text: "Sole Designer, circuit modeling, architecture, component selection and simulation" },
      { name: "Team", text: "Independent design study within the R&D team" },
      { name: "Timeline", text: "July 2021 to October 2021" },
      { name: "Status", text: "Simulation study presented for design review; hardware not built" },
      { name: "Technologies", text: "MATLAB, Simulink, Simscape Electrical, IGBT modules, diode modules" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "A pulsed supply must deliver repeatable high-voltage output while keeping its switching devices within safe operating limits.",
            "Steady-state voltage alone is not enough to establish component suitability.",
            "The design needed to account for DC-link charging, filter transients, switching behavior and semiconductor voltage stress.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "**800 V, 35 A** target supply rating.",
            "Approximately **820 V simulated output** and **36 A simulated current**.",
            "**23 Ω** modeled load and **20 kHz** switching frequency.",
            "Approximately **1,470 V startup transient**, exceeding the proposed **1,200 V transistor rating**.",
            "Identified controlled startup as a requirement before hardware construction.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Built the model incrementally, beginning with the three-phase six-diode rectifier and adding the DC-link filter and switching stages.",
            "Designed the DC-link filter around a 6 mH inductor and 6,800 µF capacitor.",
            "Modeled a second filter using a 100 mH inductor and 6,800 µF capacitor.",
            "Simulated two transistor stages operating at approximately 20 kHz, with different duty-cycle requirements.",
            "Used a 0.1 µs solver step to capture switching transitions and transient voltage peaks.",
            "Also modeled a 12-pulse rectifier using star and delta windings as an alternative input stage.",
        ]] },
      ],
      architecture: [
        { kind: "diagram", diagram: "pulsed-power-supply" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Checked simulated output voltage and current against the 23 Ω load.",
            "Verified that approximately 820 V across the load corresponded to roughly 35.7 A.",
            "Reviewed the DC-link voltage, filter transients and output pulses.",
            "Presented the results and component requirements for R&D design review.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Selected controlled startup rather than relying on the DC link to settle naturally.",
            "Considered 1,600 V-class rectifier modules for additional voltage margin.",
            "Used a 0.1 µs simulation step rather than a coarser 10 µs step.",
            "Built the model stage by stage to isolate the source of unexpected transients.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Identified a startup peak of approximately 1,470 V at the second filter, above the proposed 1,200 V transistor rating.",
            "Observed the DC link rise to approximately 1,300 V due to energy returned through the filter.",
            "Used this result to establish controlled energization as a design requirement.",
            "Evaluated proposed 1,600 V diode modules and 1,200 V, 200 A transistor modules against the simulated operating conditions.",
        ]] },
      ],
    },
  },
  tools: ["MATLAB", "Simulink", "Simscape Electrical", "IGBT Modules", "Diode Modules"],
  description: "Simulink design of an 800 V, 35 A pulsed supply, and the startup surge above device limits that it caught before hardware.",
};
