import { postHeads } from "../blogs";
import type { Post, PostBody } from "../model";
import { converterAge } from "./can-a-model-hear-a-converter-age";
import { pointsToTrips } from "./from-gps-points-to-whole-trips";
import { ninetyPercentConfidence } from "./what-90-percent-confidence-means";
import { agentHasToProve } from "./what-an-ai-agent-has-to-prove";
import { ragAnswerIsWrong } from "./when-a-rag-answer-is-wrong";
import { eightHundredVolts } from "./why-ai-data-centers-move-to-800-volts";
import { interleaveABuck } from "./why-interleave-a-buck-converter";

const bodies: Record<string, PostBody> = {
  "what-an-ai-agent-has-to-prove": agentHasToProve,
  "from-gps-points-to-whole-trips": pointsToTrips,
  "why-interleave-a-buck-converter": interleaveABuck,
  "when-a-rag-answer-is-wrong": ragAnswerIsWrong,
  "what-90-percent-confidence-means": ninetyPercentConfidence,
  "why-ai-data-centers-move-to-800-volts": eightHundredVolts,
  "can-a-model-hear-a-converter-age": converterAge,
};

/** Every post with its text, in the order of the list. */
export const posts: Post[] = postHeads.map((h) => ({ ...h, ...bodies[h.slug] }));

export const postBySlug = (slug: string) => posts.find((p) => p.slug === slug);
