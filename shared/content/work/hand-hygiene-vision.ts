import type { WorkStory } from "../model";

export const handHygieneVision: WorkStory = {
  slug: "hand-hygiene-vision",
  title: "HAigenie: step-level computer vision for hand-hygiene compliance",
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
  result: "Video-based hand hygiene monitoring using deep learning and temporal activity recognition.",
  brief: [
    "A video-based system that identifies individual hand-washing steps and measures their timing, not just whether a wash occurred.",
    "Developed and evaluated computer-vision methods for recognizing individual steps in hand-hygiene videos.",
    "Worked on the inference pipeline, temporal evaluation, confidence calibration and alternative model architectures.",
    "Built a benchmark covering approximately 780 videos and 6,600 annotated segments.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Datakalp" },
      { name: "My role", text: "Data Scientist, inference pipeline, benchmarking, calibration and model research" },
      { name: "Team", text: "Data science team and three annotators" },
      { name: "Timeline", text: "September 2024 to July 2025" },
      { name: "Status", text: "Research supporting a product in use" },
      { name: "Technologies", text: "Python, PyTorch, TensorFlow, scikit-learn, OpenCV, MediaPipe, OpenVINO, FFmpeg" },
    ],
    sections: {
      problem: [
        { kind: "text", text: [[
            "Different hand-rubbing steps can look similar in individual frames.",
            "Frame-level accuracy does not show whether a model identifies the correct start and end of each step.",
            "A compliance system needs reliable timing and duration, not simply a predicted step label.",
        ]] },
      ],
      results: [
        { kind: "text", text: [[
            "Evaluated **4 model versions** across approximately **780 labeled videos**.",
            "Best step-level F1 reached **0.86** at 10% temporal overlap.",
            "Reduced six manually tuned thresholds to **one shared threshold of 0.5** through probability calibration.",
            "Held-out F1 stayed within **0.01** of the individually tuned result for every step.",
            "Hard-example mining improved frame accuracy on a cross-site test set from **67.4% to 70.1%**.",
            "A separate video-transformer experiment achieved **84.6% accuracy** on 16-frame clips.",
        ]] },
      ],
      work: [
        { kind: "text", text: [[
            "Built a temporal evaluation framework that compares predicted and annotated step intervals using overlap-based precision, recall and F1.",
            "Combined MobileNetV2 frame classification with a GRU that interprets sequences of 30 frame-score observations.",
            "Applied weighted logistic-regression calibration separately to each step to make confidence scores comparable.",
            "Developed a hard-example mining pipeline that searched approximately 1.5 million frames and added selected difficult examples to training.",
            "Fine-tuned an MViT video transformer on approximately 12,300 clips as a separate research experiment.",
        ]] },
      ],
      architecture: [
        { kind: "diagram", diagram: "hand-hygiene-vision" },
      ],
      evaluation: [
        { kind: "text", text: [[
            "Compared four model versions on the same videos and multiple temporal-overlap thresholds.",
            "Created a stress set of 91 difficult videos covering reversed sequences, skipped steps and unusual camera views.",
            "Evaluated performance by site, basin, camera and viewpoint rather than relying only on random frame splits.",
            "Validated the scoring implementation against 90 synthetic examples with known hits, misses and false alarms.",
        ]] },
      ],
      decisions: [
        { kind: "text", text: [[
            "Used temporal overlap scoring instead of counting recognized steps.",
            "Selected calibration to replace six independent confidence thresholds with one shared threshold.",
            "Used site-based evaluation splits to measure generalization to unfamiliar environments.",
            "Built a custom hard-example mining loop because available alternatives did not fit the data and memory constraints.",
        ]] },
      ],
      security: [
        { kind: "text", text: [[
            "Kept training and evaluation splits separated by site to reduce the risk of overstating generalization.",
            "Measured performance across different camera positions and recording conditions.",
            "Used fixed evaluation conditions to compare model versions fairly.",
            "Validated the scorer independently against synthetic cases.",
        ]] },
      ],
    },
  },
  tools: ["Python", "PyTorch", "TensorFlow", "scikit-learn", "OpenCV", "MediaPipe", "OpenVINO", "FFmpeg"],
  description: "Computer vision that names each step of a hand wash: a benchmark scored in time, calibration, hard-example mining and a video transformer.",
};
