import { Github, Linkedin, type LucideIcon } from "lucide-react";
import { person } from "@shared/content/person";

const icons: Record<string, LucideIcon> = { LinkedIn: Linkedin, GitHub: Github };

/** The LinkedIn and GitHub profiles, each with its icon. */
export const socialLinks = person.links.map((l) => ({ ...l, Icon: icons[l.label] }));
