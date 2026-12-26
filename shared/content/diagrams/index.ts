import type { DiagramSpec } from "../diagram-types";
import actionbridge from "./actionbridge";
import voiceAgent from "./voice-agent";
import workmate from "./workmate";
import om365 from "./om365";
import hospitalityCrm from "./hospitality-crm";
import mindsyncxPlatform from "./mindsyncx-platform";
import cameraAttendance from "./camera-attendance";
import visionPlatforms from "./vision-platforms";
import documentAi from "./document-ai";
import vibrationFeatureLibrary from "./vibration-feature-library";
import telematicsAtScale from "./telematics-at-scale";
import mapConflation from "./map-conflation";
import handHygieneVision from "./hand-hygiene-vision";
import autonomousEv from "./autonomous-ev";
import powerElectronics from "./power-electronics";
import multiphaseBuckConverter from "./multiphase-buck-converter";
import pulsedPowerSupply from "./pulsed-power-supply";

/**
 * Every diagram spec. Layouts are computed from these by `npm run diagrams` and stored beside them as
 * <id>.layout.json; `layouts.ts` pairs each spec with its layout for the client.
 */
export const diagramSpecs: DiagramSpec[] = [
  actionbridge,
  voiceAgent,
  workmate,
  om365,
  hospitalityCrm,
  mindsyncxPlatform,
  cameraAttendance,
  visionPlatforms,
  documentAi,
  vibrationFeatureLibrary,
  telematicsAtScale,
  mapConflation,
  handHygieneVision,
  autonomousEv,
  powerElectronics,
  multiphaseBuckConverter,
  pulsedPowerSupply,
];

export const diagramSpecById = (id: string) => diagramSpecs.find((d) => d.id === id);
