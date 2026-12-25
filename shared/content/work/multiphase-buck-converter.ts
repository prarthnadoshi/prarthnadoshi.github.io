import type { WorkStory } from "../model";

export const multiphaseBuckConverter: WorkStory = {
  slug: "multiphase-buck-converter",
  title: "Interleaved buck converter: four-phase dsPIC33 closed-loop control",
  area: "power",
  topics: ["Power electronics", "Digital control", "Leadership"],
  org: "Vishwakarma Government Engineering College",
  role: "vgec",
  card: {
    kind: "Digital power conversion",
    year: 2023,
    text: "A four-phase buck converter built for high-current, low-voltage power delivery, with digital control firmware written for the prototype.",
    mark: { value: "4 phases", label: "Digitally controlled buck converter built by the team" },
  },
  result: "A four-phase buck converter with digital closed-loop control, built and bench tested by the student team I led. It is the same kind of circuit that now feeds the processors behind AI.",
  brief: [
    "The core of an AI processor runs below one volt, at currents heading toward 2,000 amperes. No single converter stage can supply that. The work is shared among phases that switch in turn, and that circuit is the multiphase buck.",
    "We built a four-phase one as our final-year project. I wrote the control firmware myself and led the team through simulation, board design and bench testing.",
  ],
  facts: { role: "Team lead: control firmware, simulation, board design, testing", team: "Final-year power electronics students, and me as lead", period: "Apr 2020 to Mar 2021", status: "Built, tested and awarded second place" },
  tech: [
    { name: "Ripple that cancels itself", text: "The four phases switch a quarter of a cycle apart, so their ripples largely cancel. At our design point, a quarter of one phase’s ripple remains, and it comes at four times the switching frequency, where a much smaller filter can remove it." },
    { name: "One clock for four phases", text: "All four PWM channels run from a single time base on a dsPIC33 with fixed offsets of 90°, so the phases stay interleaved by construction." },
    { name: "Regulation in firmware", text: "The controller samples the output voltage, compares it with the set point and moves the duty cycle of all four phases as the load changes." },
    { name: "Current measured in every phase", text: "All four phases run at one duty cycle, so the load divides as evenly as the parts match. A Hall-effect sensor in each phase shows how evenly that is." },
    { name: "Drive isolated from control", text: "Isolated two-channel drivers switch the four MOSFETs. On the bench, a 50 kHz square wave from the signal side reached the gate output 1.1 µs later, and the two channels proved to be isolated from each other." },
    { name: "From model to board", text: "The power stage settled in Simulink first, at 100 kHz per phase. Then came boards of our own, laid out in Proteus with two phases on each." },
  ],
  model: "buck",
  testModel: "drift",
  diagram: "multiphase-buck-converter",
  figures: {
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
  },
  results: [
    { value: "15 V to 10 V", label: "at 5 A, the design point", context: "Four phases at 100 kHz each, simulated in open loop first and then with a PID on the output voltage.", evidence: ["E-EDU-091"] },
    { value: "1.1 µs", label: "from signal to gate", context: "Measured on the isolated driver card, at 50 kHz.", evidence: ["E-EDU-092"] },
    { value: "2nd", label: "place at the project fair", context: "In the department, in 2021.", evidence: ["E-EDU-032", "E-EDU-013"] },
  ],
  decisions: [
    { chose: "Four interleaved phases", over: "one large phase", because: "Each phase carries part of the current, the ripples cancel and a smaller filter does the same job." },
    { chose: "PWM and control on one chip", over: "separate parts", because: "Phase timing and regulation then share one clock and cannot drift apart." },
    { chose: "Simulation before hardware", over: "building first", because: "Steady and pulsing loads could be tried on the model before a board was ordered." },
  ],
  tested: [
    "Steady and pulsing loads on the model, first in open loop and then with a PID on the output voltage.",
    "The driver card alone, with a function generator and an oscilloscope, one channel at a time.",
    "The same two kinds of load on the finished converter, whose output stayed close to its set point.",
  ],
  notes: [
    { heading: "Hardware", points: [
      "A Microchip dsPIC33FJ64GS606, a digital signal controller made for power conversion.",
      "IRF640 MOSFETs rated for 200 V, UF5403 ultrafast diodes and a shared 6 µF output capacitor.",
      "One ACS712 Hall-effect sensor in each phase, two isolated driver cards rated for 6 A of peak gate current, and an LM2576HV regulator for the logic supply.",
      "Firmware in embedded C with MPLAB X, models in Simulink, board layout in Proteus.",
    ] },
    { heading: "Where this circuit is today", points: [
      "TI’s 2026 design for AI data centers brings 800 V down to 6 V, then uses a multiphase buck to go below 1 V.",
      "A graphics processor’s core runs at about 0.6 to 0.8 V.",
      "Because ripples cancel, each phase can use a smaller inductor, and a smaller inductor lets the current follow the chip’s demand faster.",
    ] },
  ],
  questions: [
    "Could a small learned model add phases before the load arrives, and not after?",
    "How small a drift in one phase can the output voltage reveal on a real board, with uneven timing and heat?",
    "From 15 V to 10 V, three phases would cancel the ripple completely. What does the fourth earn in heat, current and range?",
    "How should phases share current when no two sets of parts are identical?",
  ],
  tools: ["Embedded C", "dsPIC33", "MPLAB X", "MATLAB", "Simulink", "Proteus", "PCB design"],
  links: [
    { label: "TI on power for AI data centers", href: "https://www.ti.com/en-us/about-ti/newsroom/news-releases/2026/2026-03-16-ti-unveils-complete-800-vdc-power-architecture-for-future-generation-ai-data-centers-with-nvidia" },
    { label: "Survey of power delivery for processors", href: "https://arxiv.org/html/2611.21982" },
  ],
  description: "A four-phase interleaved buck converter with dsPIC33 closed-loop control, the same topology that feeds AI processors, led from model to bench.",
};
