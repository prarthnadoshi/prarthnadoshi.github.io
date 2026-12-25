import type { WorkStory } from "../model";

export const powerElectronics: WorkStory = {
  slug: "power-electronics",
  title: "Thyristor firing controller: dsPIC30F firmware, IGBT drivers and tests",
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
  result: "Firmware that fires a three-phase thyristor bridge in step with the grid and stops it on six kinds of fault. I also designed driver boards for 1,200 V transistors and wrote the tests each card has to pass.",
  brief: [
    "A thyristor converter is unforgiving. Fire too early into an empty DC link and the surge can destroy the bridge. Miss a fault and hardware is gone within a cycle.",
    "I joined an industrial power electronics maker straight after my degree. I programmed and validated the firing controller, designed driver boards for its transistor stages and wrote the production tests for three cards.",
  ],
  facts: { role: "Research and development engineer: firmware, PCB design, test procedures", team: "R&D team, production testers and me", period: "Jun 2021 to Jun 2022", status: "Tests released for production" },
  tech: [
    { name: "Timed from the grid itself", text: "Interrupts catch every zero crossing of the supply, and a 20 µs timer counts the firing delay from there. Six thyristors fire in pairs, 60° apart." },
    { name: "Pulse trains that latch", text: "Each firing is a train of five 20 µs pulses, sent through optocouplers and pulse transformers that keep the controller isolated from the bridge." },
    { name: "Six ways to stop", text: "Voltage too high or too low, a shorted DC side, over-current, a missing or misordered phase and external interlocks. A hardware comparator backs up the software limit on over-voltage." },
    { name: "A gentle start", text: "The firing angle ramps for up to 4 seconds, so the empty DC-link capacitor does not pull a surge out of the line." },
    { name: "Gate drive for 1,200 V transistors", text: "I designed and revised the driver boards in Altium Designer. Their checks cover 16 kHz switching, a 5 µs dead band and gates that swing from +15 V to −10 V." },
    { name: "Tests that climb from safe to live", text: "Each procedure begins at low voltage and ends at full line voltage, so a faulty card gives itself away while it can still do no harm." },
  ],
  diagram: "power-electronics",
  results: [
    { value: "6", label: "protection functions", context: "Each one with its own test and pass condition in the production procedure.", evidence: ["E-RAM-021", "E-RAM-027", "E-RAM-028"] },
    { value: "1,200 V", label: "transistor class on the driver cards", context: "Clamp tested to 1,100 V, under a hard ceiling of 1,150 V.", evidence: ["E-RAM-004", "E-RAM-006", "E-RAM-011", "E-RAM-061"] },
    { value: "5 µs", label: "dead band on both edges", context: "Checked on each gate output, so the two transistors in a leg never conduct together.", evidence: ["E-RAM-008", "E-RAM-012"] },
  ],
  decisions: [
    { chose: "Testing with the driver core removed first", over: "testing the finished card", because: "With the core out, a stray pulse has no path to a gate." },
    { chose: "Proving the over-voltage trip at 500 V", over: "trusting its 800 V setting", because: "A 415 V bench line builds a bus of only about 560 V, so the real limit can never be reached on the bench." },
    { chose: "A clamp ceiling of 1,150 V", over: "the 1,100 V limit written for another card", because: "A test limit has to follow the device on the board, and this one is rated for 1,200 V." },
  ],
  tested: [
    "Pulse width, level, train length and spacing measured on all six outputs.",
    "Gate pulses checked at 15 to 21 V before any thyristor was connected, and at 2 to 4 V after.",
    "Line voltage raised in steps from 50 V to 415 V with a variable transformer.",
    "Faults provoked on purpose, one at a time: the pulses must stop and the right light must come on.",
  ],
  notes: [
    { heading: "Controller", points: [
      "A Microchip dsPIC30F3011 at about 29.5 MIPS, programmed in embedded C with MPLAB X and XC16.",
      "All timing runs on interrupts: a 20 µs firing timer, a 200 µs system tick and an ADC scan every millisecond.",
      "A reference of 0 to 10 V sets the firing delay, from 8.5 ms at 0 V down to 3.5 ms at 8 V.",
      "Phase order is checked on every cycle, and a phase missing for 200 ms trips the converter.",
    ] },
    { heading: "Isolation and sensing", points: [
      "MIC4427 drivers feed a separate board that carries six optocouplers and six pulse transformers.",
      "An LV20-P transducer reads the DC link and a current transformer reads the line.",
      "Six external interlocks stop the pulses at once.",
    ] },
    { heading: "Driver card", points: [
      "An SG3525 controller with LM311 comparators for over-current and DC-short trips, around a plug-in driver core.",
      "In automatic mode a control voltage sets the pulse width, from 1 µs at 3.1 V to 25 µs at 10 V.",
      "TVS diodes from collector to gate clamp the spikes at turn-off.",
    ] },
  ],
  questions: [
    "Could a controller learn what a healthy firing pattern looks like, and notice a tired thyristor before it trips?",
    "How much self-diagnosis fits into the memory left over on a controller like this one?",
    "Can a converter in service run the same checks a bench engineer would?",
  ],
  tools: ["Embedded C", "dsPIC30F", "MPLAB X", "Altium Designer", "IGBT gate drivers", "Oscilloscope"],
  description: "dsPIC30F firmware that fires a three-phase thyristor bridge, driver boards for 1,200 V IGBTs, and the production tests for each card.",
};
