import type { WorkStory } from "../model";

const lead = "An embedded control system for a three-phase thyristor converter, responsible for synchronizing firing pulses with the AC supply, controlling the firing angle, managing startup, and shutting down the converter when a fault is detected.";

export const powerElectronics: WorkStory = {
  slug: "power-electronics",
  title: "Thyristor Firing Controller: embedded firmware, isolated gate drivers, and production testing for an industrial power converter",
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
    lead,
    "The project also included the design of isolated driver boards for 1,200 V-class power transistors and the development of production test procedures for the controller and driver cards.",
    "I worked as a Research and Development Engineer at RAM Enterprise, where I developed the embedded firmware, designed and revised the driver PCBs, and prepared the validation procedures used to qualify three hardware cards for production.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "RAM Enterprise." },
      {
        name: "My role",
        text: "R&D Engineer, responsible for firmware development, PCB design, hardware validation, and production test procedures.",
      },
      { name: "Team", text: "R&D team and production testers." },
      { name: "Timeline", text: "June 2021 to June 2022." },
      { name: "Status", text: "Testing procedures released for production." },
      {
        name: "Technologies",
        text: "Embedded C, Microchip dsPIC30F3011, MPLAB X, XC16, Altium Designer, IGBT gate drivers, pulse transformers, and oscilloscope-based testing.",
      },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "A three-phase thyristor converter requires precise timing between the AC supply and the firing signals sent to its semiconductor switches.",
            "An incorrectly timed pulse can create large current surges, especially during startup when the DC link is not yet charged. A missed phase or an undetected electrical fault can also damage the converter.",
            "The controller therefore had to synchronize with the incoming three-phase supply, generate controlled firing pulses, monitor electrical feedback, and respond to faults quickly.",
            "Alongside the controller, the project required isolated gate-driver hardware suitable for driving high-voltage transistor stages.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { value: "Six", label: "Independent protection conditions implemented and tested", evidence: ["E-RAM-021", "E-RAM-027", "E-RAM-028"] },
            { value: "Three", label: "Hardware cards covered by production test procedures" },
            {
              value: "1,200 V-class",
              label: "Transistor driver boards designed and revised",
              evidence: ["E-RAM-004", "E-RAM-006", "E-RAM-011", "E-RAM-061"],
            },
            { value: "5 µs", label: "Dead band validated on both switching edges", evidence: ["E-RAM-008", "E-RAM-012"] },
            { value: "Synchronized", label: "Converter firing across six thyristors" },
          ],
        },
      ],
      work: [
        {
          kind: "parts",
          numbered: true,
          parts: [
            {
              title: "Synchronizing firing pulses with the AC supply",
              text: [
                "The controller uses synchronization transformers to reduce the three-phase inputs to suitable sensing signals.",
                "Each phase is converted into a square-wave reference for the microcontroller. Input-capture interrupts detect the zero crossings, and a 20 µs timer measures the delay required to generate each firing signal.",
                "The six thyristors are triggered in pairs, separated by 60 electrical degrees.",
                "A 0 to 10 V reference controls the firing angle, with the configured delay ranging from approximately 8.5 ms at 0 V to 3.5 ms at 8 V.",
              ],
            },
            {
              title: "Generating controlled pulse trains",
              text: [
                "Each thyristor firing event uses a train of five pulses, each approximately 20 µs long.",
                "The signals pass through optocouplers and isolated pulse transformers before reaching the gate circuits.",
                "This separates the low-voltage controller electronics from the power stage while ensuring repeatable firing behaviour.",
              ],
            },
            {
              title: "Designing isolated driver boards",
              text: [
                "I also designed and revised the gate-driver PCBs in Altium Designer.",
                "The driver boards were intended for 1,200 V-class transistor modules and included isolated signal paths and controlled gate drive.",
                "Their validation covered:",
                [
                  "Switching operation around 16 kHz.",
                  "Five-microsecond dead time.",
                  "Gate drive levels of +15 V and −10 V.",
                  "Clamp testing up to 1,100 V, with a hard ceiling of 1,150 V.",
                  "Isolation between driver channels.",
                ],
              ],
            },
            {
              title: "Writing tests for production",
              text: [
                "The test procedures were designed around a progression from low-risk electrical checks to full operating conditions.",
                "The controller and driver cards were tested independently before being connected to the power stage.",
                "The tests measured pulse width, amplitude, spacing, and train length on all six outputs.",
                "Fault conditions were then deliberately introduced to confirm that the controller stopped firing and activated the correct indication.",
              ],
            },
          ],
        },
      ],
      architecture: [
        { kind: "text", text: ["The signal path begins with the three-phase supply and follows six stages:"] },
        { kind: "diagram", diagram: "power-electronics" },
        {
          kind: "text",
          text: [
            "The controller scans the DC-link voltage and line current approximately every millisecond, while phase synchronization and firing timing are handled through interrupts.",
          ],
        },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "The production test procedures covered all six firing outputs.",
            "Testing included:",
            [
              "Pulse width, amplitude, train length, and timing.",
              "Driver operation before connecting the thyristor bridge.",
              "Gate-drive levels on both sides of the isolation stage.",
              "Controlled line-voltage increases from 50 V to 415 V using a variable transformer.",
              "Deliberately introduced fault conditions.",
              "Verification of pulse shutdown and the corresponding fault indication.",
            ],
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            [
              "Test with the driver core removed",
              "Test the complete card immediately",
              "A stray pulse cannot reach the power gate during initial tests.",
            ],
            [
              "Verify over-voltage protection at a lower controlled level",
              "Rely on reaching the full operating limit",
              "The available bench supply could not safely reproduce the full system voltage.",
            ],
            [
              "Use a device-specific 1,150 V clamp-test ceiling",
              "Apply a generic 1,100 V test limit",
              "The test must reflect the actual component ratings.",
            ],
            ["Raise line voltage gradually", "Start testing at full operating voltage", "Reduces the risk of damaging a faulty card."],
          ],
        },
      ],
      security: [
        {
          kind: "parts",
          parts: [
            {
              title: "Implementing six protection functions",
              text: [
                "The controller monitors the electrical system for six categories of faults:",
                [
                  "Over-voltage.",
                  "Under-voltage.",
                  "DC-side short circuit.",
                  "Over-current.",
                  "Missing or incorrectly sequenced phases.",
                  "External interlock activation.",
                ],
                "An independent hardware comparator provides an additional over-voltage protection path alongside the software-controlled limit.",
                "When a fault occurs, firing pulses are stopped and the corresponding relay and indicator outputs are activated.",
              ],
            },
            {
              title: "Controlling converter startup",
              text: [
                "At startup, the DC-link capacitor is initially uncharged.",
                "Applying an aggressive firing angle immediately can produce a large inrush current.",
                "The firmware therefore ramps the firing angle over a period of up to four seconds, controlling the rate at which the DC link charges.",
                "This reduces the risk of damaging the power stage during initial energization.",
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "The test procedures were released for production use.",
            "A further version could record every measurement automatically, so that a card that fails can be compared with the ones before it.",
          ],
        },
      ],
    },
  },
  tools: ["Embedded C", "dsPIC30F3011", "MPLAB X", "XC16", "Altium Designer", "MIC4427", "Isolated gate drivers", "Oscilloscope"],
  description: "dsPIC30F firmware that fires a three-phase thyristor bridge, driver boards for 1,200 V IGBTs, and the production tests for each card.",
};
