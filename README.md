# Shandong He's portfolio

A personal website about research, software projects, and ongoing study.

Site: [lorendw7.github.io](https://lorendw7.github.io/)

The site uses plain HTML, CSS, and JavaScript. It has no build step, application dependencies, analytics, music, or sound effects. Fonts are served locally.

## Files

| File or folder | Purpose |
| --- | --- |
| `index.html` | Introduction, research, projects, current work, experience, and contact |
| `project-notes.html` | Implementation details, who wrote which parts, and limits for seven projects |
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

The site follows the same facts as the resume. Check every claim before publishing.

- Separate working features from plans, prototypes, and unmeasured results.
- Say who wrote what on every project (BalloonBarrage does not say yet): the user's own code, a course, book, or tutorial, or an AI coding assistant.
- The featured projects match the English resume: Inkline, Gitlet and Handloop. LingoGraph Agent (course-based; an AI coding assistant wrote the extensions while the user set the plan), Procmon and the tutorial projects stay under "More projects".
- Kyudai LLM Context Bridge, as of December 26, 2026: the prototype was completed on December 22. Bearer authentication, owner-scoped in-memory sessions, a model allowlist, a turn state machine with replay checks, atomic admission of concurrent turns, a bounded executor, deadlines with cancellation, history assembly, the Ollama adapter, turn routes enabled in the running server, a minimal CLI, and an explicit failure when a conversation does not fit the model. A → B → A passed once on Genkai with Qwen3.8 27B and Gemma 4 31B: always call it one observation, not an evaluation. The Python memory worker (search by meaning, Mem0) is not connected to the server; in its first trial Mem0 returned the outdated fact first. The user wrote the state machine, admission, executor, and `buildHistory`, and typed in the deadlines and cancellation from reference code; since December 12 the user writes the research-core items (so far the Ollama reply decoding, the semantic store, the core Mem0 calls, and `recentTurns`, with the assistant's hints and fill-in frames) and an AI assistant writes the rest. `recentTurns` is not used by the server yet. Do not say that it saves tokens, keeps corrections reliably, or is an agent.
- LingoGraph Agent: the agent loop, tools, and word-list notebook come from a JetBrains course. An AI coding assistant wrote the evaluation (fully correct runs 50/60 → 60/60 after fixes), the Ollama/Gemini switch, the FastAPI service, Docker, CI, and the private Cloud Run deployment; the user chose what to build and in what order and checked the 40 accepted translations by hand. The word labels were judged only by an LLM, and the Anki/MCP tools are untested.
- Procmon is a fill-in exercise: an AI assistant gave the skeleton, and the user wrote the procfs reading, field parsing, and CPU formula.
- Gitlet: the course gave the spec and an empty skeleton; the user wrote all command logic without AI, including push, fetch and pull to another local repository. It got full marks on the course tests; merge has known bugs in cases those tests do not cover, and they will not be fixed. The source stays private under the course's rules.
- PatientFlow Cloud, Life Preference, Agent Skills Manager, First Agent, Goat Notes, and Knowledge Graph Generator were built by following a tutorial or course. Keep that visible. PatientFlow's billing is a stub, analytics only logs, the JWT role is unused, and the CDK stack has run only on LocalStack.
- Cadence, as of January 1, 2027 (checked against its repository at `2efd474`): Web 1.0 to 1.2 are built and Web 1.3 except two-way sync with Google Calendar (changes without a connection, attendance, a focus countdown, courses with credits and grades, a page for each class). It runs only on the development computer with fictional data and a stand-in for Google sign-in, and since December 30, 2026 the Android app also runs on the user's own phone against that computer's server; nothing is deployed or released. Many stories still wait for the user's review. Next in its plan: the Web edition on a server in Japan for the user's own daily use, and an Android app for Google Play (in work since December 30, 2026). The site says only that much: it names no ads, purchases, prices, other stores or bookkeeping, which are plans in the repository and not built or decided for publication. The Windows edition and iPhone apps come later. The earlier wording ("Web 1.4", "at most five invited testers", "not tried on a real phone") is out of date. The user decides the rules and the design and wrote the task model's title rule and the edit-saving logic; an AI coding assistant writes the rest, and all of the code until the user returns to it, expected in January 2027.
- Handloop, as of January 1, 2027 (repository at `ee57125`): the user wrote the loop and the model call by hand; an AI coding assistant wrote the tools, the tasks and the scorer. Results (30 tasks x 3 runs, qwen3:8b, files in the repository's `results/`): with thinking off, the bare loop fixed 36/90 (40%); of the loop features added one at a time only the finish check helped, 51/90 (57%) at about 2x the seconds per run, with runs that never ran the tests falling from 84 to 4; thinking alone 57/90 (63%) at about 18x; both 59/90 (66%). Since December 12, 2026 the LangGraph baseline is not mentioned on the site, the resume or the GitHub profile: the user dropped that comparison. The user also wrote the MCP client (step 7), and its result is on the site. The user wrote the LangChain adapters (step 8) too: 50/90 through LangChain's `ChatOllama` against 49/90 with the hand-written model call (`step8_langchain` and `step7_direct`), which is within run-to-run noise, so never present it as an improvement. The user wrote step 9 by hand on December 31, 2026 (carrying on from an earlier conversation, and running read-only tool calls at the same time; the docstring is the assistant's). The parallel calls were measured (`step9_parallel`): in 469 replies that called a tool the model never asked for two at once, so the feature was never used; 53/90 against 49/90 is not its effect, and the two runs are 17 days apart, so never present it as an improvement or a speed-up. Steps 11-14 are planned and not written; do not mention them until they are measured.
- BalloonBarrage has a published Windows demo pre-release (v0.1.0-demo.17); the macOS build is untested on a real Mac.
- GADE UNION (December 12, 2026): the experience entry is one sentence that points to the Research section, where the robot-learning paper and the research on AI coding agents each have their own card (no figures), and mentions the task packages. Never name its projects, benchmarks, clients, or colleagues. Give no title for the paper in preparation. The site describes the research on AI coding agents only in general terms and gives no figures from it; the robot-learning paper is "co-first author, accepted at ICRCA 2027 (full paper)" with its question but no numbers. Since January 1, 2027 its card shows the title on the acceptance letter, *Geometric Demonstration Selection for Cross-Embodiment Pretraining: A Controlled Study*, and links to its public code repository (the user's decision); it still names no co-authors. The acceptance letter arrived by January 1, 2027, and the review asks for minor changes; the paper is not published until it is registered and presented (March 26-28, 2027), so do not call it published. The resume, which is not published, carries the figures. The role is plain "Intern", and the entry does not say that an AI assistant wrote the code (the user's decision, as on the resume); the user is co-first author of that paper (in preparation). Other project entries keep their who-wrote-what statements.
- The CANDAR 2026 / WANC paper received the WANC Best Paper Award after it was presented; proceedings are forthcoming. The preprint is on arXiv: [2612.48295](https://arxiv.org/abs/2612.48295).
- The ICRCA 2027 paper's accepted version was submitted to arXiv on January 1, 2027 and is awaiting announcement. It has no arXiv number yet, so the card says so in words and has no arXiv link. Replace the note with a "Read on arXiv" link once the number is assigned.
- QREC selected Cadence in the 2nd round of its Idea Challenge in December 2026. "2nd" means the second round, not second prize, so never word it as a prize or a ranking. Present it as a program selection that supports a planned user study, not as a prize, a university app, or a release, and publish no program details beyond that. Wherever the selection appears, keep both required lines: "This project is supported by the Kyushu University Fund." and "Endorsed by the Robert T. Huang Entrepreneurship Center of Kyushu University (QREC)".
- Languages: Chinese (native), English (TOEFL iBT 83), Japanese (elementary, N5–N4 level).
- Skills match the resume (December 12, 2026): Python, Go, Java, C/C++, TypeScript/JavaScript, SQL, Shell; agent loops and tool calling, agent and LLM evaluation, LLM-as-judge, PyTorch; Go concurrency, Linux, Docker, Git, React. Spring Boot, Redis, Vue, NumPy, Pandas and scikit-learn were removed: they came only from tutorial projects or nothing on the site supports them.
- The research assistant appointment began in November 2026.
- Career goal (December 22, 2026): the introduction, About, and Contact sections say that the user wants to stay in Japan long-term and is looking for a new-graduate engineering role from April 2028. Name no company, and keep the Japanese level honest (N5–N4 now, N3 is a goal).
- Contact is through GitHub, and private contact details are not published. Since January 1, 2027 one public CV is published at `assets/Shandong_He_CV.pdf` (the user's decision, for an application that asks for a link to a CV). It is the public edition, built from `resume/resume_en_public.tex` in the private job repository: no phone, no email, no figures from the GADE research, no title for the paper in preparation, and no QREC line. No page links to it. The full resume is still not published; replace this file only with a new build of the public edition, and check it against the rules above first.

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
