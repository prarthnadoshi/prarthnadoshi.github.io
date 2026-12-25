import { toast } from "@/hooks/use-toast";

/** Copy text to the clipboard and confirm with a toast. Returns true when the copy worked. */
export async function copyText(text: string, done = "Copied") {
  try {
    await navigator.clipboard.writeText(text);
    toast({ title: done });
    return true;
  } catch {
    toast({ title: "Copy did not work", description: "Your browser blocked the clipboard. Select the text and copy it instead." });
    return false;
  }
}
