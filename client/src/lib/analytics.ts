// Google Analytics is optional. Nothing loads and nothing is logged unless
// VITE_GA_MEASUREMENT_ID is set at build time.
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;

export const analyticsEnabled = Boolean(measurementId);

export function initGA() {
  if (!measurementId || window.gtag) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", measurementId, { send_page_view: false });
}

export function trackPageView(path: string) {
  if (!measurementId || !window.gtag) return;
  window.gtag("event", "page_view", { page_path: path, page_title: document.title });
}

export function trackEvent(action: string, category: string, label?: string, value?: number) {
  if (!measurementId || !window.gtag) return;
  window.gtag("event", action, { event_category: category, event_label: label, value });
}
