import type { WorkStory } from "../model";

export const powerElectronics: WorkStory = {
  slug: "power-electronics",
  title: "Thyristor Firing Controller: embedded firmware and isolated gate drivers",
  area: "power",
  topics: ["Power electronics", "Embedded firmware", "Hardware testing"],
  org: "RAM Enterprise",
  role: "ram-enterprise",
  card: {
    kind: "Embedded control and protection",
    year: 2022,
    text: "Firmware and driver-board work for a grid-synchronized converter, including thyristor firing, protection logic, and production testing.",
    mark: { value: "6 fault types", label: "Protection conditions handled by the controller" },
  },
  result: "Grid-synchronized dsPIC30F firmware for industrial thyristor control.",
  brief: [
    "An industrial converter control system combining grid-synchronized thyristor firing, protection logic and production testing.",
    "Developed embedded firmware for a three-phase thyristor converter.",
    "Designed and revised isolated driver boards for 1,200 V-class power transistors.",
    "Prepared production test procedures covering the controller and three hardware cards.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "RAM Enterprise" },
      { name: "My role", text: "R&D Engineer, firmware, PCB design, validation and production test procedures" },
      { name: "Team", text: "R&D team and production testers" },
      { name: "Timeline", text: "June 2021 to June 2022" },
      { name: "Status", text: "Test procedures released for production" },
      { name: "Technologies", text: "Embedded C, dsPIC30F3011, MPLAB X, XC16, Altium Designer, IGBT drivers, pulse transformers, oscilloscope testing" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "Thyristor firing must remain synchronized with the incoming three-phase AC supply.",
            "Poor timing, missing phases or undetected faults can damage the converter, particularly during startup.",
            "The design needed reliable firing control, isolated gate signals and repeatable validation before production.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "Implemented and tested **six protection conditions**.",
            "Synchronized firing across **six thyristors**.",
            "Designed and revised **1,200 V-class driver boards**.",
            "Validated a **5 µs dead band** on both switching edges.",
            "Released production test procedures for **three hardware cards**.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Used synchronization transformers and zero-crossing detection to reference firing pulses to the three-phase supply.",
            "Generated six firing outputs in 60-degree electrical sequence using timer and input-capture interrupts.",
            "Controlled firing angle through a 0 to 10 V reference.",
            "Generated five-pulse trains for each thyristor, with approximately 20 µs pulse width.",
            "Designed isolated gate-driver PCBs in Altium and validated switching, gate voltage, dead time and isolation.",
            "Built production procedures for pulse measurements, line-voltage testing and deliberate fault injection.",
        ]] },
      ],
      architecture: [
        { kind: "diagram", diagram: "power-electronics" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Tested pulse width, amplitude, spacing and train length across all six outputs.",
            "Tested driver boards independently before connecting them to the thyristor bridge.",
            "Increased line voltage gradually from 50 V to 415 V using a variable transformer.",
            "Introduced fault conditions and verified firing shutdown and the corresponding fault indication.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Tested with the driver core removed during early checks so stray pulses could not reach the power gate.",
            "Used controlled voltage increases rather than starting at full operating voltage.",
            "Applied device-specific clamp-test limits.",
            "Verified protection at a safe, controlled test level when the bench supply could not reproduce the full system limit.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Implemented protection for over-voltage, under-voltage, DC-side short circuit, over-current, phase failure or incorrect sequence, and external interlock activation.",
            "Added an independent hardware comparator for over-voltage protection.",
            "Stopped firing pulses and activated relay and indicator outputs when a fault was detected.",
            "Ramped the firing angle over up to four seconds during startup to limit DC-link inrush current.",
        ]] },
      ],
    },
  },
  tools: ["Embedded C", "dsPIC30F3011", "MPLAB X", "XC16", "Altium Designer", "MIC4427", "Isolated gate drivers", "Oscilloscope"],
  description: "dsPIC30F firmware that fires a three-phase thyristor bridge, driver boards for 1,200 V IGBTs, and the production tests for each card.",
};
