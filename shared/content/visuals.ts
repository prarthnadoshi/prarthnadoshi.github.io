/**
 * What the animated drawing of each project is called, what kind of data it shows, and what happens in it for those who
 * do not see it.
 */
export const visuals: Record<string, { title: string; note: string; alt: string }> = {
  rea: {
    title: "A website becomes agent actions",
    note: "The bike shop is made up. The steps are the ones REA takes in a real application.",
    alt: "A made-up bike shop. The mouse presses three buttons, and every press reveals the request behind it. Two alike requests become one proven action, Move a booking. An agent then asks to move a booking, a person approves it, and the shop shows the new day.",
  },
  "mindsyncx-platform": {
    title: "An answer that shows its sources",
    note: "The company and its documents are made up. SyncX builds every answer in these steps.",
    alt: "A customer asks if they can still cancel. Five passages are scored by shared words and by meaning, and the best two rise to the top. The answer is written from them, with a numbered source after each sentence.",
  },
  "voice-agent": {
    title: "A phone agent that can be interrupted",
    note: "A made-up call, read from left to right.",
    alt: "The voices of a caller and an agent on one line of time. The caller starts to speak while the agent is talking, and the agent stops in the middle of its sentence, listens and answers the new request.",
  },
  workmate: {
    title: "Private files, answered offline",
    note: "The files are made up. These are the two ways in which Workmate finds an answer.",
    alt: "Four files of one case. A question about a lease is answered by a search for meaning, and a question about spending by a query on the spreadsheet. Both answers name the file they came from, with no internet connection.",
  },
  "document-ai": {
    title: "A business card becomes a contact",
    note: "The card is made up. A field that cannot be read stays empty.",
    alt: "A made-up business card is scanned and its fields move into a contact record. The phone number is blurred, so the system leaves that field empty and does not guess.",
  },
  "hand-hygiene-vision": {
    title: "Naming each step of a hand wash",
    note: "An illustration of the method, read from left to right.",
    alt: "Four curves show how sure the model is of each washing step in every frame. One threshold turns them into a line of steps, which matches the line a person labeled.",
  },
  "camera-attendance": {
    title: "A face becomes a time of arrival",
    note: "The people, the numbers and the times are made up. A face without a match stays without a name.",
    alt: "A camera sees two people at a gate. One face is turned into a row of numbers that matches one of three enrolled people, and that person’s day fills in: in, a break, back and out. The other face matches nobody, so nothing is recorded.",
  },
  "vision-platforms": {
    title: "One plate, followed across cameras",
    note: "An illustration. The plate, the route and the times are made up.",
    alt: "Five readings of one number plate, of which three agree and win. On a small map the vehicle’s route is then drawn through three cameras. A sighting at a fourth is refused, because it is too far away for the time between them.",
  },
  "om365-hrms": {
    title: "Three checks and a new platform",
    note: "An illustration of one punch and of the move to the new platform.",
    alt: "A phone takes a selfie to punch in. The face, the place and the time are checked one after the other. Below, five organizations move from the old platform to the new one together.",
  },
  "hospitality-crm": {
    title: "One trip, from inquiry to bill",
    note: "The trip is made up. Its states and its log work as they do in the product.",
    alt: "A trip moves through five states: inquiry, quoted, approved, booked and billed. Each step is stored as an event, and an event that arrives twice is dropped.",
  },
  "telematics-at-scale": {
    title: "Scattered points become whole trips",
    note: "An illustration with three trips. The real data held 121 million.",
    alt: "Pieces of three trips are mixed across three files and sorted until each file holds one trip. On the map, the trips’ GPS points move from beside the roads onto them.",
  },
  "map-conflation": {
    title: "Two maps of the same road, joined",
    note: "The roads are made up. The two distances were measured on the real ones.",
    alt: "A road from the state’s map and the same road in OpenStreetMap run side by side. Points along the first are linked to the second. A ruler shows the median distance between them, 2.5 meters.",
  },
  "autonomous-ev": {
    title: "Three sensors, one picture of the road",
    note: "An illustration, seen from above and not to scale.",
    alt: "A car seen from above with the fields of its camera, radar and lidar. A car and a truck ahead are each detected four times out of five and become tracked objects. The traffic light turns green as the car arrives.",
  },
  "multiphase-buck-converter": {
    title: "Four phases cancel each other’s ripple",
    note: "Computed for the converter I built, at 15 V in and 10 V out.",
    alt: "Four triangle waves, each a quarter of a period after the last, and their sum. With one phase the sum ripples fully, with two half as much and with four a quarter.",
  },
  "power-electronics": {
    title: "Firing thyristors in step with the grid",
    note: "Computed from the firing angle and shown in slow motion.",
    alt: "The three voltages of the grid, the firing pulses and the output of the bridge. The pulses start late and move earlier, so the output’s average climbs gently. At a fault the pulses stop and the output falls to zero.",
  },
  "pulsed-power-supply": {
    title: "The surge that simulation caught",
    note: "Drawn from the voltages that the simulation gave.",
    alt: "The voltage at power-on overshoots to 1,470 volts, above the 1,200 volts the transistors are rated for, before it settles near 830. A second curve shows the goal, a controlled start with no overshoot. Below are the pulses at the load.",
  },
  "vibration-feature-library": {
    title: "Hearing a failing bearing",
    note: "A simulated signal from a bearing with a flaw in its outer ring.",
    alt: "The balls of a bearing roll over a flaw in its outer ring, and every pass makes a spike in the vibration signal. The spectrum of the strikes shows one strong line, which names the outer ring.",
  },
};
