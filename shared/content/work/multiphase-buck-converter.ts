import type { WorkStory, WorkFigures } from "../model";

const lead = "A four-phase interleaved buck converter designed and tested as a final-year engineering project, combining power-stage design, digitally controlled switching, and closed-loop voltage regulation.";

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
    lead,
    "The converter distributes current across four switching phases, each operating with a 90-degree phase offset. This reduces output-current ripple through cancellation between phases and allows the power stage to use a smaller filter than a comparable single-phase implementation.",
    "I led the student team through simulation, control firmware, PCB design, and hardware testing. I personally developed the control firmware for the dsPIC33 digital signal controller and coordinated the implementation and validation of the converter.",
    "The project was built and tested at Vishwakarma Government Engineering College, where it received second place at the departmental project fair in 2021.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Vishwakarma Government Engineering College." },
      { name: "My role", text: "Team Lead, responsible for control firmware, simulation, board design, and testing." },
      { name: "Team", text: "Final-year power electronics students, led by me." },
      { name: "Timeline", text: "April 2020 to March 2021." },
      { name: "Status", text: "Built, tested, and awarded second place." },
      { name: "Technologies", text: "Embedded C, dsPIC33FJ64GS606, MPLAB X, MATLAB, Simulink, Proteus, PCB design, and isolated gate drivers." },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "A buck converter reduces an input DC voltage by controlling how long a switching device remains on during each switching cycle.",
            "At high output currents, a single phase must carry the entire load current. This creates significant electrical and thermal demands on the switching devices, inductor, and output filter.",
            "Interleaved converters distribute the load across multiple phases, with each phase switching at a different point in the cycle.",
            "When the phases are properly synchronized, their individual current ripples partially cancel at the output.",
            "This was the principle behind our four-phase converter.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { value: "15 V", label: "Input voltage", evidence: ["E-EDU-091"] },
            { value: "10 V", label: "Output voltage", evidence: ["E-EDU-091"] },
            { value: "5 A", label: "Design load current", evidence: ["E-EDU-091"] },
            { value: "4", label: "Number of phases" },
            { value: "100 kHz", label: "Switching frequency per phase" },
            { value: "90 degrees", label: "Phase separation" },
            { before: "Approximately", value: "1.1 µs", label: "Driver-card propagation delay", evidence: ["E-EDU-092"] },
            { value: "Second place, 2021", label: "Project award", evidence: ["E-EDU-032", "E-EDU-013"] },
          ],
        },
        {
          kind: "text",
          text: ["The power stage was first modeled in Simulink. The team then designed the hardware and developed the digital control implementation."],
        },
      ],
      work: [
        {
          kind: "parts",
          title: "Technical highlights",
          numbered: true,
          parts: [
            {
              title: "Four phases with interleaved switching",
              text: [
                "The four buck phases operate at the same switching frequency but are separated by 90 degrees.",
                "Each phase supplies part of the total output current. Because the phases switch at different points in the cycle, their individual ripples partially cancel when combined.",
                "At the design point, the resulting output ripple is reduced and appears at four times the individual switching frequency.",
                "This allows a smaller output filter to achieve the required ripple performance.",
              ],
            },
            {
              title: "One digital controller for all four phases",
              text: [
                "The dsPIC33FJ64GS606 generates four PWM channels using a shared time base.",
                "The signals are phase-shifted by fixed 90-degree offsets, ensuring that the interleaving is maintained by the controller rather than relying on separate clocks.",
                "The same controller also handles the voltage feedback and duty-cycle regulation.",
              ],
            },
            {
              title: "Closed-loop output-voltage control",
              text: [
                "The controller samples the output voltage, compares it with the reference value, and adjusts the duty cycle of the four phases.",
                "A PID controller regulates the output, compensating for changes in the load.",
                "The design was evaluated in open-loop simulation first, followed by closed-loop simulation with steady and pulsating loads.",
              ],
            },
            {
              title: "Simulation before hardware implementation",
              text: [
                "The power stage was developed in Simulink before the hardware boards were assembled.",
                "The team simulated both steady-state and changing-load conditions, first in open loop and then with PID-based output regulation.",
                "The PCB layout was developed in Proteus, with two converter phases on each board.",
                "This allowed the power-stage and gate-drive requirements to be evaluated before final hardware testing.",
              ],
            },
          ],
        },
        {
          kind: "text",
          title: "Understanding ripple cancellation",
          text: [
            "The key benefit of an interleaved converter is that the current ripple of one phase can be offset by the ripple of another.",
            "With four ideal phases, certain duty-cycle conditions allow the combined ripple to cancel completely.",
            "At the 15 V to 10 V design point, our simulation showed that approximately 19% of one phase’s ripple remained at the output, with the ripple frequency four times the individual switching frequency.",
            "The design also included an interactive simulation that demonstrates how ripple changes as the number of phases and duty cycle are varied.",
          ],
        },
        { kind: "model", model: "buck" },
        {
          kind: "text",
          text: [
            "A separate drift-detection experiment examines how changes in an individual phase’s inductance can introduce new frequency components into the output-voltage ripple.",
            "This illustrates how output ripple might be used to identify an imbalance between phases.",
          ],
        },
        { kind: "model", model: "drift" },
        {
          kind: "text",
          title: "Hardware and implementation",
          text: [
            "The hardware included:",
            [
              "Microchip dsPIC33FJ64GS606 digital signal controller.",
              "IRF640 MOSFETs.",
              "UF5403 ultrafast diodes.",
              "Shared 6 µF output capacitor.",
              "Four ACS712 Hall-effect current sensors.",
              "Two isolated driver cards with up to 6 A peak gate-drive capability.",
              "LM2576HV regulator for the logic supply.",
            ],
            "The firmware was written in embedded C using MPLAB X. The circuit was modeled in MATLAB and Simulink, and the board layout was developed in Proteus.",
          ],
        },
        { kind: "figures", figures: bench },
      ],
      architecture: [
        { kind: "text", text: ["The complete control and power architecture consists of:"] },
        { kind: "diagram", diagram: "multiphase-buck-converter" },
        { kind: "text", text: ["The firmware maintains the timing relationship between all phases while regulating the shared output voltage."] },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "The project followed a progression from simulation to independent hardware tests and finally the complete converter.",
            "Testing included:",
            [
              "Open-loop and closed-loop simulations.",
              "Steady and pulsating load conditions.",
              "Independent gate-driver measurements using a function generator and oscilloscope.",
              "Verification of phase-shifted PWM operation.",
              "Testing the assembled converter under both load conditions.",
              "Observation of output-voltage regulation and phase-current behaviour.",
            ],
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            ["Four interleaved phases", "One large switching phase", "Distributes load current and reduces aggregate ripple."],
            [
              "PWM and control on one dsPIC33",
              "Separate timing and control hardware",
              "Keeps phase synchronization and regulation on one time base.",
            ],
            ["Simulation before hardware", "Build the circuit first", "Allows steady and transient loads to be evaluated before PCB assembly."],
            [
              "Test the driver separately",
              "Connect directly to the complete converter",
              "Allows isolation and gate-drive behaviour to be verified independently.",
            ],
          ],
        },
      ],
      security: [
        {
          kind: "parts",
          parts: [
            {
              title: "Isolated gate-drive implementation",
              text: [
                "The switching devices are controlled through isolated two-channel driver cards.",
                "The driver hardware was tested independently using a function generator and oscilloscope before being connected to the complete converter.",
                "At 50 kHz, the test measured approximately 1.1 µs between the signal-side input and the corresponding gate output.",
                "The isolation between the two driver channels was also verified.",
              ],
            },
            {
              title: "Current measurement across all phases",
              text: [
                "Each phase includes a Hall-effect current sensor.",
                "These measurements provide visibility into how the load is distributed and how closely the individual phase currents match.",
                "Because the phases share a common duty cycle, balanced current delivery depends on the electrical characteristics of the individual components.",
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "The project was successfully built and tested, and received second place at the department’s 2021 project fair.",
            "The question I would take further is how to read the wear of each phase from the output alone.",
          ],
        },
        {
          kind: "text",
          title: "Where this connects to modern computing",
          text: [
            "Multiphase buck converters are an important part of modern high-performance computing power delivery.",
            "Processors require low-voltage power at very high currents. Distributing that load across several switching phases helps manage current, reduce ripple, and improve transient response.",
            "Modern AI data-center power systems use multiple conversion stages to move from high-voltage distribution to the low-voltage rails required by processors.",
            "The interleaved converter project gave me an early opportunity to work directly with the switching, control, and ripple-management principles that remain relevant to these systems.",
          ],
        },
        {
          kind: "sources",
          links: [
            { label: "TI on power for AI data centers", href: "https://www.ti.com/en-us/about-ti/newsroom/news-releases/2026/2026-03-16-ti-unveils-complete-800-vdc-power-architecture-for-future-generation-ai-data-centers-with-nvidia" },
            { label: "Survey of power delivery for processors", href: "https://arxiv.org/html/2611.21982" },
          ],
        },
      ],
    },
  },
  tools: ["Embedded C", "dsPIC33FJ64GS606", "MPLAB X", "MATLAB", "Simulink", "Proteus", "PCB Design", "Isolated Gate Drivers"],
  description: "A four-phase interleaved buck converter with dsPIC33 closed-loop control, the same topology that feeds AI processors, led from model to bench.",
};
