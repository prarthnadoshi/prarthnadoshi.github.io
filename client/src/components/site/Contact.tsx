import { Mail } from "lucide-react";
import { contact } from "@shared/content/home";
import type { TextLink } from "@shared/content/model";
import { documents, person } from "@shared/content/person";
import { Button } from "@/components/ui/button";
import { Ending } from "./Ending";

const ways: TextLink[] = [...person.links, { label: "Résumé", href: documents.resume.href }, { label: "Academic CV", href: documents.cv.href }];

/** What I like to talk about, and the ways to write to me. A page that leads on to others names them instead. */
export function Contact({ links = ways }: { links?: TextLink[] }) {
  return (
    <Ending id="contact" title={contact.title} accent={contact.accent} text={contact.text} links={links}>
      <Button asChild variant="light">
        <a href={`mailto:${person.email}`}>
          <Mail aria-hidden="true" />
          {contact.button}
        </a>
      </Button>
    </Ending>
  );
}
