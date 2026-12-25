import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./app/App";
import { preloadRoute } from "./app/routes";
import { showRest } from "./lib/opening";
import "./index.css";
// Global so prerendered case study pages are styled before their page chunk loads.
import "./components/diagram/diagram.css";
import "./components/diagram/diagram-buckets.css";

const root = document.getElementById("root")!;

// Prerendered pages hydrate once their page's code has loaded (the HTML preloads it), so the first client render
// matches the HTML exactly. Pages served without prerendered HTML, such as the share-card renderer, render from scratch.
if (root.firstElementChild) {
  void preloadRoute(window.location.pathname).then(() => {
    hydrateRoot(root, <App />);
    showRest();
  });
} else {
  createRoot(root).render(<App />);
}
