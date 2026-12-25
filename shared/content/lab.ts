import type { LabEntry } from "./model";
import { inWords } from "./words";

/** Every live model, from the latest work to the first. */
export const labEntries: LabEntry[] = [
  {
    id: "discovery",
    area: "ai",
    tab: "REA web-to-API gate",
    title: "A website turned into an API",
    text: [
      "Behind every button on a website there is a request. Press enough buttons, compare what was sent, and the shape of an API appears, even where nobody has documented one. This is REA in miniature.",
      "Let it explore the little shop, or press the buttons yourself. One action stays off, because nothing it recorded shows where the mechanic’s ID comes from. Close that gap, then ask for something in your own words.",
    ],
    caption: "A small, made-up bike shop. The names, bookings and requests are invented for this page, and nothing leaves your browser.",
    method: "The parts that vary in an address become parameters. Fields are named by the label typed into them, and IDs are traced to the read that showed them beside a name. All of that is plain code, as in the real tool. The last step, reading your sentence, is done here by matching words, where the product uses a language model.",
    usedIn: [
      { label: "REA", href: "/work/rea" },
      { label: "SyncX", href: "/work/mindsyncx-platform" },
    ],
  },
  {
    id: "agent",
    area: "ai",
    tab: "SyncX evidence check",
    title: "An assistant that has to prove its answer",
    text: [
      "A language model writes fluent answers whether or not they are true. In the products I lead, code checks the evidence and code runs the action. The model only reads and proposes.",
      "Follow a question through search, draft and check. Then try the wrong quote and the planted instruction, and change the refund after the customer has agreed to it.",
    ],
    caption: "The shop, its help pages and the conversation are made up. The scores, the citation check and the fingerprint are computed as you step through.",
    method: "Keyword and meaning scores are scaled from 0 to 1 and count the same, as they do in SyncX. A quote counts only if its words appear in the passage it names. The fingerprint is a hash of every field in the request.",
    usedIn: [
      { label: "SyncX", href: "/work/mindsyncx-platform" },
      { label: "Workmate", href: "/work/workmate" },
    ],
  },
  {
    id: "release",
    area: "ai",
    tab: "Prompt release test",
    title: "Would you ship this change?",
    text: [
      "A new prompt scores a few points higher on your test set. It may be better, or it may have been lucky with these questions. Resampling the questions thousands of times shows the range the real gain could sit in.",
      "It opens on a gain of about 5 points from 100 questions. Move the test up to 500 questions: the gain stays about the same and the decision changes.",
    ],
    caption: "Simulated test results. The new version ships only when the whole shaded interval is above zero.",
    method: "A paired bootstrap: both versions answer the same questions, the questions are drawn again with replacement 4,000 times, and the middle 95% of the gains is the interval. The simulation assumes that the new version breaks 3 answers in 100. If it broke 10, the chance that 500 questions prove a gain of 5 points would fall from 93% to 61%.",
    usedIn: [{ label: "SyncX", href: "/work/mindsyncx-platform" }],
  },
  {
    id: "bearing",
    area: "ml",
    tab: "Bearing fault detector",
    title: "Hearing a bearing fail",
    text: [
      "Every ball that rolls over a flaw rings the housing like a small bell. The ring is too fast and too faint to read directly, but the rhythm of the strikes names the part that is failing.",
      "Switch between the healthy and the damaged bearing, then turn up the noise. Kurtosis, the usual warning sign, falls back to normal long before the envelope loses the fault.",
    ],
    caption: "Simulated vibration of a common ball bearing at 1,797 rpm. Dashed lines mark the rate at which balls pass the flaw, and its multiples.",
    method: "The signal is sampled at 25.6 kHz and filtered to the band from 1 to 4 kHz. The spectrum of its envelope is then read at the strike rate that the bearing’s geometry predicts. This page reads the whole recording in steps of 1.6 Hz. The library on the device works in steps of 12.5 Hz, where the same line stands out about a quarter as far.",
    usedIn: [{ label: "Vibration features on ARM", href: "/work/vibration-feature-library" }],
  },
  {
    id: "matching",
    area: "data",
    tab: "GPS road matcher",
    title: "Which road was the car on?",
    text: [
      "GPS points scatter around the road. Matching each point to its nearest road puts the car on the wrong street wherever two roads run side by side.",
      "A hidden Markov model judges the whole drive. A road is likely when it is close to the point and when the car could have driven there from its last position. Raise the GPS error and compare the two.",
    ],
    caption: "Simulated drive on a made-up road network. Small amber dots are GPS points, blue dots are matches to the right road and red crosses are matches to the wrong one.",
    method: "The Viterbi search over a model by Newson and Krumm, with driving distances from the road graph.",
    usedIn: [
      { label: "Telematics at scale", href: "/work/telematics-at-scale" },
      { label: "Road conflation", href: "/work/map-conflation" },
    ],
  },
  {
    id: "buck",
    area: "power",
    tab: "4-phase buck ripple",
    title: "How phases cancel ripple",
    text: [
      "A buck converter lowers a voltage by switching it on and off, and the switching leaves a ripple in the current. Share the load between four phases that switch in turn, and their ripples cancel.",
      "Set the duty cycle to 25, 50 or 75% with four phases and the sum goes flat. At the 12% an AI chip needs, four phases still leave 59% of one phase’s ripple and eight leave 5%, which is one reason those boards use so many.",
    ],
    caption: "Simulation of ideal phases in steady state. The blue traces are the ripple in each phase, and the amber trace is their sum on the same scale.",
    method: "Each phase is a triangle wave shifted by an equal share of the period. The sum is checked against the closed-form ripple formula for one to eight phases.",
    usedIn: [{ label: "Interleaved buck converter", href: "/work/multiphase-buck-converter" }],
  },
  {
    id: "drift",
    area: "power",
    tab: "Inductance drift detector",
    title: "Which phase is drifting?",
    text: [
      "The ripples of four phases cancel only while their inductors match. When one of them drifts, a small line returns to the output voltage at the switching frequency, and its timing points to the phase it came from.",
      "Pick a phase and change its inductance. A phase that fell and the opposite phase rising look alike in that first line, and a second one, at twice the frequency, tells them apart. At a duty cycle of 50% the second line disappears, and the output voltage alone cannot settle it.",
    ],
    caption: "Simulation with ideal parts and added noise. The dashed mark is the line that four matched phases leave. The percentages around the compass are the chance of each phase, given that one has changed.",
    method: "The output voltage is read 16 times in each switching period, over 64 periods. A change in each phase is fitted to the two lines by least squares, and the four fits are compared. Over 6,000 random cases the stated chances matched how often the named phase was right. A real board adds uneven switch timing, resistance and heat, and that is where the research begins.",
    usedIn: [
      { label: "Interleaved buck converter", href: "/work/multiphase-buck-converter" },
      { label: "The research question", href: "/research#converter-health" },
    ],
  },
];

export const labEntry = (id: string) => labEntries.find((e) => e.id === id);

export const labIntro = {
  label: "Interactive engineering workbench",
  title: "Ideas you can move.",
  text: `${inWords(labEntries.length)} live models that do real arithmetic in your browser. Two principles run through them: an agent should prove an action before it runs, and an engineering model should make its assumptions visible.`,
};
