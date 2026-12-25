import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The theme's own font sizes (fontSize in tailwind.config.ts). Unregistered, tailwind-merge reads text-small as a color
// and drops it when a text color such as text-quiet follows.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["display", "h1", "h2", "title", "h3", "lead", "small", "reading"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "1 request", "2 requests", "3 addresses". */
export const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : one.endsWith("s") ? "es" : "s"}`;
