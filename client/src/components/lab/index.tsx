import { labEntry } from "@shared/content/lab";
import type { ModelId } from "@shared/content/model";
import { AgentRun } from "./AgentRun";
import { BearingScope } from "./BearingScope";
import { BuckScope } from "./BuckScope";
import { DiscoveryRun } from "./DiscoveryRun";
import { DriftFinder } from "./DriftFinder";
import { MapMatch } from "./MapMatch";
import { ShipIt } from "./ShipIt";

/** One live model with its caption, for the lab and for the project pages that use the idea. */
export function Model({ id }: { id: ModelId }) {
  const caption = labEntry(id)!.caption;
  switch (id) {
    case "discovery":
      return <DiscoveryRun auto caption={caption} />;
    case "buck":
      return <BuckScope full caption={caption} />;
    case "drift":
      return <DriftFinder caption={caption} />;
    case "agent":
      return <AgentRun caption={caption} />;
    case "release":
      return <ShipIt caption={caption} />;
    case "matching":
      return <MapMatch caption={caption} />;
    case "bearing":
      return <BearingScope caption={caption} />;
  }
}
