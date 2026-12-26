import { Suspense, useEffect } from "react";
import { Redirect, Route, Switch, useLocation } from "wouter";
import { moved } from "@shared/content/menu";
import { initGA } from "@/lib/analytics";
import { PrefsProvider } from "./providers";
import { Layout } from "./Layout";
import { AboutPage, BlogsPage, DossierPage, ProjectPage, HomePage, NotFoundPage, OgPage, PostPage, ResearchPage, RolePage, WorkPage } from "./routes";

function Routes() {
  const [location] = useLocation();
  return (
    <Layout bare={location.startsWith("/og/")}>
      {/* Each page's code loads before the first render and before each in-app navigation (app/routes.tsx), so this
          fallback shows only when the back button reaches a page whose code is still downloading. It is a screen
          tall, so the footer does not jump up meanwhile. */}
      <Suspense fallback={<div className="min-h-screen" />}>
        <Switch>
          <Route path="/" component={HomePage} />
          {/* Before the pages: an old project address has the form of a project page. */}
          {Object.entries(moved).map(([from, to]) => (
            <Route key={from} path={from}>
              {() => <Redirect to={to + window.location.hash} replace />}
            </Route>
          ))}
          <Route path="/work" component={WorkPage} />
          <Route path="/work/:slug">{(p) => <ProjectPage slug={p.slug} />}</Route>
          <Route path="/research" component={ResearchPage} />
          <Route path="/blogs" component={BlogsPage} />
          <Route path="/blogs/:slug">{(p) => <PostPage slug={p.slug} />}</Route>
          <Route path="/about" component={AboutPage} />
          <Route path="/experience/:slug">{(p) => <RolePage slug={p.slug} />}</Route>
          <Route path="/dossier" component={DossierPage} />
          <Route path="/og/:slug">{(p) => <OgPage slug={p.slug} />}</Route>
          <Route component={NotFoundPage} />
        </Switch>
      </Suspense>
    </Layout>
  );
}

export default function App() {
  useEffect(() => initGA(), []);
  return (
    <PrefsProvider>
      <Routes />
    </PrefsProvider>
  );
}
