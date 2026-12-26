/**
 * What each animated drawing is called, what kind of data it shows or what to notice in it, and what happens in it for
 * those who do not see it.
 */
export const visuals: Record<string, { title: string; note: string; alt: string }> = {
  actionbridge: {
    title: "A website becomes agent actions",
    note: "The bike shop is made up. The steps are the ones ActionBridge takes in a real application.",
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
  om365: {
    title: "One working day, one platform",
    note: "The day and the people are made up. The parts it moves are those of the product.",
    alt: "An employee clocks in on the phone by face, place and time, finishes a task, asks for a day off and gets the payslip on payday. In the office, each step moves its part of the platform: attendance, the project board, messages, timesheets, leave and payroll. Five organizations work on it.",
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
    alt: "Four triangle waves, each a quarter of a period after the last, and their sum. With one phase the sum ripples fully, with two a little over half as much and with four about a fifth.",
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
  "step-roles": {
    title: "Two roles, one plan",
    note: "The discount that one role asks for and the other approves becomes one workflow in the plan.",
    alt: "The menus of two roles in a made-up bike shop. The front desk sees bookings, bikes and a way to ask for a discount. The manager sees bookings, reports and a way to approve one. Lines lead from both menus into one plan with four entries, and the discount is marked as shared by both.",
  },
  "step-capture": {
    title: "Five requests, three kept",
    note: "A font or an analytics call says nothing about how the application works, so it is left out.",
    alt: "The browser sends five requests past a proxy. The proxy writes down three of them, the list of bookings and two changes to a booking. The font and the call to an analytics service are crossed out.",
  },
  "step-pattern": {
    title: "Two requests, one operation",
    note: "What stays the same is the address, and what varies becomes a parameter.",
    alt: "Two requests that move a booking stand under each other. Their address stays the same and the ID at its end varies. They become one operation, Move a booking, which takes a booking ID and a day and names the two requests that prove it.",
  },
  "step-fields": {
    title: "A tag and an ID, traced",
    note: "The tag from the screen turns up in the request, and the ID in the request leads back to a name.",
    alt: "A tag and the label Workshop note are typed into a field of the shop, and the same words turn up in the request as the field memo. Below, the customer ID 318 in a request is traced back to the answer that showed it beside the name Maya Lind.",
  },
  "step-exam": {
    title: "One invented value fails",
    note: "The third request would have contained a price that nobody gave, so its action is switched off.",
    alt: "Three requests are put to the generated actions. All three are understood and lead to the right action, but the third one contains one invented value. Its action failed in three versions and is taken out of use, with the reason beside it.",
  },
  "step-act": {
    title: "One approval, one request",
    note: "The request on the card is the only one that is sent, and it goes through the user’s own browser.",
    alt: "A person asks to move Maya’s booking to Saturday. A card shows the change and the fingerprint of the request. The person confirms it, the request with the same fingerprint is sent, and the booking in the user’s browser moves to Saturday.",
  },
};
