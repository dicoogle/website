# Dicoogle website

The website for [Dicoogle](https://dicoogle.com), the open-source PACS archive, built with [Astro](https://astro.build).

## Commands

| Command           | Action                                      |
| ----------------- | ------------------------------------------- |
| `npm install`     | Install dependencies                        |
| `npm run dev`     | Dev server at http://localhost:4321         |
| `npm run build`   | Build the static site to `./dist/`          |
| `npm run preview` | Preview the production build                |

## Structure

```
src/
  layouts/Layout.astro    Header, navigation, footer (partner logos, funding)
  pages/                  index, about, documentation, downloads, references, 404
  data/site.ts            Navigation, external links, partners, contact details
  data/releases.ts        Fetches releases from GitHub at build time
  data/releases.json      Snapshot of releases, used if GitHub can't be reached
  content/references/     Publications: one YAML file per article
  content.config.ts       Schema for the publication files (checked at build time)
  styles/global.css       Design tokens and shared styles
public/images/            Logo, hero slides, icons, partner logos
```

## Content updates

The site is static: content changes go live when the site is rebuilt. The deploy pipeline should run on:
- a push to the main branch (content or code changes),
- a new Dicoogle release (e.g. a `repository_dispatch` sent from the dicoogle repo's release workflow),
- optionally a daily schedule, as a safety net.

- **New Dicoogle release:** rebuild the site. The Downloads page and the version on the home page come from the
  GitHub Releases API (`dicoogle/dicoogle`), so they pick up new releases automatically. Downloads link straight to
  the release `.zip`.
- **New publication:** add a file to `src/content/references/`, e.g. `2025-my-article-title.yaml`, and push.
  The pipeline rebuilds and deploys the site. Articles are sorted newest first.

  ```yaml
  title: "My Article Title"
  authors:
    - A. Author
    - C. Costa
  venue: Journal of Digital Imaging
  year: 2025
  category: journal        # journal | conference | magazine
  link: https://doi.org/... # optional
  bibtex: |                 # optional
    @article{...}
  endnote: |                # optional
    %0 Journal Article
    ...
  ```

  Harvard and APA citations are generated automatically. A missing or invalid field fails the build with a
  message naming the file, so a broken entry can't be deployed.
- **Contact details / links:** edit `src/data/site.ts`.
