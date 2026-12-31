# Research portfolio

A four-page research portfolio based on Sciencefolio, using plain HTML, CSS and JavaScript. No build step is required.

This folder is the version 1.7 deployment export for quoccuongduong.github.io.

## Pages and assets

- `index.html`, `about.html`, `research.html` and `work.html`: Home, About, Research and Publication.
- `css/` and `js/`: shared styling, navigation, theme switching, publication filters, the protein animation and the coffee cursor. `css/page-loader.css`, `js/page-loader.js` and `js/protein-frames.js` are the animation-related pieces; the loader files are loaded only by `index.html`.
- `fonts/`: self-hosted copies of every web font (Archivo, Fraunces, Montserrat and Open Sans), loaded by `css/fonts.css`. Only the subsets this site uses are kept (latin, latin-ext, vietnamese, plus math/symbols for arrows). Browsers only download the subsets and weights the page actually uses, and the site makes no requests to Google Fonts.
- `images/`: photographs, favicon and `images/protein-frames-30fps/`, which holds 360 frames per theme (`light-000.webp` … `light-359.webp` and `dark-000.webp` … `dark-359.webp`) at 1920 × 1080. The original source videos are not included in this export.
- `files/cv.pdf`: the CV linked from the site.

## License

MIT. See `LICENSE` for the template copyright and the site-content copyright.
