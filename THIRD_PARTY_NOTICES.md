# Sources and licenses

This file records the sources of code, fonts, and images used by the portfolio. The site includes no music or sound effects.

## Earlier template code

Earlier versions adapted the hero, project rows, and buttons from [Simplefolio](https://github.com/cobiwave/simplefolio) by Jacobo Martínez. The source files were `src/index.html`, `src/sass/sections/_hero.scss`, `src/sass/sections/_projects.scss`, and `src/sass/components/_buttons.scss`.

The current pages use a custom layout in `shanhai.css`, with warm paper backgrounds, dark green text, and terracotta accents. The old template stylesheets have been removed. The attribution and MIT license below record that earlier use, not a current template dependency.

## Fonts and name mark

- **Inter**, by Rasmus Andersson: obtained from the [official font file](https://rsms.me/inter/font-files/InterVariable.woff2?v=4.1), then subset for Latin text, punctuation, arrows, and symbols. Stored as `assets/fonts/InterVariable.woff2`. See [Inter's license](assets/fonts/Inter-OFL.txt).
- **IBM Plex Mono**, by IBM: obtained through the official Google Fonts endpoint and converted from TTF to WOFF2 without changing glyphs. The regular weight is stored as `assets/fonts/IBMPlexMono-Regular.woff2`. See the [source repository](https://github.com/IBM/plex) and [font license](assets/fonts/IBM-Plex-OFL.txt).
- `assets/he-shandong-shoujin.svg` is a hand-authored vector mark for the author's Chinese name, inspired by Slender Gold calligraphy. It is not a font file or a reproduction of historical calligraphy.

## Illustrations and textures

- `assets/hero-seaside.jpg` and `assets/hero-seaside-portrait.jpg` are AI-generated study illustrations made on November 6, 2026 from the user's composition instructions and J.Y. nameplate reference. They are not photographs of the author's home or workplace. The opening selects the landscape or portrait composition to suit the screen. The homepage uses the full landscape image without cropping out the nameplate.
- The book cover in that image uses the [CS:APP authors' official cover image](https://csapp.cs.cmu.edu/3e/images/csapp3e-cover.jpg) as a reference. The cover artwork is not original portfolio artwork. See the [book website](https://csapp.cs.cmu.edu/).
- `assets/ink-nocturne-landscape.jpg` is an AI-generated mountain and water scene made on November 7, 2026. It does not reproduce a named painting or contain film imagery. See the [generation notes](docs/asset-notes.md).
- `assets/portrait.png` is the existing illustrated portrait. `assets/portrait-240.webp` is a smaller copy of it, made on December 6, 2026, and used in the About section and the opening.
- `assets/paper-grain.svg` is a procedural SVG texture. Decorative chapter numbers and marks are created in HTML and CSS, and are hidden from assistive technology.

## Project screenshots

The project screenshots were captured on October 15, 2026 and exported as WebP at 640 by 400 and 1280 by 800 pixels. They show the state at capture time; links open the current sites.

| Files | Source | Notes |
| --- | --- | --- |
| `assets/projects/inkline-*` | [Inkline](https://lorendw7.github.io/inkline/) | Signature dialog with a synthetic PDF and a sample signature. No personal document or real signature is included. |
| `assets/projects/starry-eyes-*` | [Starry-Eyes](https://starry-eyes.vercel.app/) | Rendered from local source in an isolated preview. Asset imports were adapted and the entry response was stubbed. Artwork and animation were unchanged; the personal closing message was excluded. |
| `assets/projects/balloonbarrage-*` | [BalloonBarrage](https://lorendw7.github.io/BalloonBarrage/en/) | English project homepage. This is not a playable game build. |

Use synthetic inputs when refreshing screenshots. Capture the real interface at 1280 by 800 pixels and export both sizes.

## Design references

Earlier design work referred to [Brittany Chiang](https://brittanychiang.com/), [Paco Coursey](https://paco.me/), [Mitchell Hashimoto](https://mitchellh.com/), [Linear's interface notes](https://linear.app/now/behind-the-latest-design-refresh), and [Vercel's button guidance](https://vercel.com/geist/button). No code or artwork from these sites is included.

The earlier dark landscape palette also took inspiration from [Janus Films' Infernal Affairs trilogy notes](https://s3.amazonaws.com/criterion-production/janus_promo_packages/754-/Press%20Notes_Infernal%20Affairs%20Trilogy_web_original.pdf). The current page palette is light; the existing mountain illustration remains an original generated image. No film stills, dialogue, or soundtrack are included.

## Simplefolio MIT license

MIT License

Copyright (c) 2019 Jacobo Martínez

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
