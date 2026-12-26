import type { PostBody } from "../model";

export const eightHundredVolts: PostBody = {
  parts: [
    {
      title: "The current becomes difficult to distribute",
      text: [
        "Power is voltage multiplied by current:",
        { formula: { left: "P = V I", says: "P equals V times I" } },
        "For an illustrative 1 MW load, distributing at 54 V would require about 18,500 A. At 800 V, the same ideal power level requires 1,250 A. That is roughly fifteen times less current.",
        "For the same conductor resistance, resistive loss follows I²R. The current ratio therefore produces a theoretical conductor-loss ratio of about 220 to one. This is an illustration of the electrical advantage of higher distribution voltage, not a claim that an entire data center will use 220 times less energy. Real systems have different conductor arrangements, converter losses, protection devices, operating points and thermal limits.",
        "The benefit is that higher-voltage distribution can reduce the amount of current carried along high-power paths. That can ease the burden on busbars, connectors and cables as rack power increases.",
      ],
      figure: "busbar",
      scene: { kilowatts: 1000, volts: 54 },
    },
    {
      title: "The voltage still has to come down at the processor",
      text: [
        "An 800 V bus does not connect directly to a GPU core. The power path needs conversion stages between facility distribution and the processor supply.",
        "A 2026 Texas Instruments reference architecture demonstrates two main conversion stages: 800 V to 6 V, followed by a multiphase buck stage from 6 V to below 1 V. The final stage must deliver extremely high current at a tightly regulated voltage. That makes multiphase conversion, transient response, thermal design and current sharing central parts of the architecture. TI’s 800 VDC architecture.",
        "The value of 800 V DC is therefore not just a higher bus voltage. It is the opportunity to reconsider where conversion happens, how power is distributed across rows and racks, and how the whole system is monitored.",
      ],
      figure: "stages",
      scene: { rack: "800", keeps: 98 },
      from: { keeps: 92 },
    },
    {
      title: "The industry has moved from concept toward shared specifications",
      text: [
        "As of December 2026, 800 V DC is an active industry architecture effort rather than a single finished, universal deployment. NVIDIA, Google and Microsoft are working through the Open Compute Project on common interfaces and requirements. OCP has published an LVDC power-distribution white paper, and its ecosystem announcement described more than 80 partners developing compatible infrastructure. Open Compute Project and NVIDIA’s 800 VDC roadmap.",
        "The path can be incremental. Existing facilities can use dedicated power racks to convert an AC-fed building supply into DC close to the compute racks. New facilities may move conversion further upstream and distribute DC across a larger part of the data hall.",
      ],
      figure: "stages",
      scene: { rack: "54", keeps: 98 },
    },
    {
      title: "Protection is part of the architecture, not an accessory",
      text: [
        "DC fault interruption has different behavior from AC because there is no natural current zero crossing each half-cycle. The design must account for fault current, stored energy, grounding, isolation, connector safety, insulation monitoring and the ability to disconnect and service equipment safely.",
        "The standards picture is still developing. A December 2026 Schneider Electric guide notes that no single standard currently covers an entire 800 VDC data center. It also notes that IEEE 1584-2018 covers AC arc-flash calculations, while a separate DC arcing-fault guide is in development. Solid-state breakers can be useful, but they are not automatically required for every architecture; protection must be selected from the system-level fault and energy analysis. 800 VDC standards and safety.",
      ],
      figure: "busbar",
      scene: { kilowatts: 1000, volts: 800 },
    },
  ],
  check: {
    title: "Questions to ask in an 800 V design",
    rows: [
      { text: "Where does AC-to-DC conversion happen, and how many stages remain between the grid and the GPU?" },
      { text: "What happens during a short circuit, ground fault or loss of isolation?" },
      { text: "How are busbars, connectors and service interfaces made safe to install and maintain?" },
      { text: "Which protection devices are validated for the actual DC voltage, current and fault energy?" },
      { text: "Is efficiency measured across the complete path, rather than quoted for one converter stage?" },
    ],
  },
  mine: {
    text: [
      "I started in power electronics, developing embedded firmware for a three-phase thyristor converter and working with isolated gate-driver boards for high-voltage switches. I also led a student team that built a four-phase interleaved buck converter. Those projects are a useful foundation for understanding the conversion and control challenges at the processor end of an 800 V data-center architecture.",
    ],
    links: [
      { label: "Industrial power-electronics work", href: "/work/power-electronics" },
      { label: "Four-phase interleaved buck converter", href: "/work/multiphase-buck-converter" },
      { label: "Phase-ripple research note", href: "/research#buck" },
    ],
  },
  refs: [
    { label: "TI’s 800 VDC architecture", href: "https://www.nasdaq.com/press-release/ti-unveils-complete-800-vdc-power-architecture-future-generation-ai-data-centers" },
    { label: "NVIDIA’s 800 VDC roadmap", href: "https://blogs.nvidia.com/blog/800-vdc-power-architecture-ai-factory/" },
    { label: "800 VDC standards and safety", href: "https://blog.se.com/datacenter/2026/12/15/800-vdc-standards-specifiers-guide/" },
    { label: "Open Compute Project", href: "https://www.opencompute.org/news/powering-the-next-era-of-ai-how-google-microsoft-and-nvidia-are-standardizing-and-accelerating-the-industry-transition-to-lvdc/" },
  ],
  sources: [
    { label: "Why Scaling AI Compute Performance Requires a New Power Architecture", href: "https://blogs.nvidia.com/blog/800-vdc-power-architecture-ai-factory/", note: "NVIDIA, August 2026." },
    { label: "Powering the Next Era of AI: Standardizing the Transition to LVDC", href: "https://www.opencompute.org/news/powering-the-next-era-of-ai-how-google-microsoft-and-nvidia-are-standardizing-and-accelerating-the-industry-transition-to-lvdc/", note: "Open Compute Project, 2026." },
    { label: "Addressing Challenges in Data-Center Power Delivery with 800 V High-Voltage DC Architectures", href: "https://www.ti.com/document-viewer/lit/html/SSZTD83", note: "Texas Instruments, revised May 2026." },
    { label: "TI Unveils Complete 800 VDC Power Architecture for Future-Generation AI Data Centers", href: "https://www.nasdaq.com/press-release/ti-unveils-complete-800-vdc-power-architecture-future-generation-ai-data-centers", note: "Texas Instruments, March 2026." },
    { label: "800 VDC Standards, Components, and Safety: A Specifier’s Guide", href: "https://blog.se.com/datacenter/2026/12/15/800-vdc-standards-specifiers-guide/", note: "Schneider Electric, December 15, 2026." },
  ],
};
