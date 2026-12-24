# PraljakReps.github.io Agent Guide

Personal academic and engineering website for Nikša Praljak (`https://praljakreps.github.io/`), built as a zero-build static site on Tufte CSS and deployed via GitHub Pages (`.github/workflows/pages.yml` + `.nojekyll`).

## Site Architecture

- **No static site generator or bundler**: plain HTML, CSS, and vanilla JS. Edits are immediately servable with `python3 -m http.server`.
- **Top-level navigation** (keep identical across every HTML file):
  - `/` (`index.html`): Home (bio, portrait, dissertation line, Selected research carousel, News, Get in touch, left-margin `PDB 2VKN` Sho1 SH3 + Pbs2).
  - `/publications/` (`publications/index.html`): PhD Dissertation, Selected papers, Patents, Open-source code, right-margin `PDB 1FQG` TEM-1 beta-lactamase.
  - `/posts/` (`posts/index.html`): Writing archive + Highlights & Press, right-margin `PDB 1ECM` chorismate mutase homodimer.
  - `/balkan-diaspora/` (`balkan-diaspora/index.html`): Personal roots & curated visual gallery, right-margin `PDB 1GSK` CotA multicopper oxidase.
- **Individual posts**: live under `/posts/<slug>/index.html` (e.g. `posts/molecular-dialogues/index.html`), using the same header/nav/footer chrome and `.molecule-bg--right` with `1ecm_turntable.webp`.

## Aesthetics & CSS Guardrails (`assets/css/style.css`)

- **Palette**:
  - Background: notepad tan `--bg: #efe6d2`
  - Elevated cards / gallery mats: warm parchment `--card-bg: #f6efe0`
  - Accents: salmon `--accent: #d96b52`, deep salmon `--accent-deep: #b84f38`, soft salmon tint `--accent-soft: rgba(217, 107, 82, 0.14)`
  - Hairline borders: warm brown `--line: rgba(96, 74, 52, 0.2)`
  - Dark mode: warm charcoal `#1c1916` with soft salmon `#f08a73`
  - Never introduce off-palette blues (`#263bd7`, `#3f51ff`, etc.).
- **Salmon prose-link highlighter**:
  - Prose links use a soft salmon highlight (`rgba(217, 107, 82, 0.16)`, `0.32` on hover) with `box-decoration-break: clone`.
  - **Specificity guardrail**: Tufte CSS styles `a:link, a:visited` directly. Do NOT wrap prose-link rules in `:where(...)` (loses specificity) and do NOT apply them broadly to all `article a` (bleeds into `.post-year-group` archive rows and `.site-footer`). Scope explicitly to `article > section > p a:link/:visited`, `article > section > ul li a:link/:visited`, `article .page-intro a:link/:visited`, `article figcaption a:link/:visited`, and `article .subtitle a:link/:visited`.
- **Figures & captions**:
  - `article figure figcaption` is `float: none; clear: both; max-width: 100%;` so captions sit flush underneath the image, not floating in the right margin.
  - `article blockquote` is an indented italic pull-quote with a `3px solid var(--accent)` left rule.
- **Gallery grids** (`.gallery-grid` / `.gallery-item`):
  - Tufte CSS sets `figure { max-width: 55%; }`. Keep `max-width: 100%` on `.gallery-item` so cards fill their 2-column grid cells symmetrically, and control overall card size via `.gallery-grid { max-width: 54rem; }`.
- **Prose style**: no em-dashes or double-hyphens as prose punctuation in copy.

## Rotating PyMOL Protein Turntables

- Driven by `assets/js/protein-ribbon.js` using 6x6 WebP sprite sheets (`2280x2280`, 36 frames of `380x380` at 10-degree yaw steps).
- **Placement**:
  - Home uses `.molecule-bg` (fixed left margin).
  - Subpages use `.molecule-bg.molecule-bg--right` (`right: clamp(1rem, 4vw, 4.5rem)`) so the full structure rotates inside the viewport without edge cutoff.
  - Top-right marginnotes describing the rotating enzyme use `.marginnote.marginnote--top` so they align directly above `.molecule-bg--right` and clear the first horizontal divider.
- To render a new PDB turntable matching the crimson + light-gray transparent surface + dark charcoal ligand style, follow `.omp/skills/render-turntable/SKILL.md`.

## Blog Posts & Comments (giscus)

- Every long-form post under `/posts/<slug>/index.html` includes a `<section class="post-comments" aria-label="Comments">` before `<footer class="site-footer">` with:
  - `data-repo="PraljakReps/PraljakReps.github.io"`
  - `data-repo-id="R_kgDOMrJsrQ"`
  - `data-category="General"`
  - `data-category-id="DIC_kwDOMrJsrc4DONmU"`
  - `data-mapping="pathname"`
  - `data-theme="noborder_light"`
- Also add the new post under the `Writing` section of `posts/index.html`.

## Verification Before Pushing

- Preview locally from the repo root (e.g. `python3 -m http.server 4173`) and verify changed pages in headless Chromium with cache disabled (`setCacheEnabled(false)`):
  - Zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
  - All images and `.protein-turntable` sprite sheets loaded cleanly.
  - Both desktop and mobile (`390x844`) layouts checked when touching CSS or nav.

## Git & GitHub Pages Deploy Guardrails

- This repo belongs to personal account **`PraljakReps`**, while the workstation's default `gh` account and `~/.netrc` belong to work account **`npraljak_lila`**.
- Plain `git push origin master` fails with HTTP 403 because `libcurl` sends `~/.netrc` credentials for `github.com` first.
- Always push using the explicit username URL and switch `gh` back to `npraljak_lila` immediately afterward:
  ```bash
  gh auth switch --user PraljakReps
  git push https://PraljakReps@github.com/PraljakReps/PraljakReps.github.io.git master
  gh auth switch --user npraljak_lila
  ```
- Pushing to `master` automatically triggers `.github/workflows/pages.yml` and updates `https://praljakreps.github.io/` in ~1 minute.
