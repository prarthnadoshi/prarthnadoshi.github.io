import type { PostBody } from "../model";

export const eightHundredVolts: PostBody = {
  parts: [
    {
      title: "The current is the problem",
      text: [
        "Power is voltage times current. A rack that draws 100 kilowatts at 54 volts needs about 1,850 amperes. The racks planned for AI draw up to a megawatt. At 54 volts that is 18,500 amperes.",
        "Such a current needs copper. With the usual margin it takes two square bars, there and back, each almost ten centimeters wide. NVIDIA puts the copper in one such rack at up to 200 kilograms [1].",
      ],
      figure: "busbar",
      scene: { kilowatts: 1000, volts: 54 },
    },
    {
      title: "Fifteen times less current",
      text: [
        "Raise the voltage to 800 and the same megawatt needs 1,250 amperes. The copper can shrink with the current. Or the bar stays as it is and wastes less, because the loss grows with the square of the current. In that same bar, 54 volts lose more than 200 times as much.",
        "That number is about the bar alone. For the whole way from the grid to the chip, NVIDIA expects up to 5% better efficiency than in today’s 54-volt systems [1].",
      ],
      figure: "busbar",
      scene: { kilowatts: 1000, volts: 800 },
    },
    {
      title: "Fewer steps to the chip",
      text: [
        "A processor runs below one volt, so the voltage has to come down somewhere. Every conversion on the way costs a little, and the losses multiply. Five steps that each keep 98% deliver 90%. Three deliver 94%.",
        "New parts shorten the chain. Texas Instruments shows two main stages between the 800 volts and the chip: first down to 6 volts, then a multiphase buck converter to below one volt [2]. The last stage is the hard one. At 0.7 volts, every kilowatt is more than 1,400 amperes.",
      ],
      figure: "stages",
      scene: { rack: "800", keeps: 98 },
      from: { keeps: 92 },
    },
    {
      title: "What gets harder",
      text: [
        "Direct current at 800 volts is dangerous, and it is hard to interrupt. Alternating current passes through zero a hundred times a second or more, which helps to end an arc. Direct current never does. Solid-state breakers stop it within microseconds, before an arc can last. Electronic fuses are as fast, but without an air gap they cannot protect a branch circuit alone [3].",
        "The rules have to catch up as well, because the usual arc-flash calculations were made for AC [3]. Some designs split the voltage into plus and minus 400 volts. With the middle grounded, each side is only 400 volts away from ground, but both sides are live [4].",
      ],
      figure: "stages",
      scene: { rack: "54", keeps: 98 },
    },
  ],
  check: {
    title: "Questions for an 800-volt design",
    rows: [
      { name: "Faults", text: "What cuts the current, how fast, and how does a technician see that the line is dead?" },
      { name: "Distance", text: "How much space do boards and connectors keep between the two sides, with dust and moisture in the air?" },
      { name: "The last stage", text: "How does the converter beside the chip follow a load that jumps within microseconds?" },
      { name: "The whole way", text: "Is the efficiency the peak of one converter, or measured from the grid to the chip?" },
    ],
  },
  mine: {
    text: "I started in power electronics, with firmware that fires a thyristor bridge and driver boards for 1,200 V transistors. The four-phase buck converter my student team built is a small relative of the last stage beside an AI chip.",
    links: [
      { label: "the thyristor controller", href: "/work/power-electronics" },
      { label: "the four-phase converter", href: "/work/multiphase-buck-converter" },
      { label: "how phases cancel ripple", href: "/research#buck" },
    ],
  },
  sources: [
    { label: "NVIDIA on its 800 V architecture", href: "https://developer.nvidia.com/blog/nvidia-800-v-hvdc-architecture-will-power-the-next-generation-of-ai-factories/", note: "NVIDIA, 2025. The company’s own figures." },
    { label: "TI’s 800 V design for AI data centers", href: "https://www.eenewseurope.com/en/ti-800-vdc-architecture-ai-data-centres", note: "eeNews Europe, 2026." },
    { label: "What can go wrong in 800 V data centers", href: "https://semiengineering.com/what-can-go-wrong-in-800vdc-ai-data-centers/", note: "Semiconductor Engineering, 2026. Breakers, arcs and rules." },
    { label: "How 800 V architectures reduce losses", href: "https://flex.com/resources/megawatt-racks-are-coming-how-800-vdc-architectures-reduce-losses-and-remove-constraints", note: "Flex, 2026. One supply of 800 V against plus and minus 400 V." },
  ],
};
