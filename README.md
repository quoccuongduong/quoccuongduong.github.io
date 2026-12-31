# Research portfolio

A four-page research portfolio based on Sciencefolio, using plain HTML, CSS and JavaScript. No build step is required.

This folder is the version 1.8 deployment export for quoccuongduong.github.io.

## Pages and assets

- `index.html`, `about.html`, `research.html` and `work.html`: Home, About, Research and Publication.
- `css/` and `js/`: shared styling, navigation, theme switching, publication filters, the protein animation and the coffee cursor. `css/page-loader.css`, `js/page-loader.js` and `js/protein-frames.js` are the animation-related pieces; the loader files are loaded only by `index.html`.
- `fonts/`: self-hosted copies of every web font (Archivo, Fraunces, Montserrat and Open Sans), loaded by `css/fonts.css`. Only the subsets this site uses are kept (latin, latin-ext, vietnamese, plus math/symbols for arrows). Browsers only download the subsets and weights the page actually uses, and the site makes no requests to Google Fonts.
- `images/`: photographs, favicon and `images/protein-frames-30fps/`, which holds 360 frames per theme (`light-000.webp` … `light-359.webp` and `dark-000.webp` … `dark-359.webp`) at 1920 × 1080. The original source videos are not included in this export.
- `files/cv.pdf`: the CV linked from the site.

Home and Research play the protein animation at 30 frames per second over a 12-second loop. `js/protein-frames.js` draws the individual frames onto a canvas. The animation preloads every frame for the current theme, shows a frame only after all 360 frames have loaded, and stays hidden when a frame cannot be loaded or when reduced motion is enabled. Switching theme fades the figure out, loads the other theme's frames, and keeps the working theme if the new frames fail. In the dark theme, the first card on Home and Research uses the `#114352` background so the frames blend into the card.

A coffee-filter loading screen appears only on Home and loads the protein animation. It stays for at least one second while the page, fonts, cursor and all 360 frames of the current theme get ready. Progress is based on completed loading tasks, not downloaded bytes, and it cannot reach 100% until everything is ready. The glass fills and drips in step with the displayed progress. If loading fails or takes longer than 12 seconds, visitors can choose **Continue to page** without waiting, and the page remains usable without the animation.

After loading, mouse users see a crisp arrow pointer at the mouse position with a coffee cup following below and to the right. The cup has weighted movement, a coffee surface that curls and flows like small waves, and faint, wispy steam rising from the rim while hovering. Each left or right click makes the cup dip to 0.9 and spring back as if taking a sip, while seven round puffs of smoke and one line drawing burst upward, taking the shape of a cat face, a benzene ring, a protein symbol or a light bulb in turn before dissipating. Holding the mouse button, rather than clicking, brings up an upright spoon that circles through the coffee and speeds up the flowing surface; releasing it stops the stirring immediately. Scrolling down makes the coffee surge and spill over the rim with blobs, streaks and droplets, then retract on scroll up. Touch screens, text-entry fields, reduced motion and forced-colors mode keep the native cursor. The coffee is `#5B3D32` (dark roast) in the light theme and `#AF8B71` (light brown) in the dark theme, on the cursor, overflow and loading screen alike.

When scrolling through the deck, long cards must be scrolled to the bottom before advancing. Slide navigation buttons and in-page links still allow direct jumps.

## Deploy to GitHub Pages (quoccuongduong.github.io)

This site is plain HTML/CSS/JavaScript with no build step, so GitHub Pages can serve it directly from the repository root:

1. Create the public repository `quoccuongduong.github.io` on GitHub (exact spelling, no extra names).
2. Copy the deployment files (`index.html`, the other three pages, `css/`, `js/`, `fonts/`, `images/`, `files/`, `LICENSE`, `.nojekyll`) into the root of that repository — or push the prepared `quoccuongduong.github.io` export folder with git.
3. In the repository, go to **Settings → Pages → Build and deployment → Deploy from a branch**, choose `main` and `/ (root)`, then **Save**.
4. Wait one to two minutes, then open <https://quoccuongduong.github.io/>.

The included `.nojekyll` stops GitHub Pages from ignoring files or folders. There is no build command and no publish-directory setting for GitHub Pages; `index.html` at the repository root is the home page. The same files also work on Netlify (no build command, publish directory `.`; see `netlify.toml`).

Review the CV and other content before publishing: deployed files are public. After updating the CV, update the version in both CV links to avoid serving an older cached copy.

## License

MIT. See `LICENSE` for the template copyright and the site-content copyright.
