# Shandong He's portfolio

A personal website about research, software projects, and ongoing study.

Site: [lorendw7.github.io](https://lorendw7.github.io/)

The site uses plain HTML, CSS, and JavaScript. It has no build step, application dependencies, analytics, music, or sound effects. Fonts are served locally.

## Files

| File or folder | Purpose |
| --- | --- |
| `index.html` | Introduction, research, projects, current work, experience, and contact |
| `project-notes.html` | Implementation details and limits for the six featured projects and LingoGraph Agent |
| `shanhai.css` | The single shared design, including mobile, print, and motion styles |
| `main.js` | Homepage navigation, project search and filters, and browser history |
| `navigation.js` | Links between pages and the reading progress line |
| `project-notes.js` | Reading position, chapter navigation, and project link sharing |
| `effects.js` | Pointer lighting, scroll entrances, illustration viewer, and back-to-top control |
| `welcome.js` | A dismissible first-visit opening and its session preference |
| `assets/` | Images, fonts, and font licenses |
| `docs/asset-notes.md` | Image generation notes |
| `tests/` | Browser checks and deployment tests |
| `scripts/` | Packaging and deployment verification |
| `.github/workflows/pages.yml` | GitHub Pages workflow |

Both pages share a dark ocean palette: deep blue backgrounds, soft white text, clear blue accents, and a little warm gold. Subtle blue highlights echo the sea in the existing illustrations. The layout uses the spacing and typography of a personal journal, with landscape illustrations and clear sections for research and projects. There is no theme switcher. Old design parameters are removed while project filters and section links remain usable. The full seaside image and its nameplate are kept visible on desktop and mobile.

Soft, elongated reflections follow the cursor across the background and reading surfaces. Deliberate mouse movement leaves a few faint ripples that fade within 1.3 seconds; the trail uses at most five reusable elements. Light stays beneath the text, stops updating when idle, and stays off on touch devices or with reduced motion enabled. Rounded panels keep the reflections contained, with responsive inner spacing. The content remains readable without JavaScript.

Projects can be searched by name, technology, or description alongside the category filters. Searches include additional projects, use shareable `q` URLs, and carry through to implementation notes and back. Clearing a search restores the previous archive disclosure. An empty result includes a reset action.

The seaside illustration opens in a keyboard-accessible image viewer; Escape or the backdrop closes it and returns focus to the original link. Modifier-click and the original image link still work normally. A floating back-to-top control also shows reading progress. Scroll entrances keep content visible throughout and respect reduced motion.

Project notes have a sticky chapter strip that highlights the current section without changing browser history. Each section can copy a clean project link; if the clipboard is unavailable, a selectable link appears instead. Returning to the portfolio preserves the original search and category context.

A short opening appears on the first homepage visit in a tab. The portrait, Enter, Skip, and Escape dismiss it, and the footer can open it again. Section links, project filters, and the notes page bypass it. The opening uses the landscape seaside image on wide screens and a separate portrait image on tall screens; both original images remain in `assets/`. The homepage illustration keeps its full landscape composition.

## Local preview

Run from the repository root:

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Open [the local preview](http://127.0.0.1:8765/).

## Checks

The browser checks require Node.js, Playwright, and an installed Chromium browser. Keep the preview server running, then run:

```sh
node tests/interactions.cjs http://127.0.0.1:8765/
node tests/project-navigation.cjs http://127.0.0.1:8765/
node tests/project-search.cjs http://127.0.0.1:8765/
node tests/reading-notes.cjs http://127.0.0.1:8765/
node tests/effects.cjs http://127.0.0.1:8765/
node tests/image-viewer.cjs http://127.0.0.1:8765/
node tests/welcome.cjs http://127.0.0.1:8765/
python -m unittest discover -s tests -p 'test_deployment.py'
```

`PLAYWRIGHT_MODULE` can point to an existing Playwright installation. `PLAYWRIGHT_CHANNEL` can select an installed browser, such as `msedge`.

The checks cover desktop and mobile layouts, filters, history, section links, keyboard access, reduced motion, and navigation without JavaScript. They also check that pointer effects stop when idle and stay off on touch devices. The opening has separate checks for dismissal, session behavior, direct links, and keyboard focus. External project pages are stubbed in the navigation tests. Also inspect both pages visually and check factual claims before publishing.

## Content

- Separate working features from plans, prototypes, and unmeasured results.
- As of December 10, 2026, Kyudai LLM Context Bridge has a Go API foundation, Bearer authentication, in-memory session creation, retrieval, and listing, a model allowlist, a turn state machine with replay checks, atomic admission of concurrent turns, and a bounded executor that switches A → B → A with synthetic models in memory, and generation deadlines, cancellation, and refusal of late answers (lessons L1–L3 and L4-1 to L4-6). History assembly after a switch back (L4-7, next), turns over HTTP, real model adapters, memory, persistence, the CLI, and research evaluation remain planned; the research UI comes after CLI and API verification. Its website uses synthetic examples.
- As of November 28, 2026, Cadence supports in-memory task input, validation, completion, deletion, undo, and title copying. Local saving and the full planner remain planned; an Android self-use edition comes first, developed on Windows.
- As of November 30, 2026, Pylox is in the design stage: its language draft, architecture, lesson plan, and project website exist, but no lexer, parser, interpreter, or tests exist yet. Describe it as a design, not a runnable language.
- As of November 30, 2026, Tinyjson has token kinds, token data, and token tests only; MiniKV has a CMake scaffold and roadmap with no storage code; BalloonBarrage has a published v0.1.0-demo.17 pre-release (Windows; the macOS build is untested on a real Mac).
- PatientFlow Cloud was built by following a video tutorial, with no features of the user's own (its README, 2026-12-01). Keep that visible, and do not claim authorization or real AWS deployment: billing is a stub, analytics only logs, the JWT role is unused, and the CDK stack has run only on LocalStack.
- First Agent and Knowledge Graph Generator are small beginner AI projects; describe them at that scale. LingoGraph Agent follows a JetBrains course and is finished (the user closed it on 2026-12-05). As of that date the user added an evaluation (fully correct agent runs 50/60 → 60/60 after fixes), an Ollama/Gemini switch, a FastAPI service with a React page, Docker, 75 unit tests in CI, and a private Cloud Run deployment. Keep the course origin visible, and say that the Anki/MCP tools are untested and that the word labels were judged only by an LLM (Claude). The user checked the 40 accepted translations by hand on 2026-12-05 and agreed with all of them.
- Keep introductions brief, project descriptions factual, and contact language open to exchanging ideas.
- The CANDAR 2026 / WANC paper received the WANC Best Paper Award after it was presented at the symposium; proceedings are forthcoming.
- Kyushu University's Robert T. Huang Entrepreneurship Center (QREC) selected Cadence for Idea Challenge 2nd on December 7, 2026, after the screening on December 6. Present it as a program selection with a planned user study, not as a prize, a university app, or a release. Do not publish the grant amount, the adviser's name, or program emails. QREC requires every page or post about the project to include "This project is supported by the Kyushu University Fund." and "Endorsed by the Robert T. Huang Entrepreneurship Center of Kyushu University (QREC)" (wording updated by the QREC office on December 8, 2026); keep both wherever the selection appears, and send the page link to the QREC office.
- The embodied-learning paper (co-first author) was resubmitted to a conference in October 2026 and is under review; present it as under review, not accepted, and do not link its private repositories. The earlier CoRL workshop version was rejected and stays off the site.
- Gitlet source is not public. Keep its implementation notes available.
- Contact is through GitHub. CVs are available on request; private contact details and resume files are not published.

Asset sources and licenses are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Publishing

Set GitHub Pages to use GitHub Actions. The `Publish portfolio` workflow runs on pushes to `main` and can also be started manually. Local edits and checks do not publish the site.

The workflow tests packaging, creates `_site/`, and deploys it. The package contains the public pages, stylesheet, scripts, assets, attribution notice, and image source notes. It also contains `.nojekyll` and `version.json`. Tests, local previews, private folders, and repository metadata are excluded.

To inspect a package locally, use a full commit SHA and an output directory that does not already exist:

```sh
python scripts/package_site.py --revision <full-commit-sha> --output _site
```

After deployment, the workflow checks the public revision and file hashes. The same check can be run manually:

```sh
python scripts/verify_deployment.py --url https://lorendw7.github.io/ --revision <full-commit-sha>
```

A successful upload alone does not confirm that the public site has updated.
