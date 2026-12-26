import type { WorkStory } from "../model";

export const vibrationFeatureLibrary: WorkStory = {
  slug: "vibration-feature-library",
  title: "Vibration Features on ARM: streaming digital signal processing",
  area: "ml",
  topics: ["Edge AI", "Signal processing", "Predictive maintenance"],
  org: "Datakalp",
  role: "datakalp",
  card: {
    kind: "Embedded signal processing",
    year: 2025,
    text: "A compact C library that turns incoming vibration signals into condition-monitoring features on ARM hardware, using fixed memory.",
    mark: { value: "59 features", label: "From each channel, as the signal streams in" },
  },
  result: "Embedded signal-processing library for extracting vibration features and supporting machine condition monitoring.",
  brief: [
    "A lightweight C library that converts machine vibration into condition-monitoring features directly on ARM hardware.",
    "Designed and implemented a streaming signal-processing library for predictive maintenance and machine condition monitoring.",
    "Extracts time-domain, frequency-domain and statistical features from three-axis vibration signals.",
    "Built matching implementations for ARM, x86 and Python so device-side inference and server-side training use consistent feature definitions.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Datakalp" },
      { name: "My role", text: "Sole Developer, feature engineering, embedded C, DSP and data pipelines" },
      { name: "Team", text: "Independent project within the data science team" },
      { name: "Timeline", text: "August 2025 to September 2025" },
      { name: "Status", text: "Research" },
      { name: "Technologies", text: "Embedded C, CMSIS-DSP, ARM, AVX2, FFTW, Python, ctypes" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "Continuous vibration recordings are expensive to store and transmit from large numbers of machines.",
            "Machine-health models need meaningful features, not necessarily every raw sample.",
            "The embedded implementation must use predictable memory while matching the calculations used by the training pipeline.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "Computes **59 core features per channel**, with expanded band values increasing the output to approximately 90 values.",
            "Reduces a 10-second raw window from approximately **3 MB to 1.4 KB**.",
            "Achieves roughly **2,000× data reduction**.",
            "Provides Python, ARM C and x86 C implementations using the same feature definitions.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Processes three-axis vibration at 25.6 kHz in 100 ms blocks without storing the complete recording.",
            "Implements envelope analysis to identify characteristic bearing-defect frequencies.",
            "Supports measured shaft speed or an estimate derived from the lower-frequency spectrum.",
            "Includes RMS, crest factor, kurtosis, entropy, spectral features, gear-mesh sidebands and power-line harmonics.",
            "Added clipping detection and noise-floor estimates to identify poor-quality signals.",
        ]] },
        { kind: "model", model: "bearing" },
      ],
      architecture: [
        { kind: "diagram", diagram: "vibration-feature-library" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Tested the library against synthetic signals with known shaft speeds and interference frequencies.",
            "Evaluated two public datasets covering gearboxes and bearings.",
            "Compared Python, ARM C and x86 C outputs feature by feature.",
            "Used checkpointed worker jobs for larger data-processing runs.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Selected 100 ms streaming blocks instead of one-second windows to reduce memory use.",
            "Used a rectified envelope instead of a Hilbert-transform implementation to reduce processing requirements.",
            "Maintained one shared feature definition across platforms.",
            "Avoided heap allocation in the embedded implementation.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Uses fixed static buffers and does not depend on dynamic memory allocation.",
            "Raw signal blocks are discarded after feature updates.",
            "Clipping detection and noise-floor estimates help flag signals that may not support reliable assessment.",
            "The shorter window introduces a frequency-resolution trade-off of approximately 12.5 Hz.",
        ]] },
      ],
    },
  },
  tools: ["Embedded C", "CMSIS-DSP", "ARM", "AVX2", "FFTW", "Python", "ctypes"],
  description: "A streaming C library for ARM that turns machine vibration into 59 features per channel, with bearing envelopes and a speed estimate.",
};
