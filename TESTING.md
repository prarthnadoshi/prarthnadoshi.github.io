# Working on the site

Runs on Windows from Git Bash or PowerShell, with Node 20 or newer. The browser tests need Python 3.12 with Playwright (`pip install playwright pymupdf`, then `python -m playwright install chromium`).

## Where things are

| Folder | What it holds |
|---|---|
| `shared/content/` | Every word on the site, one file per page or project. Start here to change text. |
| `shared/lab/` | The arithmetic behind the live models, without any drawing. |
| `client/src/pages/` | One file per page. |
| `client/src/components/lab/` | The live models as readers see them. |
| `client/src/components/viz/` | The animated drawing of each project: one scene each in `scenes/`, the frame and the player around them. Titles, notes about the data and descriptions are in `shared/content/visuals.ts`. |
| `client/src/components/studio/` | The portrait in its studio, on the home and About pages. |
| `client/src/components/apart/` | "How AI sees this page", the overlay that lays the open page out in four layers. Its words are in `shared/content/apart-words.ts`. |
| `client/src/components/diagram/` | Draws the system diagrams from `shared/content/diagrams/`. |
| `server/` | Serves the finished pages, the sitemap, `llms.txt` and structured data. |

The two figures of the papers are drawn from numbers (`shared/content/paper-data.ts`, `client/src/components/site/PaperChart.tsx`), so they follow the theme and stay readable on phones.

A new project is one file in `shared/content/work/`, added to `index.ts` there. The routes, sitemap, search and share card follow from it. It also needs a scene in `components/viz/scenes/` and an entry in `visuals.ts`.

## Checks

```
npm run check            # types
npm run audit            # wording and spelling, evidence behind each number, private details
npm run audit:links      # every link on the built pages; add -- --offline to skip other sites
npm run test:lab         # the live models against known answers
npm run diagrams:check   # diagrams match their specs and fit the page
python tests/worn_switch.py     # the worn-switch figures on /research, from the exact steady state of a four-phase buck
python tests/pulsed_supply.py   # the voltages on the pulsed supply page, from its Simulink model as wired
```

The evidence and privacy checks read private files from `../_portfolio_build/`. Without that folder they print "skipped" and pass.

## Browser tests

Build, start the server, then run the tests in another window. The server reads the pages when it starts, so start it again after every build. Use `127.0.0.1` for the tests: on `localhost` the site plays its motion even where Windows has animation effects off.

```
npm run build
npm run start
python tests/check_site.py            # everything, about two minutes
python tests/check_site.py interact   # the walkthroughs alone; "pages:1/3", "pages:2/3" and "pages:3/3" share out the rest
```

`check_site.py` opens every page at 320, 390, 768 and 1440 pixels in both themes. It looks for errors, sideways scrolling, cut off or tiny text, small targets, unclear links, private names and accessibility problems (axe-core). It then walks through the site by keyboard, tries search, the phone menu, the overlay and every live model, watches a drawing play and pause, prints the dossier, and reads a project page with scripts turned off.

React's production build stays silent about most differences between the prerendered HTML and the browser's own render. After changing anything that depends on the browser, run the same tests on a development build:

```
NODE_ENV=development npx vite build
NODE_ENV=development npx vite build --ssr src/entry-server.tsx --outDir ../dist/server
npx tsx scripts/prerender.ts
```

## Generated files

```
npm run diagrams         # lays the diagrams out again after a change in shared/content/diagrams
python tests/og.py       # share cards, from the running server; build again afterwards
npm run favicons         # icons and web manifest from client/public/favicon.svg
npm run images           # portrait and bench photos (sources in scripts/image-jobs.local.json, not in git)
```

## Publishing

`npm run export` turns the build into plain files in `dist/site`, for a host without a server. The workflow in `.github/workflows/publish.yml` does the same on GitHub and publishes the result on GitHub Pages. It runs only when somebody starts it by hand.

The three PDFs in `client/public/` are made outside this repository. None of them may carry a phone number; `npm run audit` checks.
