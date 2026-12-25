import type { Scene } from "../kit";
import { buck, pulsed, thyristor, vibration } from "./power";
import { documentAi, rea, syncx, voice, workmate } from "./products";
import { conflation, ecocar, telematics } from "./roads";
import { attendance, handHygiene, hr, travel, vehicle } from "./vision";

/** The drawing of every project, by the last part of its address. */
export const scenes: Record<string, Scene> = {
  rea,
  "mindsyncx-platform": syncx,
  "voice-agent": voice,
  workmate,
  "document-ai": documentAi,
  "hand-hygiene-vision": handHygiene,
  "camera-attendance": attendance,
  "vision-platforms": vehicle,
  "om365-hrms": hr,
  "hospitality-crm": travel,
  "telematics-at-scale": telematics,
  "map-conflation": conflation,
  "autonomous-ev": ecocar,
  "multiphase-buck-converter": buck,
  "power-electronics": thyristor,
  "pulsed-power-supply": pulsed,
  "vibration-feature-library": vibration,
};
