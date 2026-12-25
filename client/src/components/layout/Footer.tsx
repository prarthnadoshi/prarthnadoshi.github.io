import { person } from "@shared/content/person";
import { AppLink } from "@/lib/nav";
import { mainNav } from "./Header";
import { MotionSwitch } from "./MotionSwitch";

const link = "inline-flex min-h-[2.25rem] items-center text-ink decoration-accent decoration-2 underline-offset-4 hover:underline";

export function Footer() {
  return (
    <footer className="site-chrome bg-bench">
      <div className="mx-auto grid max-w-page gap-x-16 gap-y-8 px-5 py-12 md:grid-cols-[1fr_auto_auto] md:px-8 md:py-14">
        <div className="max-w-md">
          <p className="text-h3 font-semibold">{person.name}</p>
          <p className="mt-2 text-quiet">
            {person.headline}, {person.location.split(",")[0]}, India.
          </p>
          <p className="mt-4">
            <AppLink href={`mailto:${person.email}`} className="link font-medium">
              {person.email}
            </AppLink>
          </p>
          <MotionSwitch className="mt-5" />
        </div>
        <nav aria-label="Pages">
          <ul className="grid grid-cols-2 gap-x-8 md:block">
            {mainNav.map((n) => (
              <li key={n.href}>
                <AppLink href={n.href} className={link}>
                  {n.label}
                </AppLink>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Profiles">
          <ul className="grid grid-cols-2 gap-x-8 md:block">
            {person.links.map((l) => (
              <li key={l.href}>
                <AppLink href={l.href} className={link}>
                  {l.label}
                </AppLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
