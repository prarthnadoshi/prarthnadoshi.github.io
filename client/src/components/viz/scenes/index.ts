import type { Scene } from "../kit";
import { office } from "./office";
import { buck, pulsed, thyristor, vibration } from "./power";
import { actionbridge, documentAi, syncx, voice, workmate } from "./products";
import { conflation, ecocar, telematics } from "./roads";
import { act, capture, fields, pattern, roles, trial } from "./steps";
import { attendance, handHygiene, travel, vehicle } from "./vision";

/** The drawing of every project, by the last part of its address, and those of the six stages of ActionBridge. */
export const scenes: Record<string, Scene> = {
  actionbridge,
  "mindsyncx-platform": syncx,
  "voice-agent": voice,
  workmate,
  "document-ai": documentAi,
  "hand-hygiene-vision": handHygiene,
  "camera-attendance": attendance,
  "vision-platforms": vehicle,
  om365: office,
  "hospitality-crm": travel,
  "telematics-at-scale": telematics,
  "map-conflation": conflation,
  "autonomous-ev": ecocar,
  "multiphase-buck-converter": buck,
  "power-electronics": thyristor,
  "pulsed-power-supply": pulsed,
  "vibration-feature-library": vibration,
  "step-roles": roles,
  "step-capture": capture,
  "step-pattern": pattern,
  "step-fields": fields,
  "step-exam": trial,
  "step-act": act,
};
