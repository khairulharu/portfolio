# portfolio

Portfolio site for Khairul Aswad, full-stack developer: Go and PostgreSQL on the
server, React and Next.js in the browser.

Live at [khairul.cv](https://khairul.cv). One `index.html` with inline CSS and JS,
three screenshots in `assets/`, no build step and no dependencies.

## Checks

```sh
node scripts/check-page.mjs
```

Verifies that every external link answers 200, every local reference exists, every
image carries `alt`/`width`/`height`/`loading`, the screenshots stay inside their size
budget, and the old "backend developer in Go" claims stay gone.
