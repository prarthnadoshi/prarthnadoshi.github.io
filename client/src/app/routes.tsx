import { lazy, type ComponentType } from "react";

type PageModule<P> = { default: ComponentType<P> };

export interface LazyPage<P extends object> {
  (props: P): JSX.Element;
  /** Fetches the page's code. Resolves once the page can render without suspending. */
  preload: () => Promise<void>;
}

/**
 * A page that ships in its own chunk. The server render and the browser both call preload() before the first render,
 * so a prerendered page hydrates without suspending: the first client render matches the HTML. Links call it on hover
 * and focus, so the next page is usually ready before the click.
 */
export function lazyPage<P extends object>(load: () => Promise<PageModule<P>>): LazyPage<P> {
  let Loaded: ComponentType<P> | null = null;
  let pending: Promise<void> | null = null;
  const preload = () =>
    (pending ??= load().then(
      (m) => {
        Loaded = m.default;
      },
      (err) => {
        // Forget a failed download (a dropped connection, say), so the next hover or click tries again.
        pending = null;
        throw err;
      },
    ));
  const Lazy = lazy(() => preload().then(() => ({ default: Loaded as ComponentType<P> })));
  const Page = (props: P) => {
    const Comp = (Loaded ?? Lazy) as ComponentType<P>;
    return <Comp {...props} />;
  };
  Page.preload = preload;
  return Page;
}

export const HomePage = lazyPage(() => import("@/pages/HomePage"));
export const RolePage = lazyPage(() => import("@/pages/RolePage"));
export const ProjectPage = lazyPage(() => import("@/pages/ProjectPage"));
export const WorkPage = lazyPage(() => import("@/pages/WorkPage"));
export const DossierPage = lazyPage(() => import("@/pages/DossierPage"));
export const ResearchPage = lazyPage(() => import("@/pages/ResearchPage"));
export const BlogsPage = lazyPage(() => import("@/pages/BlogsPage"));
export const PostPage = lazyPage(() => import("@/pages/PostPage"));
export const AboutPage = lazyPage(() => import("@/pages/AboutPage"));
export const OgPage = lazyPage(() => import("@/pages/OgPage"));
export const NotFoundPage = lazyPage(() => import("@/pages/NotFoundPage"));

/**
 * Which page renders a path, with the page's source file (the key of its chunk in Vite's build manifest, which the
 * prerender script uses to add a modulepreload link). Unknown paths fall through to the 404 page.
 */
export const routeTable: { test: (path: string) => boolean; page: LazyPage<never>; src: string }[] = [
  { test: (p) => p === "/", page: HomePage as LazyPage<never>, src: "src/pages/HomePage.tsx" },
  { test: (p) => /^\/experience\/[^/]+$/.test(p), page: RolePage as LazyPage<never>, src: "src/pages/RolePage.tsx" },
  { test: (p) => p === "/work", page: WorkPage as LazyPage<never>, src: "src/pages/WorkPage.tsx" },
  { test: (p) => /^\/work\/[^/]+$/.test(p), page: ProjectPage as LazyPage<never>, src: "src/pages/ProjectPage.tsx" },
  { test: (p) => p === "/dossier", page: DossierPage as LazyPage<never>, src: "src/pages/DossierPage.tsx" },
  { test: (p) => p === "/research", page: ResearchPage as LazyPage<never>, src: "src/pages/ResearchPage.tsx" },
  { test: (p) => p === "/blogs", page: BlogsPage as LazyPage<never>, src: "src/pages/BlogsPage.tsx" },
  { test: (p) => /^\/blogs\/[^/]+$/.test(p), page: PostPage as LazyPage<never>, src: "src/pages/PostPage.tsx" },
  { test: (p) => p === "/about", page: AboutPage as LazyPage<never>, src: "src/pages/AboutPage.tsx" },
  { test: (p) => /^\/og\/[^/]+$/.test(p), page: OgPage as LazyPage<never>, src: "src/pages/OgPage.tsx" },
];
const notFound = { test: () => true, page: NotFoundPage as LazyPage<never>, src: "src/pages/NotFoundPage.tsx" };

const normalize = (path: string) => path.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";

export const routeFor = (path: string) => routeTable.find((r) => r.test(normalize(path))) ?? notFound;

/** Loads the code for the page at a path. Unknown paths load the 404 page. */
export const preloadRoute = (path: string) => routeFor(path).page.preload();
