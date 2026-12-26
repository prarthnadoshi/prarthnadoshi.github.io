import type { WorkStory } from "../model";

const lead = "HAigenie is a computer-vision system that analyzes hand-washing videos and identifies individual steps of a prescribed hand-hygiene protocol.";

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
    lead,
    "The system uses a combination of frame-level classification and temporal modeling to determine which step is taking place and when it begins and ends.",
    "As a Data Scientist at Datakalp, I worked on the inference pipeline, model benchmarking, confidence calibration, and research into alternative architectures. I also built a temporal evaluation framework that allowed different model versions to be compared using the timing of detected steps rather than frame-level accuracy alone.",
    "The benchmark covered approximately 780 labeled videos and 6,600 annotated segments. It helped identify the strongest model version, revealed weaknesses across camera views, and provided a consistent method for evaluating future changes.",
  ],
  page: {
    facts: [
      { name: "Organization", text: "Datakalp." },
      {
        name: "My role",
        text: "Data Scientist, responsible for inference pipeline development, benchmark design, confidence calibration, and model research.",
      },
      { name: "Team", text: "Data science team and three annotators." },
      { name: "Timeline", text: "September 2024 to July 2025." },
      { name: "Status", text: "Model research supporting a product in use." },
      { name: "Technologies", text: "Python, PyTorch, TensorFlow, scikit-learn, OpenCV, MediaPipe, OpenVINO, and FFmpeg." },
    ],
    sections: {
      problem: [
        {
          kind: "text",
          text: [
            "Hand hygiene protocols require healthcare staff to follow a defined sequence of rubbing steps.",
            "A single frame may look similar across multiple steps, making it difficult for a model to identify the exact action taking place. More importantly, a model that classifies individual frames reasonably well may still get the boundaries of an action wrong.",
            "For a compliance system, recognizing the correct step is only part of the problem. It also needs to determine when that step started, when it ended, and how long it was performed.",
            "We needed a benchmark that evaluated the complete temporal sequence rather than treating each frame as an independent prediction.",
          ],
        },
      ],
      results: [
        {
          kind: "results",
          results: [
            { before: "Approximately", value: "780", label: "Labeled videos", evidence: ["E-DK-018", "E-DK-023", "E-DK-028"] },
            { before: "Approximately", value: "6,600", label: "Annotated segments" },
            { value: "4", label: "Model versions compared" },
            { value: "0.86", label: "Best step-level F1", evidence: ["E-DK-028", "E-DK-029", "E-DK-018"] },
            { value: "6", label: "Thresholds before calibration" },
            { value: "1", label: "Shared threshold after calibration", evidence: ["E-DK-035", "E-DK-038"] },
          ],
        },
        {
          kind: "text",
          text: [
            "At 10% temporal overlap, the selected model scored between 0.79 and 0.86 on five steps and 0.67 on the sixth, ranking first overall on the main benchmark.",
            "The benchmark also showed why one overall score is insufficient: the ranking changed when the system was evaluated on harder videos.",
          ],
        },
      ],
      work: [
        {
          kind: "parts",
          numbered: true,
          parts: [
            {
              title: "A benchmark that evaluates timing, not just classification",
              text: [
                "I developed an evaluation pipeline that compares predicted step intervals with human-annotated intervals.",
                "A detection counts as correct when it overlaps the labeled interval by the specified proportion. We evaluated multiple overlap thresholds, from 10% to 51%.",
                "Overlap was measured relative to the longer of the predicted and labeled intervals. This penalizes both missing part of a step and incorrectly extending a detection beyond its actual duration.",
                "The benchmark reports precision, recall, and F1 separately for every step and model version.",
              ],
            },
            {
              title: "Calibrating confidence across six steps",
              text: [
                "The original models produced different probability distributions for different hand-rubbing steps.",
                "A score of 0.6 did not necessarily represent the same confidence across all six classes. This meant each step required its own manually selected threshold.",
                "I developed a weighted logistic-regression calibration model for each step, mapping the raw model scores onto a more comparable scale.",
                "After calibration, one threshold of 0.5 could be used across all six steps instead of six independently tuned thresholds.",
                "On a fifth of the segments held out from calibration, F1 stayed within 0.01 of the individually tuned result for every step.",
              ],
            },
            {
              title: "Combining frame classification with temporal modeling",
              text: [
                "The main inference pipeline uses a two-stage design.",
                "MobileNetV2 classifies individual frames, generating scores for the different protocol steps. A GRU then reads sequences of 30 frame-score observations to identify the step taking place over time.",
                "A motion gate skips sections where there is no meaningful movement, reducing unnecessary processing.",
                "This separates visual recognition from temporal interpretation and allows the components to be evaluated independently.",
              ],
            },
            {
              title: "Learning from difficult examples",
              text: [
                "I developed a hard-example mining loop that worked through a pool of approximately 1.5 million frames.",
                "It identified frames where the model was both uncertain and incorrect, then incorporated selected examples into additional training passes.",
                "The process added approximately 144,000 frames over 16 chunks, with limits applied per basin and per class.",
                "Accuracy on a 623,000-frame test set from other sites increased from 67.4% to 70.1%.",
              ],
            },
            {
              title: "Investigating motion-based recognition with a video transformer",
              text: [
                "I also evaluated a video-transformer approach to determine whether temporal visual information could distinguish steps that look similar in individual frames.",
                "An MViT model pretrained on Kinetics-400 was fine-tuned in four stages using approximately 12,300 clips.",
                "It achieved 84.6% accuracy on 16-frame clips cut at labeled step boundaries.",
                "This was a separate research experiment, not a replacement for the primary two-stage detection pipeline.",
              ],
            },
          ],
        },
      ],
      architecture: [
        { kind: "text", text: ["The main pipeline follows six stages:"] },
        { kind: "diagram", diagram: "hand-hygiene-vision" },
      ],
      evaluation: [
        {
          kind: "text",
          text: [
            "Four model versions were evaluated on the same videos at four overlap thresholds, with thresholds swept separately for each step.",
            "A separate stress set of 91 difficult videos included dry rubs, reversed sequences, skipped steps, and tablet views.",
            "The ranking of model versions did not hold on this harder set. The oldest model, despite performing worst on the main set, was best or tied on four of the six steps in the stress set. The newest model ranked lowest on five.",
            "This reinforced an important result: a model selected using one benchmark may not be the best model under different recording conditions.",
          ],
        },
      ],
      decisions: [
        {
          kind: "table",
          heads: ["Decision", "Alternative", "Reason"],
          rows: [
            ["Temporal overlap scoring", "Counting detected steps", "A correct count can still contain incorrectly timed detections."],
            ["Calibrated probabilities", "Six manually selected thresholds", "Produces comparable scores and simplifies deployment."],
            [
              "Custom hard-example loop",
              "Existing active-learning library",
              "The available implementation did not converge on the frame data and exceeded practical memory constraints.",
            ],
            ["Site-based evaluation split", "Random frame-level split", "Better measures performance on unfamiliar recording environments."],
          ],
        },
      ],
      security: [
        {
          kind: "text",
          text: [
            "In a compliance system the costly error is a wrong verdict. The controls therefore sit in the data, the scoring and the comparison.",
          ],
        },
        {
          kind: "parts",
          parts: [
            {
              title: "Testing generalization across sites",
              text: [
                "A major source of error was camera and recording conditions.",
                "I split the dataset by site so that test performance would reflect unfamiliar basins, cameras, rooms, and viewpoints rather than images captured under conditions already encountered during training.",
                "Breaking down errors by site, basin, camera, and view revealed substantial variation between recording setups.",
                "Frame error ranged from 14.2% for phone footage recorded from below to 67.1% for older phones recording from above.",
                "This demonstrated that the recording viewpoint could matter more than the model version itself.",
              ],
              wide: true,
            },
            {
              title: "Checking the scorer",
              text: [
                "The scoring implementation was itself validated against 90 synthetic cases with known hits, misses, and false alarms.",
              ],
            },
            {
              title: "The same conditions for every version",
              text: [
                "The inference pipeline and evaluation framework were designed to allow different model versions to be compared under the same conditions.",
              ],
            },
          ],
        },
      ],
      next: [
        {
          kind: "text",
          text: [
            "The model research supports a product in use, and the results point in two directions.",
          ],
        },
        {
          kind: "parts",
          parts: [
            {
              title: "More footage from above",
              text: [
                "Errors were highest where older phones recorded from above the basin. Labeled video from those positions could help more than another model version.",
              ],
            },
            {
              title: "A test on full videos",
              text: [
                "The video transformer works on movement instead of single frames. The next test would be to run it beside the two-stage detector on recordings of a whole wash.",
              ],
            },
          ],
        },
      ],
    },
  },
  tools: ["Python", "PyTorch", "TensorFlow", "scikit-learn", "OpenCV", "MediaPipe", "OpenVINO", "FFmpeg"],
  description: "Computer vision that names each step of a hand wash: a benchmark scored in time, calibration, hard-example mining and a video transformer.",
};
