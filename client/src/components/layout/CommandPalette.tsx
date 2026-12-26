import { useRef } from "react";
import { Command } from "cmdk";
import { BookOpen, Briefcase, Download, FileText, FlaskConical, Mail, Moon, PenLine, ScanEye, Search, Waves } from "lucide-react";
import { apartWords } from "@shared/content/apart-words";
import { blogs, postHeads } from "@shared/content/blogs";
import { labEntries } from "@shared/content/lab";
import { menu, overview } from "@shared/content/menu";
import { papers } from "@shared/content/papers";
import { documents, person } from "@shared/content/person";
import { roles } from "@shared/content/roles";
import { work } from "@shared/content/work";
import { usePrefs } from "@/app/providers";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { copyText } from "@/lib/copy";
import { holds } from "@/lib/match";
import { navigateTo } from "@/lib/nav";

const pages = [overview, ...menu, { href: "/work/actionbridge", label: "ActionBridge" }, { href: "/dossier#experience", label: "Experience" }];

/** What else a page is looked for by. */
const also: Record<string, string[]> = {
  "/": ["home"],
  "/work/actionbridge": ["rea"],
  "/research": ["papers", "publications", "PhD", "questions", "demos"],
  "/dossier": ["resume", "CV", "education", "skills"],
  "/about": ["certifications", "certificates", "leadership", "community"],
};

/** A result holds every word typed, in its name or its keywords. Matches in the name come first. */
const match = (value: string, search: string, keywords: string[] = []) => (holds(value, search) ? 1 : holds([value, ...keywords].join(" "), search) ? 0.5 : 0);

/** Loaded on first open (Layout owns the Ctrl K shortcut), so cmdk and the full content stay out of the main bundle. */
export default function CommandPalette({ open, onOpenChange, onSeePage }: { open: boolean; onOpenChange: (o: boolean) => void; onSeePage: () => void }) {
  const { toggleTheme, motion, setMotion } = usePrefs();
  // Focus goes back to whatever opened the dialog. The chosen action runs once the dialog has closed, and navigation
  // keeps the focus it sets on its target.
  const opener = useRef<Element | null>(null);
  const pending = useRef<{ fn: () => void; keepFocus: boolean } | null>(null);
  const run = (fn: () => void, keepFocus = false) => {
    pending.current = { fn, keepFocus };
    onOpenChange(false);
  };
  const go = (href: string) => run(() => navigateTo(href), true);

  const item =
    "flex min-h-[2.75rem] cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-[1rem] text-ink aria-selected:bg-accent-soft [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0 [&_svg]:text-quiet";
  const group = "px-1 py-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-small [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-quiet";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-xl gap-0 overflow-hidden p-0"
        onOpenAutoFocus={() => {
          opener.current = document.activeElement;
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          const action = pending.current;
          pending.current = null;
          if (!action?.keepFocus && opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
          action?.fn();
        }}
      >
        <DialogTitle className="sr-only">Search the site</DialogTitle>
        <DialogDescription className="sr-only">Type to find a page, a project, a paper or an action. Use the arrow keys to move and Enter to open.</DialogDescription>
        {/* No autoFocus on the field: the dialog focuses it, after noting where focus came from. */}
        <Command label="Search the site" filter={match} className="flex flex-col">
          <div className="flex items-center gap-3 border-b border-rule pl-4 pr-14">
            <Search className="h-5 w-5 text-quiet" aria-hidden="true" />
            <Command.Input placeholder="Find a project, a paper or a tool" className="h-14 w-full bg-transparent text-[1.0625rem] text-ink outline-none placeholder:text-quiet" />
          </div>
          <Command.List className="max-h-[60vh] overflow-y-auto overscroll-contain p-2">
            <Command.Empty className="px-3 py-6 text-quiet">Nothing matches. Try a tool, a company or a field, such as “converter”.</Command.Empty>
            <Command.Group heading="Pages" className={group}>
              {pages.map((s) => (
                <Command.Item key={s.href} value={`page ${s.label}`} keywords={also[s.href]} onSelect={() => go(s.href)} className={item}>
                  <FileText aria-hidden="true" />
                  {s.label}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Projects" className={group}>
              {work.map((p) => (
                <Command.Item key={p.slug} value={`project ${p.title}`} keywords={[p.org, p.result, ...p.topics, ...p.tools]} onSelect={() => go(`/work/${p.slug}`)} className={item}>
                  <FileText aria-hidden="true" />
                  {p.title}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Live models" className={group}>
              {labEntries.map((e) => (
                <Command.Item key={e.id} value={`model ${e.title}`} keywords={[...e.text, e.method, ...e.usedIn.map((u) => u.label)]} onSelect={() => go(`/research#${e.id}`)} className={item}>
                  <FlaskConical aria-hidden="true" />
                  {e.title}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading={blogs.title} className={group}>
              {postHeads.map((p) => (
                <Command.Item key={p.slug} value={`post ${p.title}`} keywords={[p.field, p.summary, p.description]} onSelect={() => go(`/blogs/${p.slug}`)} className={item}>
                  <PenLine aria-hidden="true" />
                  <span className="line-clamp-2">{p.title}</span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Papers" className={group}>
              {papers.map((p) => (
                <Command.Item key={p.id} value={`paper ${p.title}`} keywords={[p.venue, p.method, p.mine]} onSelect={() => go(`/research#${p.id}`)} className={item}>
                  <BookOpen aria-hidden="true" />
                  <span className="line-clamp-2">{p.title}</span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Experience" className={group}>
              {roles.map((r) => (
                <Command.Item key={r.slug} value={`role ${r.title} ${r.org}`} keywords={r.skills} onSelect={() => go(`/experience/${r.slug}`)} className={item}>
                  <Briefcase aria-hidden="true" />
                  {r.titleShort ?? r.title}, {r.orgShort}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Actions" className={group}>
              {Object.values(documents).map((d) => (
                <Command.Item key={d.href} value={`download ${d.label}`} onSelect={() => run(() => window.open(d.href, "_blank"))} className={item}>
                  <Download aria-hidden="true" />
                  {d.label}
                </Command.Item>
              ))}
              <Command.Item value={apartWords.open} keywords={["layers", "ActionBridge", "rea", "actions", "agent", "take this page apart"]} onSelect={() => run(onSeePage)} className={item}>
                <ScanEye aria-hidden="true" />
                {apartWords.open}
              </Command.Item>
              <Command.Item value="copy email address" keywords={["contact", "write", "mail"]} onSelect={() => run(() => copyText(person.email, "Email address copied"))} className={item}>
                <Mail aria-hidden="true" />
                Copy email address
              </Command.Item>
              <Command.Item value="switch theme dark light" onSelect={() => run(toggleTheme)} className={item}>
                <Moon aria-hidden="true" />
                Switch theme
              </Command.Item>
              <Command.Item value="turn animations on off motion" onSelect={() => run(() => setMotion(!motion))} className={item}>
                <Waves aria-hidden="true" />
                {motion ? "Turn animations off" : "Turn animations on"}
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
