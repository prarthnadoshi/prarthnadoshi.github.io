/**
 * The site's content. Every page, the head tags, the sitemap, llms.txt and the audits read it from here; pages import
 * the single files they need, so a page downloads only its own words.
 */
export * from "./model";
export * from "./diagram-types";
export { person, documents } from "./person";
export { hero, intro, reaHome, circuit, trendsIntro, trends, fields, contact } from "./home";
export { apartWords } from "./apart-words";
export { visuals } from "./visuals";
export { work, workBySlug, areaIntros, splitTitle } from "./work";
export { roles, roleBySlug, roleDates } from "./roles";
export { papers } from "./papers";
export { researchIntro, questions, methods, teaching } from "./research";
export { aboutStory, howIWork, skills, leadership, education, certificates } from "./about";
export { labIntro, labEntries, labEntry } from "./lab";
export { resume } from "./resume";
export { diagramSpecs, diagramSpecById } from "./diagrams";
export { diagramLayouts } from "./diagrams/layouts";
