import type { WorkStory } from "../model";

export const vibrationFeatureLibrary: WorkStory = {
  slug: "vibration-feature-library",
  title: "Vibration features on ARM: streaming DSP for condition monitoring",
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
  result: "A C library that turns raw machine vibration into 59 features per channel as the signal streams in, written to fit a microcontroller beside the sensor. Ten seconds of raw signal becomes about 1.4 KB.",
  brief: [
    "A failing bearing or gear shows in its vibration long before the machine stops. The raw signal is too heavy to send from every machine, and a model needs features it can learn from. So the features have to be computed where the sensor is.",
    "I designed the feature set and wrote the library on my own: a Python prototype first, then C for ARM processors. A port for servers followed, so that models train on exactly what the device computes.",
  ],
  facts: { role: "Sole developer: feature design, C library, ports, data pipelines", team: "Solo, within the data science team", period: "Aug 2025 to Sep 2025", status: "Research" },
  tech: [
    { name: "Streams, never stores", text: "Three axes arrive at 25.6 kHz in blocks of a tenth of a second. Each block updates the features and is gone, so memory stays the same however long the recording runs." },
    { name: "Built for a microcontroller", text: "CMSIS-DSP in single precision, causal filters, one static buffer and no heap." },
    { name: "Finds the failing part", text: "The signal is filtered to 1 to 4 kHz and rectified. The spectrum of that envelope is then read at the rates at which each part of the bearing would strike a flaw." },
    { name: "Works with or without a speed sensor", text: "A measured shaft speed goes straight in. Without one, the library takes the strongest line in the low spectrum, which gives the speed to one step of 12.5 Hz." },
    { name: "One definition, three builds", text: "ARM C, x86 C with AVX2 and Python share the same names for every feature, so results can be compared line by line." },
    { name: "More than bearings", text: "Shaft orders, gear-mesh sidebands and power-line hum sit beside kurtosis, entropy, cepstrum and octave bands." },
  ],
  model: "bearing",
  results: [
    { value: "59", label: "features per channel", context: "On each axis and on their vector sum. Some of them, such as the octave bands, hold several values, 90 in all.", evidence: ["E-DK-076", "E-DK-080"] },
    { value: "2,000×", label: "less data to send", context: "A ten-second window shrinks from about 3 MB of raw signal to about 1.4 KB: 90 values for each of four channels.", evidence: ["E-DK-075", "E-DK-076"] },
    { value: "3", label: "builds from one definition", context: "C for ARM, C for x86 and Python, with the same feature names.", evidence: ["E-DK-079", "E-DK-080"] },
  ],
  decisions: [
    { chose: "Blocks of a tenth of a second", over: "the prototype’s full second", because: "The device never has to hold more than a tenth of a second of signal. The price is steps of 12.5 Hz, where a full second gives 1 Hz. Averaging steadies a line, but it cannot separate two that sit closer than a step." },
    { chose: "A rectified envelope", over: "a Hilbert transform", because: "It needs a filter and an absolute value, where the Hilbert route needs two more transforms per block." },
    { chose: "One set of names across every build", over: "separate device and server code", because: "A model fails without a sound when the device computes a feature slightly differently from the training set." },
  ],
  tested: [
    "A synthetic signal with a known shaft speed, gear-mesh line and power-line hum, against which the speed estimate is checked.",
    "Two public datasets with three-axis sensors, one of gearboxes and one of bearings.",
    "The same recording through different builds, compared feature by feature.",
    "Batch runs that pick up where they stopped, with one log per worker.",
  ],
  notes: [
    { heading: "Signal chain", points: [
      "Each axis passes a causal 0.7 Hz high-pass, and a fourth channel carries the vector sum of the three.",
      "Spectra come from a real FFT with 12.5 Hz steps and an averaged spectrum of 512 points with half overlap.",
      "Without a sensor, shaft speed is searched from 5 to 120 Hz at first, then within 0.8 to 1.2 times the last estimate. Naming the failing part of a bearing calls for a measured speed or a longer block.",
      "Defect rates come from ball count, ball and pitch diameter and contact angle.",
    ] },
    { heading: "Features", points: [
      "Time: RMS, peak, crest factor, kurtosis, skewness, Hjorth parameters and Teager-Kaiser energy.",
      "Complexity: sample entropy at two embedding dimensions and permutation entropy.",
      "Spectrum: centroid, spread, entropy, spectral kurtosis with its peak, and eight octave bands.",
      "Health and quality: velocity RMS from 10 to 1,000 Hz, a clipping flag and a noise floor.",
    ] },
    { heading: "Ports", points: [
      "The x86 build replaces the CMSIS calls with AVX2 and FFTW and loads into Python as a shared library.",
      "Pipelines run one worker per core on a remote server and skip files that are already done.",
    ] },
  ],
  questions: [
    "What does one block cost in time, memory and power on a board, and which few of these features would a model keep?",
    "How much sharper would the speed estimate become by interpolating between spectral lines?",
    "Do features learned on one machine carry over to another of the same make?",
    "Could the same approach read the health of a power converter from its own ripple?",
  ],
  tools: ["Embedded C", "CMSIS-DSP", "ARM", "AVX2", "FFTW", "Python", "ctypes"],
  description: "A streaming C library for ARM that turns machine vibration into 59 features per channel, with bearing envelopes and a speed estimate.",
};
