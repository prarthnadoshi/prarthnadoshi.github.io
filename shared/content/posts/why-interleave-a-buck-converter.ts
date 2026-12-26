import type { PostBody } from "../model";

export const interleaveABuck: PostBody = {
  parts: [
    {
      title: "Four phases share the work",
      text: [
        "A buck converter switches its input voltage and uses an inductor and capacitor to produce a lower, smoother output. The inductor current rises and falls during each switching cycle.",
        "A multiphase buck divides the output current among several converter phases. In a four-phase design, the switching signals are ideally separated by 90 degrees. Each phase still has ripple, but the inductor currents add together at the output. Because the phases do not rise and fall at the same instant, the combined ripple is smaller and its dominant frequency is higher.",
        "This can reduce output-capacitance requirements, distribute heat across more components and make high-current designs easier to implement. It does not eliminate the need for capacitors or careful transient design.",
      ],
      figure: "interleave",
      scene: { phases: 4, duty: 30, late: 0 },
    },
    {
      title: "Ripple cancellation depends on duty cycle",
      text: [
        "For an ideal buck converter operating in continuous conduction, duty cycle is approximately:",
        { formula: { left: "D =", top: "V_OUT", bottom: "V_IN", says: "D equals V out divided by V in" } },
        "The duty cycle changes how the phase-current waveforms overlap. In the four-phase example documented by Texas Instruments, the idealized input-capacitor RMS ripple current reaches cancellation points at duty cycles of 25%, 50% and 75%. The summed output-current ripple also has duty-cycle-dependent minima. Those are theoretical operating points for the analyzed topology, not a promise that a physical converter will have zero ripple in normal operation. TI, Multiphase Buck Design.",
        "Real converters experience load steps, input variation, component tolerances, switching delays and parasitic inductance. A phase offset that is correct in firmware may not be exactly what appears at the switch node. The input and output networks also see different parasitics, so measure them separately.",
      ],
      figure: "interleave",
      scene: { phases: 4, duty: 25, late: 0 },
    },
    {
      title: "Current sharing is as important as ripple",
      text: [
        "Interleaving only works well when the phases share current as intended. If one phase carries more than its share, its inductor and switches run hotter. Differences in inductance, resistance, sensing and routing can all affect current balance.",
        "The controller may need current sensing, phase balancing and the ability to add or remove phases during load changes. Layout matters too: long or asymmetric current paths introduce parasitic resistance and inductance that change the behavior the ideal equations predict.",
      ],
      figure: "interleave",
      scene: { phases: 4, duty: 25, late: 20 },
    },
  ],
  check: {
    title: "What to check on the bench",
    rows: [
      { name: "Phase timing", text: "Measure the gate or switch-node signals and confirm the expected 90-degree spacing across operating conditions." },
      { name: "Per-phase current", text: "Use a current probe or suitable sensing method to compare phase currents at light load, heavy load and after thermal soak." },
      { name: "Input ripple", text: "Measure the input-capacitor current or voltage separately from output ripple." },
      { name: "Output ripple", text: "Probe directly across the output capacitor with a short, low-inductance connection. Use the bandwidth and measurement setup specified for the design." },
      { name: "Load steps", text: "Apply controlled load changes and check voltage excursion, settling time and phase-current balance." },
    ],
  },
  mine: {
    text: [
      "I led the student team that built a four-phase interleaved buck converter and developed its firmware. The four switching signals were generated from a common clock with fixed 90-degree offsets. That project made the distinction between a clean timing diagram and measured hardware behavior very concrete.",
    ],
    links: [
      { label: "The four-phase converter", href: "/work/multiphase-buck-converter" },
      { label: "How phases cancel ripple", href: "/research#buck" },
      { label: "Phase drift in the lab", href: "/research#drift" },
    ],
  },
  refs: [
    { label: "TI, Multiphase Buck Design", href: "https://www.ti.com/lit/pdf/slva882" },
  ],
  sources: [
    { label: "Multiphase Buck Design from Start to Finish, Part 1", href: "https://www.ti.com/lit/pdf/slva882", note: "Texas Instruments." },
    { label: "Considerations for the Output Current and Voltage Ripple in a Multiphase Buck with Coupled Inductors", href: "https://www.analog.com/en/resources/analog-dialogue/articles/output-current-and-volt-ripple-in-multiphase-buck.html", note: "Analog Devices." },
  ],
};
