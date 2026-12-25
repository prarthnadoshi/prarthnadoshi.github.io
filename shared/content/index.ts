/**
 * The site's content. Every page, the head tags, the sitemap, llms.txt and the audits read it from here; pages import
 * the single files they need, so a page downloads only its own words.
 */
export * from "./model";
export * from "./diagram-types";
export { person, documents } from "./person";
export { menu, overview, tracks } from "./menu";
export { footer, projectCount } from "./footer";
export { hero, practice, selected, career } from "./home";
export { apartWords } from "./apart-words";
export { visuals } from "./visuals";
export { work, workBySlug, areaIntros, splitTitle, workWords } from "./work";
export { roles, roleBySlug, roleDates } from "./roles";
export { papers } from "./papers";
export { researchIntro, publishedWork, openProblems, direction, questions } from "./research";
export { about } from "./about";
export { education } from "./education";
export { labIntro, labEntries, labEntry } from "./lab";
export { blogs, postHeads } from "./blogs";
export { posts, postBySlug } from "./posts";
export { dossier, glance, achievements, matrix } from "./dossier";
export { diagramSpecs, diagramSpecById } from "./diagrams";
export { diagramLayouts } from "./diagrams/layouts";
