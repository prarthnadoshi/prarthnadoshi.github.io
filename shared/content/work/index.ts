import type { Area, WorkStory } from "../model";
import { rea } from "./rea";
import { mindsyncxPlatform } from "./mindsyncx-platform";
import { voiceAgent } from "./voice-agent";
import { workmate } from "./workmate";
import { telematicsAtScale } from "./telematics-at-scale";
import { mapConflation } from "./map-conflation";
import { multiphaseBuckConverter } from "./multiphase-buck-converter";
import { vibrationFeatureLibrary } from "./vibration-feature-library";
import { powerElectronics } from "./power-electronics";
import { handHygieneVision } from "./hand-hygiene-vision";
import { documentAi } from "./document-ai";
import { cameraAttendance } from "./camera-attendance";
import { visionPlatforms } from "./vision-platforms";
import { om365Hrms } from "./om365-hrms";
import { hospitalityCrm } from "./hospitality-crm";
import { autonomousEv } from "./autonomous-ev";
import { pulsedPowerSupply } from "./pulsed-power-supply";

/**
 * Every project, in the order the Projects page lists them and the previous and next links follow: field by field, from
 * the latest to the first.
 */
export const work: WorkStory[] = [
  rea,
  mindsyncxPlatform,
  workmate,
  voiceAgent,
  om365Hrms,
  hospitalityCrm,
  documentAi,
  cameraAttendance,
  visionPlatforms,
  handHygieneVision,
  vibrationFeatureLibrary,
  telematicsAtScale,
  mapConflation,
  autonomousEv,
  powerElectronics,
  pulsedPowerSupply,
  multiphaseBuckConverter,
];

/** The words at the top of the Projects page. */
export const workWords = {
  title: "Engineering & Product Work",
  intro:
    "Every project from industrial 1,200 V power electronics and 59-billion-point telematics pipelines to production RAG assistants and verifiable web agents. Each page focuses on the decision-making and engineering behind the result.",
  filter: "Filter by tool, domain, or title",
};

/** The words at the end of the Projects page, above the button that starts an email. */
export const invitation = {
  lead: "Have a thoughtful problem?",
  title: ["Let’s make something", "worth trusting."],
  button: "Email Prarthana",
};

/** The fields on the Projects page, from the latest to the first: the word on its filter button, and a line about the work in it. */
export const areaIntros: { area: Area; short: string; text: string }[] = [
  { area: "ai", short: "AI Products", text: "Assistants, voice agents and business platforms that I take from the first requirement to release." },
  { area: "ml", short: "ML & Vision", text: "Models for video and machine signals, with the benchmarks that decide which of them to trust." },
  { area: "data", short: "Vehicles & Data", text: "Billions of GPS points, two road maps to join, and driver assistance for an electric car." },
  { area: "power", short: "Power", text: "Converters, gate drivers and control firmware, from the simulation model to the bench." },
];

export const workBySlug = (slug: string) => work.find((w) => w.slug === slug);

/** The part of a title before the colon ("SyncX"), and the part after it with a capital, unless it opens with a name like "dsPIC". */
export function splitTitle(title: string): [name: string, rest: string] {
  const at = title.indexOf(": ");
  if (at < 0) return [title, ""];
  const rest = title.slice(at + 2);
  return [title.slice(0, at), /^[a-z]+[A-Z]/.test(rest) ? rest : rest.charAt(0).toUpperCase() + rest.slice(1)];
}
