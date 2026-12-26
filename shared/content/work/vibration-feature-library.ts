import type { WorkStory } from "../model";

const lead = "A lightweight signal-processing library that converts raw machine vibration into numerical features for predictive maintenance and condition monitoring.";

export const vibrationFeatureLibrary: WorkStory = {
  slug: "vibration-feature-library",
  title: "Vibration Features on ARM: streaming digital signal processing for machine condition monitoring",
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
    lead,
    "The library processes three-axis vibration signals as they arrive, extracting time-domain, frequency-domain, and statistical features without storing the complete recording. It was designed to run on ARM processors close to the sensor, allowing machine-health information to be computed locally instead of continuously transmitting raw vibration data.",
    "I was the sole developer responsible for the feature design, Python prototype, embedded C implementation, and x86 port. I also developed the data-processing pipelines used to apply the library to larger datasets.",
    "The resulting implementation computes 59 features per channel, with a ten-second vibration window reduced from approximately 3 MB of raw data to around 1.4 KB of feature values.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Datakalp." },
      {
        name: "My role",
        text: "Sole Developer, responsible for feature engineering, DSP implementation, embedded C development, cross-platform ports, and data pipelines.",
      },
      { name: "Team", text: "Independent project within the data science team." },
      { name: "Timeline", text: "August 2025 to September 2025." },
      { name: "Status", text: "Research." },
      { name: "Technologies", text: "Embedded C, CMSIS-DSP, ARM, AVX2, FFTW, Python, and ctypes." },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "Mechanical components such as bearings and gears often develop faults that produce recognizable changes in their vibration signals before they fail completely.",
            "However, raw vibration data is expensive to store and transmit continuously, particularly when sensors operate across many machines.",
            "Machine-learning models also benefit from structured features that describe the signal’s behaviour, rather than requiring every raw sample to be processed remotely.",
            "The challenge was to calculate useful vibration features directly on a resource-constrained device, using limited memory and processing power, while ensuring that the server-side training pipeline generated exactly the same features.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { value: "59", label: "Features per channel", evidence: ["E-DK-076", "E-DK-080"] },
            { value: "90 per channel", label: "Feature values including expanded bands" },
            { before: "Approximately", value: "3 MB", label: "Raw signal per 10-second window" },
            { before: "Approximately", value: "1.4 KB", label: "Feature output" },
            { before: "Approximately", value: "2,000×", label: "Data reduction", evidence: ["E-DK-075", "E-DK-076"] },
            { value: "Python, ARM C, x86 C", label: "Implementations", evidence: ["E-DK-079", "E-DK-080"] },
          ],
        },
        {
          kind: "text",
          text: [
            "The same feature definitions were implemented across all three environments, allowing the device output and training data to be compared feature by feature.",
          ],
        },
      ],
      work: [
        {
          kind: "parts",
          title: "Technical highlights",
          numbered: true,
          parts: [
            {
              title: "Streaming feature extraction",
              text: [
                "Three-axis vibration signals arrive at 25.6 kHz in blocks of 100 milliseconds.",
                "Instead of storing a complete recording, the library updates its feature calculations as each block arrives and then discards the raw samples.",
                "This keeps memory usage independent of recording duration.",
                "The implementation uses a fourth channel representing the vector magnitude derived from the three axes.",
              ],
            },
            {
              title: "Detecting bearing defects through envelope analysis",
              text: [
                "The signal-processing pipeline filters vibration data in the 1 to 4 kHz range and rectifies the resulting signal to obtain an envelope.",
                "The envelope spectrum is then analyzed for periodic peaks associated with the frequencies at which different bearing components encounter a defect.",
                "These include characteristic rates associated with the outer ring, inner ring, rolling elements, and cage.",
                "The approach allows the library to extract fault-related information that may not be obvious from the overall vibration magnitude alone.",
              ],
            },
            {
              title: "Operating with or without a speed sensor",
              text: [
                "When a measured shaft speed is available, the library uses it directly to calculate the relevant defect frequencies.",
                "Without an external speed measurement, it estimates shaft speed from the strongest line in the lower-frequency spectrum.",
                "The estimation resolution is determined by the 100-millisecond block size, giving frequency steps of approximately 12.5 Hz.",
                "This makes the implementation more flexible, although a longer observation window or measured speed is needed to distinguish closely spaced frequencies.",
              ],
            },
            {
              title: "One feature definition across three platforms",
              text: [
                "I implemented the same feature set in:",
                ["Embedded C using CMSIS-DSP for ARM.", "C using AVX2 and FFTW for x86.", "Python for prototyping and analysis."],
                "The shared feature names and definitions make it possible to compare device-side calculations with server-side training data.",
                "This is important because even small differences in signal processing can cause a machine-learning model to behave differently after deployment.",
              ],
            },
            {
              title: "Beyond basic vibration statistics",
              text: [
                "The feature set includes several complementary categories:",
                [
                  "**Time domain:** RMS, peak, crest factor, kurtosis, skewness, Hjorth parameters, and Teager-Kaiser energy.",
                  "**Complexity:** Sample entropy at two embedding dimensions and permutation entropy.",
                  "**Frequency domain:** Spectral centroid, spread, entropy, spectral kurtosis, and octave bands.",
                  "**Condition and signal quality:** Velocity RMS, clipping detection, and noise-floor estimates.",
                ],
                "It also includes shaft orders, gear-mesh sidebands, and power-line harmonics.",
              ],
            },
          ],
        },
        {
          kind: "text",
          title: "Interactive signal demonstration",
          text: [
            "I built a simulation to demonstrate how envelope analysis can identify periodic bearing faults.",
            "A healthy and damaged bearing can be compared while changing the background noise level.",
            "The demonstration shows how a defect creates characteristic frequency peaks at its expected strike rate and harmonics.",
            "It also illustrates a limitation of relying on kurtosis alone: the kurtosis value can return toward its normal range as noise increases, while the periodic structure in the envelope spectrum can remain visible.",
            "The example uses simulated vibration data for a common bearing operating at 1,797 RPM, with an outer-ring defect.",
          ],
        },
        { kind: "model", model: "bearing", bare: true },
      ],
      architecture: [{ kind: "diagram", diagram: "vibration-feature-library" }],
      evaluation: [
        {
          kind: "text",
          text: [
            "The library was evaluated against synthetic signals with known shaft speed, gear-mesh frequency, and power-line interference.",
            "It was also tested using two public datasets containing three-axis vibration recordings: one for gearboxes and another for bearings.",
            "The same recordings were processed using the Python, ARM C, and x86 implementations, with outputs compared feature by feature.",
            "Large data-processing runs were divided into worker jobs, each with its own log and checkpointing so that incomplete jobs could resume without repeating completed work.",
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            ["100 ms streaming blocks", "One-second prototype windows", "Keeps device memory usage small and processing continuous."],
            ["Rectified envelope", "Hilbert-transform envelope", "Requires fewer processing operations per block."],
            [
              "One shared feature definition",
              "Separate device and server implementations",
              "Prevents feature mismatch between training and inference.",
            ],
            ["Fixed buffers and no heap", "Dynamic allocation", "Provides predictable memory use on embedded hardware."],
          ],
        },
        {
          kind: "text",
          text: [
            "The shorter blocks introduce a trade-off: frequency resolution falls from 1 Hz with a one-second window to 12.5 Hz with a 100-millisecond block. Averaging can stabilize estimates but cannot distinguish spectral lines closer than the available resolution.",
          ],
        },
      ],
      security: [
        {
          kind: "parts",
          parts: [
            {
              title: "Designed for embedded processors",
              text: [
                "The ARM implementation uses CMSIS-DSP in single precision, with causal filters and a fixed static buffer.",
                "It does not rely on dynamic memory allocation or heap operations.",
                "This makes the library suitable for constrained embedded environments where memory availability and predictable execution matter.",
              ],
              wide: true,
            },
            {
              title: "Raw data is not kept",
              text: [
                "Each block of raw samples is discarded once the features are updated, so only feature values have to leave the device.",
              ],
            },
            {
              title: "A check on the signal itself",
              text: [
                "Clipping detection and noise-floor estimates help show when a recording is too poor to judge a machine by.",
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "The library is research. It has been tested on synthetic signals and on public recordings of gearboxes and bearings.",
            "The next step would be a run on a sensor board beside a real machine. There, a longer observation window can separate frequencies that a block of 100 milliseconds cannot.",
          ],
        },
      ],
    },
  },
  tools: ["Embedded C", "CMSIS-DSP", "ARM", "AVX2", "FFTW", "Python", "ctypes"],
  description: "A streaming C library for ARM that turns machine vibration into 59 features per channel, with bearing envelopes and a speed estimate.",
};
