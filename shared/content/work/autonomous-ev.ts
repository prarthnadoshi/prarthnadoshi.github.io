import type { WorkStory } from "../model";

export const autonomousEv: WorkStory = {
  slug: "autonomous-ev",
  title: "EcoCAR Driver Assistance: Level 2 systems for an electric Cadillac LYRIQ",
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
    "A connected and automated vehicle project designing driver-assistance capabilities through sensor fusion, vehicle communication and simulation.",
    "Led the Connected and Automated Vehicle workstream for Virginia Tech’s EcoCAR EV Challenge.",
    "Coordinated 17 students across sensor, algorithms and V2X/simulation workgroups.",
    "Owned five competition deliverables and developed a camera, radar and lidar fusion prototype using recorded highway data.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Hokie Electric Vehicle Team, Virginia Tech" },
      { name: "My role", text: "Connected and Automated Vehicle Lead and Graduate Research Assistant" },
      { name: "Team", text: "17 students across sensor, algorithms, and V2X/simulation workgroups" },
      { name: "Timeline", text: "August 2022 to July 2023" },
      { name: "Status", text: "Year-one design and simulation phase" },
      { name: "Technologies", text: "MATLAB, Simulink, Sensor Fusion and Tracking Toolbox, dSPACE RTMaps, dSPACE AUTERA, C-V2X, Python" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "The team needed to define a practical Level 2 driver-assistance architecture for a production electric vehicle.",
            "Perception, sensor fusion, driver monitoring, V2X communication and vehicle-control requirements had to work within one system design.",
            "The first competition year focused on requirements, toolchain selection, architecture and simulation before vehicle integration.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "Led **17 students** across **3 workgroups**.",
            "Specified **4 driver-assistance features**.",
            "Owned **5 competition deliverables**, from toolchain evaluation to computing architecture documentation.",
            "Built a sensor-fusion prototype using **3 sensor types**: camera, radar and lidar.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Combined camera, radar and lidar detections into a shared object representation.",
            "Used Kalman filtering to track objects, confirming tracks after four detections within five updates.",
            "Defined cooperative adaptive cruise control up to 65 mph and lane centering up to 35 mph.",
            "Specified intersection navigation using MAP and SPaT infrastructure messages.",
            "Evaluated computing architectures and compared MathWorks and dSPACE toolchains.",
            "Coordinated sensor coverage, simulation and technical deliverables across the three workgroups.",
        ]] },
      ],
      architecture: [
        { kind: "diagram", diagram: "autonomous-ev" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Evaluated sensor fusion using recorded highway data.",
            "Reviewed tracking results overlaid on video and in bird’s-eye views.",
            "Tested proposed toolchains and presented computing architecture trade-offs to competition judges.",
            "Completed first-year documentation and simulation deliverables.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Evaluated both MathWorks and dSPACE before committing to a toolchain.",
            "Used factory camera and radar as core perception inputs instead of immediately replacing the vehicle’s sensor suite.",
            "Compared computing architectures before purchasing additional hardware.",
            "Considered processing power as part of the electric vehicle’s energy budget.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Defined operating limits and sensor requirements for each assistance feature.",
            "Included fault considerations for sensor and perception-system failures.",
            "Specified driver monitoring as a condition for active assistance features.",
            "Considered how the system should respond when a sensor or monitoring component becomes unavailable.",
        ]] },
      ],
    },
  },
  tools: ["MATLAB", "Simulink", "Sensor Fusion and Tracking Toolbox", "dSPACE RTMaps", "dSPACE AUTERA", "C-V2X", "Python"],
  description: "Leading 17 students through Level 2 driver assistance for an electric Cadillac LYRIQ: sensor fusion, V2X and compute design.",
};
