import type { SiteTool } from "../lab/site";
import { labEntries } from "./lab";
import { areaNames, type Area } from "./model";
import { documents } from "./person";
import { work } from "./work";

/** What the site calls the value in an address. */
export const valueNames = { work: "project", experience: "role", assets: "file", images: "picture", fonts: "font" };

const areaWords: Record<Area, string> = {
  power: "power converter converters hardware firmware driver motor embedded circuit",
  ml: "machine learning vision camera signal model training",
  data: "vehicle vehicles data road roads driving gps transport car",
  ai: "ai agent agents assistant assistants llm generative chatbot rag product",
};

const pages = [
  { value: "/", label: "Overview", words: "overview home start introduction" },
  { value: "/work/actionbridge", label: "ActionBridge", words: "reverse engineering rea" },
  { value: "/work", label: "Projects", words: "projects all everything work" },
  { value: "/dossier#experience", label: "Experience", words: "experience jobs roles career history" },
  { value: "/research", label: "Lab & research", words: "lab models demos research papers publications phd questions" },
  { value: "/blogs", label: "Blogs", words: "blogs blog posts articles writing" },
  { value: "/dossier", label: "Dossier", words: "dossier resume degrees education skills" },
  { value: "/about", label: "About", words: "about story background person biography certificates certifications leadership community" },
];

/** Everything an agent may do on this site. The panel, the ask box and WebMCP all read this one list. */
export const siteTools: SiteTool[] = [
  {
    name: "open_page",
    title: "Open a page",
    description: "Opens one of the main pages of this portfolio.",
    verbs: "open go take visit read page",
    input: { name: "page", description: "Address of the page", ask: "Which page?", options: pages },
    effect: "modifies",
  },
  {
    name: "open_project",
    title: "Open a project",
    description: "Opens the page of one project, with its result, technical details, decisions and tests.",
    verbs: "open show read explain tell project test build built",
    input: { name: "project", description: "Name of the project in its address", ask: "Which project?", options: work.map((p) => ({ value: p.slug, label: p.title.split(":")[0], words: [p.title, ...p.topics, ...p.tools].join(" ") })) },
    effect: "modifies",
  },
  {
    name: "show_projects",
    title: "Show the projects of one field",
    description: "Goes to the projects of one field: AI products, power electronics, machine learning, or vehicles and data.",
    verbs: "show list see projects work field",
    input: { name: "field", description: "The field of work", ask: "Which field?", options: (["ai", "ml", "data", "power"] as const).map((a) => ({ value: a, label: areaNames[a], words: areaWords[a] })) },
    effect: "modifies",
  },
  {
    name: "open_model",
    title: "Open a live model",
    description: "Opens one of the interactive models in the lab.",
    verbs: "open try play run model demo",
    input: { name: "model", description: "Name of the model in its address", ask: "Which model?", options: labEntries.map((e) => ({ value: e.id, label: e.title, words: [e.id, ...e.usedIn.map((u) => u.label)].join(" ") })) },
    effect: "modifies",
  },
  {
    name: "get_document",
    title: "Open a document",
    description: "Opens the résumé or the academic CV as a PDF.",
    verbs: "download get open send print pdf document",
    input: {
      name: "document",
      description: "Which document",
      ask: "Which document?",
      options: [
        { value: "resume", label: "Résumé, AI/ML project manager", words: "resume manager one page" },
        { value: "power", label: "Résumé, power electronics and AI", words: "resume hardware embedded" },
        { value: "cv", label: "Academic CV", words: "academic cv curriculum professor publications" },
      ],
    },
    effect: "modifies",
  },
  {
    name: "switch_theme",
    title: "Switch between light and dark",
    description: "Changes the colors of the site to light or dark.",
    verbs: "switch make turn change theme color colors",
    input: {
      name: "theme",
      description: "light or dark",
      ask: "Which one?",
      options: [
        { value: "dark", label: "Dark", words: "dark night black" },
        { value: "light", label: "Light", words: "light bright white day" },
      ],
    },
    effect: "modifies",
  },
  { name: "copy_email", title: "Copy the email address", description: "Copies the email address of Prarthana Doshi, for questions about work or research.", verbs: "email mail contact write reach address copy hire talk", effect: "none" },
  {
    name: "find",
    title: "Search the site",
    description: "Finds projects, papers, roles and live models by any words, and returns their titles, addresses and results.",
    verbs: "find search look",
    input: { name: "words", description: "Words to look for, such as a tool, a company or a field", ask: "What should it look for?" },
    effect: "none",
  },
];

/** The file each document option stands for. */
export const documentFiles = { resume: documents.resume.href, power: documents.power.href, cv: documents.cv.href } as Record<string, string>;
