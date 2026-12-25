# Prarthana Doshi, portfolio

The source of [prarthnadoshi.github.io](https://prarthnadoshi.github.io): seventeen projects in AI products, machine learning, vehicle data and power electronics, with seven live models that run in the browser, two papers and open research questions.

## Run it

It needs Node 20 or newer.

```
npm install
npm run dev      # http://localhost:5000, for working on it
npm run build    # writes every page as finished HTML
npm run start    # serves that build
```

## Find your way around

- `shared/content/` holds every word on the site, one file per page or project. Pages, search, the sitemap and the structured data read the same files.
- `shared/lab/` holds the arithmetic behind the live models, and `client/src/components/lab/` what readers see of them.
- `client/src/components/viz/` draws the animated picture of each project.
- `client/src/pages/` has one file per page.

[TESTING.md](TESTING.md) explains the checks and how the generated files are made.

## Publish it

In the repository on GitHub, open Actions, choose "Publish the site" and run it. It builds the site, writes it as plain files with `npm run export` and hands them to GitHub Pages.

## Rights

The code, texts and pictures belong to Prarthana Doshi, all rights reserved. The fonts are Source Serif 4 and Source Sans 3 under the SIL Open Font License, with their licenses in `client/public/fonts/`. The logos of tools belong to their owners; `client/public/logos/LICENSES.txt` says where they come from.
