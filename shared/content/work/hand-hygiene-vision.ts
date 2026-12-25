import type { WorkStory } from "../model";

export const handHygieneVision: WorkStory = {
  slug: "hand-hygiene-vision",
  title: "HAigenie: step-level computer vision for hand-washing compliance",
  area: "ml",
  topics: ["Computer vision", "Evaluation", "Healthcare"],
  org: "Datakalp",
  role: "datakalp",
  card: {
    kind: "Healthcare computer vision",
    year: 2025,
    text: "A video-based system that recognizes individual hand-washing steps and measures compliance rather than treating a wash as one undifferentiated event.",
    mark: { value: "780 videos", label: "In the benchmark that ranked four model versions" },
  },
  result: "Watches a hand wash and names each step of the protocol as it happens. I built the benchmark that ranked four model versions and the calibration that let one threshold replace six set by hand.",
  brief: [
    "Hospitals ask staff to follow a fixed order of rubbing steps, and in a single frame those steps look alike. A model can score well frame by frame and still get wrong when a step began and ended, which is what a compliance score depends on.",
    "I rebuilt the inference pipeline so that any model version could run through it, and built a benchmark that judges steps in time. Then I calibrated the models and tested newer architectures against them.",
  ],
  facts: { role: "Data scientist: pipeline, benchmark, calibration, model research", team: "The data science team and three annotators", period: "Sep 2024 to Jul 2025", status: "Model research on a product in use" },
  tech: [
    { name: "A benchmark that scores time", text: "A detection counts when it overlaps the labeled step, at levels from 10 to 51%. Overlap is measured against the longer of the two, so running long costs as much as running short." },
    { name: "One threshold for every step", text: "A weighted logistic regression per step makes the raw scores comparable. A single threshold of 0.5 then replaced six tuned by hand. On a fifth of the segments, held out from the fit, F1 stayed within 0.01 of the tuned value for every step." },
    { name: "Frames, then rhythm", text: "MobileNetV2 scores each frame, and a GRU reads 30 frames of scores at a time to name the step. A motion gate skips stretches where nothing moves." },
    { name: "Learning from the hard frames", text: "A loop of my own worked through a pool of about 1.5 million frames, kept those the model got wrong while unsure, and retrained on them. Accuracy on 623,000 test frames from other sites rose from 67.4% to 70.1%." },
    { name: "Tested at places it had never seen", text: "I split the data by site, so the test score reflects new basins, cameras and rooms rather than familiar ones." },
    { name: "Movement as evidence", text: "A video transformer fine-tuned on 16-frame clips reached 84.6% accuracy on cut clips. It tests whether movement separates steps that a still image confuses." },
  ],
  diagram: "hand-hygiene-vision",
  results: [
    { value: "0.86", label: "best F1 for a step", context: "At 10% overlap the selected version scored 0.79 to 0.86 on five steps and 0.67 on the sixth, and ranked first overall.", evidence: ["E-DK-028", "E-DK-029", "E-DK-018"] },
    { value: "780", label: "labeled videos in the benchmark", context: "About 6,600 labeled segments from three annotators, used to compare four model versions.", evidence: ["E-DK-018", "E-DK-023", "E-DK-028"] },
    { value: "6 to 1", label: "thresholds after calibration", context: "One threshold of 0.5 serves every step, because six fitted curves put the scores on one scale.", evidence: ["E-DK-035", "E-DK-038"] },
  ],
  decisions: [
    { chose: "Matching steps by overlap in time", over: "counting steps per site", because: "A count can be right while every step is found in the wrong place." },
    { chose: "Calibrated probabilities", over: "hand-set thresholds", because: "A raw score of 0.6 meant something different for each step, and each new model would have needed tuning again." },
    { chose: "A training loop of my own", over: "a library for active learning", because: "The library’s version did not converge on frame data, and the pool was too large to hold in memory." },
  ],
  tested: [
    "Four model versions on the same videos at four levels of overlap, with thresholds swept for each step.",
    "The scorer itself checked against 90 synthetic cases with known counts of hits, misses and false alarms.",
    "A stress set of 91 harder videos: dry rubs, reversed order, skipped steps and tablet views. The ranking did not survive it, which says a single test set is not enough.",
    "Errors broken down by site, basin, camera and view, which showed that camera view moved the error most.",
  ],
  notes: [
    { heading: "Data", points: [
      "The benchmark holds about 4,400 core-step segments, each averaging 5.5 seconds.",
      "Videos came from a hospital, an international health program, a partner test site, in-house sessions and public sets.",
      "A catalog of about 6,500 videos and 2.6 million frames records source, site, basin, camera and view.",
      "A MediaPipe filter keeps only frames where the two hands are joined.",
    ] },
    { heading: "Findings", points: [
      "Naming a step was easier than locating it. At 33% overlap one step fell to between 0.22 and 0.37.",
      "On the harder videos the ranking turned over. The oldest version, last on the main set, was best or tied on four of six steps, and the newest was lowest on five.",
      "At calibrated thresholds, 82 to 87% of correct detections stayed while 1.2 to 3% of wrong ones got through, measured on the videos used for fitting.",
      "Frame error ran from 14.2% for phone views from below to 67.1% for older phones from above.",
    ] },
    { heading: "Training", points: [
      "Hard-example mining added about 144,000 frames in sixteen passes, capped per basin and per class.",
      "Lighting was evened out with CLAHE on the lightness channel, and the loss was weighted by class.",
      "The video model is MViT, pretrained on Kinetics-400 and unfrozen in four stages on about 12,300 clips.",
    ] },
  ],
  questions: [
    "Would the same number of random frames have helped as much as the hard ones did?",
    "Which training signal teaches a model where a step ends, and not only which step it is?",
    "How should a compliance score tell a hospital how sure it is?",
  ],
  tools: ["Python", "PyTorch", "TensorFlow", "scikit-learn", "OpenCV", "MediaPipe", "OpenVINO", "ffmpeg"],
  description: "Computer vision that names each step of a hand wash: a benchmark scored in time, calibration, hard-example mining and a video transformer.",
};
