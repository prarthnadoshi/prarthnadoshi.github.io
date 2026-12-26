import type { WorkStory, WorkFigures } from "../model";

/** Photos and drawings from the project. */
const bench: WorkFigures = {
  title: "On the bench",
  text: "The gate driver was tested on its own first. A function generator stands in for the controller, and the oscilloscope shows its square wave beside the one that reaches the gate.",
  figures: [
    {
      base: "/images/buck-driver-bench",
      widths: [640, 960, 1280],
      width: 1280,
      height: 960,
      alt: "A lab bench with a green gate driver card wired to a power supply that reads 14.7 volts, a function generator and an oscilloscope. The oscilloscope shows two square waves, one from the generator and a larger one at the gate.",
      caption: "The isolated driver card under test, with its supply, the function generator and the oscilloscope.",
    },
    {
      base: "/images/buck-power-board",
      widths: [640, 960],
      width: 960,
      height: 398,
      alt: "Circuit board layout in red and blue copper on black. Two transistors with their diodes stand on the right beside two large inductors. Two current sensors sit in the middle, and a switching regulator fills the left.",
      caption: "Our power board in Proteus: two phases, a current sensor for each one, and the regulator that feeds the logic.",
    },
  ],
};

export const multiphaseBuckConverter: WorkStory = {
  slug: "multiphase-buck-converter",
  title: "Interleaved Buck Converter: four-phase digital control using a dsPIC33",
  area: "power",
  topics: ["Power electronics", "Digital control", "Leadership"],
  org: "Vishwakarma Government Engineering College",
  role: "vgec",
  card: {
    kind: "Digital power conversion",
    year: 2021,
    text: "A four-phase buck converter built for high-current, low-voltage power delivery, with digital control firmware written for the prototype.",
    mark: { value: "4 phases", label: "Digitally controlled buck converter built by the team" },
  },
  result: "Four-phase power converter with digital control on a dsPIC33, taken from simulation to tested hardware.",
  brief: [
    "A four-phase buck converter designed to distribute high current across synchronized switching stages and reduce output ripple.",
    "Led the design and implementation of a four-phase interleaved buck converter as a final-year engineering project.",
    "Personally developed the digital control firmware and coordinated simulation, PCB design and hardware validation.",
    "The project received second place at the department’s 2021 project fair.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Vishwakarma Government Engineering College" },
      { name: "My role", text: "Team Lead, control firmware, simulation, board design and testing" },
      { name: "Team", text: "Final-year power electronics students, led by me" },
      { name: "Timeline", text: "April 2020 to March 2021" },
      { name: "Status", text: "Built, tested and awarded second place" },
      { name: "Technologies", text: "Embedded C, dsPIC33FJ64GS606, MPLAB X, MATLAB, Simulink, Proteus, PCB design, isolated gate drivers" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "A single-phase buck converter must carry the entire output current through one switching path.",
            "At higher currents, this increases stress on switching devices and the output filter.",
            "The project explored how synchronized, phase-shifted switching could distribute current and reduce the combined output ripple.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "**15 V input** and **10 V output**.",
            "**5 A design load** across four phases.",
            "**100 kHz switching frequency per phase** with 90-degree phase separation.",
            "Approximately **19% of one phase’s ripple** remained at the output at the design point.",
            "Approximately **1.1 µs gate-driver propagation delay** measured during testing.",
            "Awarded **second place in 2021**.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Designed four buck stages operating at the same frequency with 90-degree phase offsets.",
            "Used a dsPIC33FJ64GS606 to generate four synchronized PWM channels from a shared time base.",
            "Implemented closed-loop output-voltage regulation using PID control.",
            "Modeled steady and pulsating loads in Simulink before hardware implementation.",
            "Designed the PCB with two converter phases per board and included current sensing for each phase.",
            "Built interactive demonstrations of ripple cancellation and phase-inductance drift.",
        ]] },
        { kind: "figures", figures: bench },
        { kind: "model", model: "buck" },
        { kind: "model", model: "drift" },
      ],
      architecture: [
        { kind: "diagram", diagram: "multiphase-buck-converter" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Tested open-loop and closed-loop operation in simulation.",
            "Evaluated steady and pulsating load conditions.",
            "Measured driver delay and verified isolation using a function generator and oscilloscope.",
            "Tested the assembled converter and observed voltage regulation and phase-current behavior.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Used four interleaved phases instead of one large switching stage to distribute current and reduce ripple.",
            "Kept timing and voltage regulation on one dsPIC33 controller.",
            "Simulated the power stage before assembling hardware.",
            "Tested gate drivers independently before connecting the complete converter.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Used isolated two-channel gate-driver cards between the controller and power switches.",
            "Verified driver isolation and measured approximately 1.1 µs propagation delay at 50 kHz.",
            "Added a Hall-effect current sensor to each phase to observe current distribution.",
            "Checked phase timing and switching behavior before full converter testing.",
        ]] },
      ],
    },
  },
  tools: ["Embedded C", "dsPIC33FJ64GS606", "MPLAB X", "MATLAB", "Simulink", "Proteus", "PCB Design", "Isolated Gate Drivers"],
  description: "A four-phase interleaved buck converter with dsPIC33 closed-loop control, the same topology that feeds AI processors, led from model to bench.",
};
