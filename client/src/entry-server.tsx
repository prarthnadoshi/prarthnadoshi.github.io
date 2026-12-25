import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import App from "./app/App";
import { preloadRoute, routeFor } from "./app/routes";

/**
 * The prerender script's entry (scripts/prerender.ts). Renders the app at a path to HTML, after loading the page's
 * code, so nothing suspends and the HTML holds the whole page.
 */
export async function render(path: string) {
  await preloadRoute(path);
  return renderToString(
    <Router ssrPath={path}>
      <App />
    </Router>,
  );
}

/** The source file of the page that renders a path: its key in Vite's build manifest. */
export const pageSource = (path: string) => routeFor(path).src;
