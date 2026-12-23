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

## Deployment

`.github/workflows/deploy.yml` builds the site and deploys it to GitHub Pages at
https://dicoogle.github.io/website/. It runs on every push to `main`, on a `dicoogle-release`
repository dispatch, daily at 05:00 UTC, and on demand from the Actions tab.

To redeploy when Dicoogle publishes a release, add this step to the release workflow in `dicoogle/dicoogle`
(it needs a token with access to this repo):

```sh
gh api repos/dicoogle/website/dispatches -f event_type=dicoogle-release
```

The base path is set automatically. If a custom domain such as `dicoogle.com` is configured in
Settings → Pages, the site moves to the domain root on the next deploy with no code change.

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
- **Community page** (`/community`): one YAML file per item in `src/content/community/`, with
  `kind: highlight | project | paper | plugin`. Every item shows its source: list them under `sources`
  (label + url), or leave it out and the page uses the `doi` or the GitHub `link`. Only add papers that used or
  evaluated Dicoogle (`usage: used | evaluated`), not ones that just cite it. Citation counts come from OpenAlex at
  build time; if it can't be reached, the counts are simply hidden.

  ```yaml
  kind: project
  title: My Project
  org: Lead institution and partners
  funding: Programme, grant number   # optional
  period: 2021–2024                  # optional
  summary: What the project did with Dicoogle.
  link: https://project-website.example
  sources:
    - label: 'Author et al., "Paper title", Journal 2024'
      url: https://doi.org/...
  ```
- **Contact details / links:** edit `src/data/site.ts`.
- **Recommended citation** ("How to cite" box on Home and References): set `RECOMMENDED` in
  `src/components/CiteDicoogle.astro` to the file name (without `.yaml`) of a publication.
- **GitHub stats** (stars, downloads, contributors on Home) refresh on every build; `src/data/github.ts`
  holds the fallback values used if GitHub can't be reached.
- **Quick start** commands live in `src/pages/downloads.astro`; re-check them if the release archive layout changes.
