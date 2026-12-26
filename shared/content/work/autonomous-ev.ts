import type { WorkStory } from "../model";

const lead = "A connected and automated vehicle engineering project focused on designing Level 2 driver-assistance capabilities for an electric Cadillac LYRIQ as part of the EcoCAR EV Challenge.";

export const autonomousEv: WorkStory = {
  slug: "autonomous-ev",
  title: "EcoCAR Driver Assistance: designing Level 2 driver-assistance systems for an electric Cadillac LYRIQ",
  area: "data",
  topics: ["Autonomous vehicles", "Sensor fusion", "Leadership"],
  org: "Hokie Electric Vehicle Team, Virginia Tech",
  role: "ecocar",
  card: {
    kind: "Autonomous vehicle systems",
    year: 2023,
    text: "A student engineering project that brought camera, radar, and lidar perception together for a Level 2 driver-assistance system on a Cadillac LYRIQ.",
    mark: { value: "17 students", label: "Team led on the driver-assistance work" },
  },
  result: "Level 2 autonomous driving and driver-assistance system design for an electric Cadillac LYRIQ.",
  brief: [
    lead,
    "The work explored adaptive cruise control, lane centering, intersection navigation, and driver monitoring, combining information from camera, radar, lidar, and vehicle-to-everything communication systems.",
    "I served as the Connected and Automated Vehicle lead and Graduate Research Assistant at Virginia Tech, leading 17 students across three workgroups. I owned five competition deliverables, coordinated the technical work, and developed a sensor-fusion and tracking prototype using recorded highway data.",
    "The first year focused on system design, architecture, and simulation, establishing the foundation for vehicle implementation in the following years.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Hokie Electric Vehicle Team, Virginia Tech." },
      { name: "My role", text: "Connected and Automated Vehicle Lead and Graduate Research Assistant." },
      { name: "Team", text: "17 students across sensor, algorithms, and V2X/simulation workgroups." },
      { name: "Timeline", text: "August 2022 to July 2023." },
      { name: "Status", text: "Year 1 of a four-year competition; design and simulation phase." },
      { name: "Technologies", text: "MATLAB, Simulink, Sensor Fusion and Tracking Toolbox, dSPACE RTMaps, dSPACE AUTERA, C-V2X, and Python." },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "The EcoCAR EV Challenge involves university teams developing advanced vehicle technologies on a production electric vehicle over a four-year program.",
            "Year 1 focused on establishing the system architecture, selecting the engineering toolchain, defining vehicle capabilities, and validating designs through simulation.",
            "The Connected and Automated Vehicle track had to bring together multiple workstreams: perception, sensor fusion, driver monitoring, V2X communication, and vehicle-control requirements.",
            "I was responsible for coordinating these activities and delivering the technical documentation and demonstrations required by the competition.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { value: "17", label: "Students led", evidence: ["E-EV-012", "E-OWN-001"] },
            { value: "3", label: "Workgroups coordinated" },
            { value: "4", label: "Driver-assistance features specified", evidence: ["E-EV-041", "E-EV-042", "E-EV-046"] },
            { value: "5", label: "Competition deliverables owned", evidence: ["E-EV-020"] },
            { value: "3", label: "Sensor types included in fusion prototype", evidence: ["E-EV-037"] },
          ],
        },
        {
          kind: "text",
          text: [
            "The three workgroups covered sensors, algorithms, and V2X with simulation. The five deliverables ranged from toolchain evaluation to a 20-page computing architecture report.",
          ],
        },
      ],
      work: [
        {
          kind: "parts",
          numbered: true,
          parts: [
            {
              title: "Fusing camera, radar, and lidar detections",
              text: [
                "I developed a prototype that combined detections from camera, radar, and lidar into a shared object-tracking representation.",
                "A multi-object tracker used Kalman filtering to associate detections over time.",
                "Tracks were confirmed after four detections within five updates and removed after two consecutive misses.",
                "The results were visualized both over recorded highway footage and in a bird’s-eye view, allowing the team to assess object positions and sensor coverage.",
              ],
            },
            {
              title: "Defining driver-assistance features and operating limits",
              text: [
                "Four major capabilities were specified:",
                [
                  "Cooperative adaptive cruise control, operating up to 65 mph.",
                  "Lane centering, operating up to 35 mph.",
                  "Intersection navigation using infrastructure messages.",
                  "Driver monitoring whenever one of the assistance features was active.",
                ],
              ],
            },
            {
              title: "Integrating vehicle-to-everything communication",
              text: [
                "The team explored Cellular V2X communication using Cohda Wireless radios.",
                "Intersection navigation relied on MAP messages containing intersection layouts and SPaT messages describing signal timing.",
                "These messages could allow the vehicle to adjust its speed based on the signal state and intersection geometry.",
              ],
            },
            {
              title: "Evaluating sensor and computing architectures",
              text: [
                "We compared different computing arrangements, including a central computer and additional processors for newly introduced sensors.",
                "This decision had implications for system latency, integration complexity, and energy consumption. Since the system was being designed for an electric vehicle, computing power was also part of the vehicle’s energy budget.",
                "The comparison was presented for competition review before the team committed to additional hardware.",
              ],
            },
          ],
        },
      ],
      architecture: [
        { kind: "text", text: ["The proposed system included:"] },
        { kind: "diagram", diagram: "autonomous-ev" },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "The fusion prototype was evaluated using recorded highway data, with detected objects displayed on the video and in a top-down representation.",
            "The team also tested both proposed toolchains in practice and presented the system architecture and computing comparison to a panel of competition judges.",
            "The work included design documentation, simulation, sensor coverage assessment, and coordination across the three workgroups.",
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            [
              "Compare MathWorks and dSPACE toolchains",
              "Choose one immediately",
              "Allowed the team to evaluate both before committing to a platform.",
            ],
            [
              "Use factory camera and radar as core fusion inputs",
              "Start with a completely new sensor suite",
              "These were essential to the baseline system and its safety requirements.",
            ],
            [
              "Review computing architectures before hardware purchase",
              "Commit to one architecture early",
              "Allowed power and performance trade-offs to be evaluated first.",
            ],
          ],
        },
      ],
      security: [
        {
          kind: "parts",
          parts: [
            {
              title: "Planning for faults and driver monitoring",
              text: [
                "The architecture included fault considerations for sensor and perception-system failures.",
                "Driver monitoring was also part of the system design, using an infrared camera and steering-wheel sensors.",
                "The objective was to define how the vehicle could detect when a component or driver-monitoring subsystem was unavailable and how the overall assistance system should respond.",
              ],
            },
            {
              title: "Operating boundaries",
              text: [
                "Each feature had documented sensor requirements, operational conditions, and limitations.",
                "The operating boundaries were important because a system should not be treated as generally capable simply because the underlying algorithm works in a controlled demonstration.",
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "The first-year implementation took the perception and tracking design as far as simulation. Additional sensors and a custom raw-data detector were planned for the subsequent vehicle-development phase.",
            "The plan for the following years was to bring the sensors into the vehicle, then to work on basic longitudinal control, control testing, and scenarios with several vehicles.",
          ],
        },
      ],
    },
  },
  tools: ["MATLAB", "Simulink", "Sensor Fusion and Tracking Toolbox", "dSPACE RTMaps", "dSPACE AUTERA", "C-V2X", "Python"],
  description: "Leading 17 students through Level 2 driver assistance for an electric Cadillac LYRIQ: sensor fusion, V2X and compute design.",
};
