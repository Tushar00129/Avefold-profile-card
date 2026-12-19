# Tushar Verma | Personal Profile

A responsive personal profile card built with HTML, CSS and vanilla JavaScript.

## Run locally

Open `index.html` in a browser. No installation or build step is required.
For clipboard behavior closest to a hosted site, you can also serve the folder
with `python -m http.server 8000` and visit `http://localhost:8000`.

## Files

- `index.html` contains the profile, skills and contact links.
- `styles.css` defines the layout, colors, responsive styles and focus indicators.
- `script.js` controls the theme and email copying.
- `tests.js` checks the markup and interaction logic using Node.js.

## How it works

The page uses semantic sections and native buttons for keyboard access.
CSS variables provide the light and dark palettes. JavaScript applies the
device preference on first visit and saves a manual choice in local storage
when available. The copy button uses the browser clipboard API and attempts
a selection-based fallback when needed. A status message reports the result.
The layout wraps controls on smaller screens and respects reduced-motion
preferences.

## Run tests

With Node.js installed, run `node --test tests.js` from this folder.
The tests use a simulated document to check interaction logic and inspect
the HTML and CSS. Browser rendering and clipboard permissions depend on
the browser and operating system.
