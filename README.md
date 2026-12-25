# Research portfolio

A four-page research portfolio based on Sciencefolio, using plain HTML, CSS and JavaScript. No build step is required.

The working folder includes source assets that are omitted from deployment exports.

## Pages and assets

- `index.html`, `about.html`, `research.html` and `work.html`: Home, About, Research and Publication.
- `css/` and `js/`: shared styling, navigation, theme switching and publication filters.
- `images/`: photographs, favicon and theme-specific protein animation sprite sheets. The working folder also keeps the original source videos; they are not needed for deployment.
- `files/cv.pdf`: the CV linked from the site.

Home and Research animate 30 extracted 1920 × 1080 frames per second using CSS, in a 12-second loop. The frames are stored as 90 four-frame sheets per theme in `images/protein-frames-hd-30fps/`. `css/protein-animation.css` pairs each of the 360 frame positions with its sprite sheet on one timeline. The figure stays hidden while its current theme's sheets load, when a sheet is unavailable, or when reduced motion is enabled. Full-resolution sheets require roughly 20–23 MiB of downloads per theme and substantially more memory when displayed.

When scrolling through the deck, long cards must be scrolled to the bottom before advancing. Slide navigation buttons and in-page links still allow direct jumps.

## Deploy to Netlify

For a manual deployment, drag the site folder containing `index.html` to Netlify's deploy page. For a repository deployment, use no build command and set the publish directory to `.`. The included `netlify.toml` sets the publish directory.

Review the CV and other content before publishing: deployed files are public. After updating the CV, update the version in both CV links to avoid serving an older cached copy.

## License

MIT. See `LICENSE` for the original copyright and license terms.
