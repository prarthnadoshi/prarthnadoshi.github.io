import type { Row, TextLink } from "./model";

export const aboutStory = {
  title: "From converters to language models",
  lead: "I started with circuits and now lead AI products. Every step added a layer to the way I work, and I still use all of them.",
  /** Told in the order it happened. `visual` is the project that moves beside a chapter. */
  chapters: [
    {
      title: "First, six thyristors",
      text: "My first job was to make six thyristors fire at the right moment. Fire too early into an empty capacitor and it pulls a surge out of the line that can end the bridge. So I learned early to measure before changing anything, to plan for the fault first and to write the test before switching on the power.",
      visual: "power-electronics",
    },
    {
      title: "Then a state’s worth of driving",
      text: "Virginia Tech took me from circuits to data. I led the team that designed driver assistance for an electric Cadillac. Then I joined the university’s transportation institute as a graduate research assistant, and engineered the data behind two IEEE papers.",
      visual: "telematics-at-scale",
    },
    {
      title: "Then a camera over a sink",
      text: "At Datakalp I taught models to watch people wash their hands. It sounds simple until you have to say when one step ends and the next begins, and be right about it in a hospital the model has never seen.",
      visual: "hand-hygiene-vision",
    },
    {
      title: "Now, agents that act",
      text: "I lead AI products at MindSyncX Labs and Cognisun, and I still like to know how things work inside. REA, my newest system, works out how a web application behaves, so that an AI agent can run it. The habits stayed the same. An agent that acts for people deserves the same respect as a converter on a live line.",
      visual: "rea",
    },
    {
      title: "Next, all of it together",
      text: "The research I want to do runs through every layer. Learned models would look after converters like the ones I started with, and agents would prove what they know before they act.",
      visual: "multiphase-buck-converter",
    },
  ],
};

export const howIWork: Row[] = [
  { name: "Let the test decide", text: "A change needs a number to beat. On SyncX, larger embeddings, smaller chunks, a reranker and a stricter prompt all sounded right, and the data turned all four down." },
  { name: "Keep safety out of the model", text: "Emergencies on a clinic’s line and changes to a customer’s account are handled in code, where a rule runs every time and can be tested." },
  { name: "Rehearse the risky day", text: "The HR platform’s cutover ran on a copy of production before it ran for real. Backups count only once they have been restored." },
  { name: "Write the reasons down", text: "Requirements, decisions and the options we turned down are kept where the next person will look for them." },
  { name: "Stay close enough to build", text: "I designed and built REA, wrote the face-attendance service, and run the CI, the infrastructure and the database move behind the CRM. It keeps my estimates realistic and my questions useful." },
];

/** Skills by area, for readers who scan for them. */
export const skills: Row[] = [
  { name: "Product and delivery", text: "Roadmaps, requirements and scoping, vendor evaluation, controlled experiments, risk and release management, human-in-the-loop approval, stakeholder management, agile delivery" },
  { name: "Generative AI", text: "LLM applications, retrieval-augmented generation (RAG), AI agents and tool use, reverse engineering of web APIs, LLM evaluation, guardrails, responsible AI, voice AI, local models" },
  { name: "Machine learning", text: "PyTorch, TensorFlow, scikit-learn, OpenCV, computer vision, video transformers, probability calibration, signal processing" },
  { name: "Data engineering", text: "Python, SQL, DuckDB, Dask, PyArrow, SLURM, PostgreSQL, MongoDB, OpenStreetMap and geospatial data" },
  { name: "Cloud and DevOps", text: "AWS, Azure, Docker, Kubernetes, CI/CD on GitLab and GitHub, monitoring, backup and disaster recovery" },
  { name: "Power and embedded", text: "DC-DC converters, digital control, thyristor phase control, IGBT gate drivers, dsPIC and ARM firmware in C, PCB design in Altium, MATLAB and Simulink, high-voltage testing" },
];

export const leadership: Row[] = [
  { name: "AI product teams", text: "Developers, designers, a QA engineer and a solution architect across eight products at MindSyncX Labs and Cognisun." },
  { name: "EcoCAR, Virginia Tech", text: "Led ten students in three workgroups, and helped teach autonomous-vehicle technology in the team’s 3-credit course." },
  { name: "Capstone team", text: "Led the student team from the first simulation to a working four-phase converter and second place at the project fair." },
  { name: "Code for Kids", text: "Volunteer mentor, teaching young learners to program while working my first job." },
  { name: "Developer Student Clubs", text: "Community lead for two years, organizing sessions on technical and soft skills." },
];

export const education = [
  { degree: "Master of Science in Computer Engineering", school: "Virginia Tech", place: "Blacksburg, Virginia", dates: "2022 to 2024", note: "GPA 3.96 of 4.00. Funded as a graduate research assistant, with 21 credits of research." },
  { degree: "Bachelor of Engineering in Power Electronics", school: "Vishwakarma Government Engineering College", place: "Gujarat, India", dates: "2017 to 2021", note: "CGPA 8.47 of 10. Capstone placed second at the project fair." },
];

export const certificates: TextLink[] = [
  { label: "Oracle Cloud Infrastructure Certified Generative AI Professional", href: "https://catalog-education.oracle.com/pls/certview/sharebadge?id=5BFAA551D106C13F799712CEBD80B4F99E65CF805CE4156445BF767C3C7478DA" },
  { label: "Oracle Cloud Infrastructure Certified Data Science Professional", href: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=E058D488FA5456A2BFBD677656A5EF022E5E548CD502F78EA486A547D4ECFDC0" },
  { label: "IBM Data Engineering Professional Certificate", href: "https://coursera.org/verify/professional-cert/9T8VSDSMPNHP" },
  { label: "IBM Data Warehouse Engineer Professional Certificate", href: "https://coursera.org/verify/professional-cert/HNHAS5T7JE8F" },
];
