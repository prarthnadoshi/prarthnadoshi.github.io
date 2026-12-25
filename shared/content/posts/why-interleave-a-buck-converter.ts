import type { PostBody } from "../model";

export const interleaveABuck: PostBody = {
  parts: [
    {
      title: "Four coils take turns",
      text: [
        "A buck converter chops a high voltage into pulses and smooths them with a coil. The current in that coil rises and falls with every pulse.",
        "Split the work over four smaller coils and start each one a quarter of a cycle after the last. Whenever one current rises, others fall. Each coil still has its own ripple, but the sum ripples far less and four times as often.",
      ],
      figure: "interleave",
      scene: { phases: 4, duty: 30, late: 0 },
    },
    {
      title: "In a few places the ripple is gone",
      text: [
        "The duty cycle is the share of time each switch is on. With four phases, the ripples cancel completely at 25%, 50% and 75% [1]. With two, that happens only at 50%. A real converter seldom rests on one of those points, because its input and its load keep moving. So the output still needs capacitors, only fewer of them.",
      ],
      figure: "interleave",
      scene: { phases: 4, duty: 25, late: 0 },
    },
    {
      title: "The timing has to be right",
      text: [
        "Start one phase 20 degrees late at a duty cycle of 25%, and 30% of a single coil’s ripple is back. Coils that differ do the same. Board layout matters more at the input, where inductance between the phases weakens the cancellation [2]. The firmware can ask for a quarter of a cycle. Only a scope shows what the switches got.",
      ],
      figure: "interleave",
      scene: { phases: 4, duty: 25, late: 20 },
    },
  ],
  check: {
    title: "On the bench",
    rows: [
      { name: "Offset", text: "Trigger on the first gate signal and measure the delay of the others, at light load and at full load." },
      { name: "Ripple", text: "Probe at the output capacitor, with a 20 MHz bandwidth limit and the shortest ground you can make. A long ground lead adds noise that looks like ripple [3]." },
      { name: "Sharing", text: "Compare the current in every phase, cold and warm. Tolerances in the sensing parts push them apart [4]." },
      { name: "Load steps", text: "Switch the load in steps and watch for a phase that takes more than its share." },
    ],
  },
  mine: {
    text: "I led the student team that built a four-phase converter, and I wrote its firmware. All four signals come from one clock with fixed offsets of 90 degrees, so timing errors have few places to hide.",
    links: [
      { label: "the converter", href: "/work/multiphase-buck-converter" },
      { label: "how phases cancel ripple", href: "/research#buck" },
      { label: "which phase is drifting", href: "/research#drift" },
    ],
  },
  sources: [
    { label: "Multiphase buck design from start to finish, part 1", href: "https://www.ti.com/lit/pdf/slva882", note: "Texas Instruments. Ripple against duty cycle, for one phase and for more." },
    { label: "TPS546D24S data sheet", href: "https://www.ti.com/document-viewer/TPS546D24S/datasheet/GUID-231559B9-0069-48F6-B222-870012D151D2", note: "Texas Instruments. Input capacitors: inductance between the phases weakens the cancellation." },
    { label: "TPS51315 test setup", href: "https://www.ti.com/document-viewer/lit/html/SLUU364C/GUID-2FE86A5E-4E99-4AE5-A6BA-3D01F6C4E116", note: "Texas Instruments. How to measure output ripple." },
    { label: "How to balance current using multiphase converters", href: "https://ti.com/document-viewer/lit/html/SSZTC61/GUID-0C11D72C-F6B3-479F-81D7-D5EFA802CA64", note: "Texas Instruments. Why phases carry unequal currents." },
  ],
};
