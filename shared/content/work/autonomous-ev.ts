import type { WorkStory } from "../model";

export const autonomousEv: WorkStory = {
  slug: "autonomous-ev",
  title: "EcoCAR driver assistance: Level 2 systems for an electric Cadillac LYRIQ",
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
  result: "I led the 17 students who designed driver assistance for an electric Cadillac LYRIQ, from adaptive cruise to navigating intersections. My fusion prototype tracks traffic from camera, radar and lidar in one picture.",
  brief: [
    "The EcoCAR EV Challenge gives university teams a production electric car and four years to make it drive more of itself while using less energy. The first year is for design and simulation, and it decides what the next three can build.",
    "I took over the connected and automated vehicle track as its graduate research assistant. I owned its five deliverables, split the work among three groups and gave the team one shared picture of the system.",
  ],
  facts: { role: "Connected and automated vehicle lead, graduate research assistant", team: "17 students in three workgroups", period: "Aug 2022 to Jul 2023", status: "Year 1 of 4: design and simulation" },
  tech: [
    { name: "Three sensors, one object", text: "A multi-object tracker fuses camera, radar and lidar detections with a Kalman filter. A track is confirmed after 4 detections in 5 updates and dropped after 2 misses." },
    { name: "Four features, each with limits", text: "Cooperative adaptive cruise up to 65 mph, lane centering up to 35, intersection navigation, and driver monitoring whenever any of them is on. Each one has its sensors, speeds and conditions written down." },
    { name: "A car that hears the traffic light", text: "Cellular V2X radios bring in each intersection’s layout and signal timing, so the car can set its speed to arrive on green." },
    { name: "Computing as part of the range", text: "One central computer was weighed against separate processors on real-time performance and on energy, since the electricity for both comes out of the battery." },
    { name: "Faults planned for", text: "The software design checks for a failing sensor or failing perception, and keeps watch on the driver with an infrared camera and the steering wheel’s own sensors." },
  ],
  diagram: "autonomous-ev",
  results: [
    { value: "17", label: "students led", context: "In three groups: sensors, algorithms, and V2X with simulation.", evidence: ["E-EV-012", "E-OWN-001"] },
    { value: "4", label: "driver-assistance features specified", context: "Each with its sensors, speed range and operating conditions.", evidence: ["E-EV-041", "E-EV-042", "E-EV-046"] },
    { value: "5", label: "competition deliverables owned", context: "From the toolchain check to a 20-page compute design report.", evidence: ["E-EV-020"] },
    { value: "3", label: "sensor types fused in one tracker", context: "Camera, radar and lidar, prototyped on highway data.", evidence: ["E-EV-037"] },
  ],
  decisions: [
    { chose: "Two toolchains side by side", over: "choosing one up front", because: "MathWorks and dSPACE had to be compared on a simulated vehicle before the team could commit to either." },
    { chose: "The factory camera and radars at the center of fusion", over: "a new set of sensors", because: "Detecting the vehicle ahead is safety critical and the rules require those inputs. Added sensors then supply the raw data the factory ones do not." },
    { chose: "An open comparison of compute layouts", over: "settling on one early", because: "The judges reviewed it before any hardware was bought, while changing the answer still cost nothing." },
  ],
  tested: [
    "Fusion prototyped on recorded highway data, with detections drawn over the video and on a view from above.",
    "Both toolchains tried in practice before the comparison the competition asked for.",
    "Designs defended in front of a panel of judges.",
  ],
  notes: [
    { heading: "Vehicle and sensors", points: [
      "The factory set is one front camera, one long-range radar, four medium-range and two short-range radars, all of which report lists of objects.",
      "Lidar or a thermal camera could be added for raw data, with a detector of the team’s own design running on it.",
      "Computing ran on dSPACE AUTERA, supplied by a sponsor.",
    ] },
    { heading: "Operating limits", points: [
      "Adaptive cruise: 0 to 65 mph, by day in clear weather, with up to five vehicles in the scene.",
      "Lane centering: 0 to 35 mph, on solid or dashed lines in white or yellow, with lane changes on demand.",
      "Intersections: stop on red, yield on left turns, and turn only where the signal’s messages allow it.",
    ] },
    { heading: "Prototype", points: [
      "The view from above covers 125 m ahead and 40 m to each side, with the coverage of every sensor drawn in.",
      "A recording chain I built in RTMaps captures 1080p video at 30 frames per second.",
    ] },
    { heading: "Team", points: [
      "One group worked on sensors, one on algorithms and one on V2X and simulation. One member was also the system safety lead.",
      "I helped teach autonomous-vehicle technology in the course that brought new members onto the team.",
    ] },
  ],
  questions: [
    "How should fusion change its mind when rain or glare takes away one of its sensors?",
    "How much sensing and computing is enough when both of them drain the battery?",
    "When cars share what they see, how does one of them decide whom to believe?",
  ],
  tools: ["MATLAB", "Simulink", "Sensor Fusion and Tracking Toolbox", "dSPACE RTMaps", "dSPACE AUTERA", "C-V2X", "Python"],
  description: "Leading 17 students through Level 2 driver assistance for an electric Cadillac LYRIQ: sensor fusion, V2X and compute design.",
};
