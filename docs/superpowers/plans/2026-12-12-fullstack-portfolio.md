# khairul.cv — Full-stack repositioning with project screenshots

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reposition `khairul.cv` from "Go backend developer" to full-stack developer and prove it with three real screenshots (KostHub, POSCaffe, SOS Alert), without adding a build step.

**Architecture:** One `index.html` keeps all CSS and JS inline; images go to a new `assets/` folder and are committed to the repo. The "Selected work" ledger gains a card variant (image + text), while older entries stay as text rows. Quality is enforced by one Node script (`scripts/check-page.mjs`) that verifies links, assets, alt text, and page weight, plus Playwright screenshots for layout.

**Tech Stack:** static HTML/CSS/JS, WebP images, Node 22 (QA script only), Playwright (QA only, installed outside the repo).

**Spec:** `docs/superpowers/specs/2026-12-12-fullstack-portfolio-design.md`

## Global Constraints

- The repo stays a single-page static site: `index.html` + `assets/` + `scripts/`. No bundler, no framework, no `package.json` dependency added to the repo.
- `scripts/` and Playwright live only for QA; the published page must not reference them.
- No tracking, no analytics, no external JS.
- Every `Live` link must answer **200** at implementation time: `https://pos.allert.my.id/` and `https://sos.allert.my.id/`. Never ship `https://poscafeblessgym.vercel.app` or `https://portfolio-psi-smoky-19.vercel.app` (both 404).
- Repo visibility is not changed: `kosthub` and `poscaffe` stay private and get **no** `View repo` link — they get `<span class="no-link">Private repo, walkthrough on request</span>`.
- Image budgets: desktop cards ≤ 120 KB each (1200×750), SOS portrait ≤ 100 KB.
- Every `<img>` has `alt`, `width`, `height`, `loading="lazy"`.
- Copy is English, matching the current editorial voice; no invented metrics, users, or results.

## Review Focus

- JavaScript disabled: cards, images, and links still render (the page must not depend on JS for content).
- `api.github.com` unreachable or slow: "Latest on GitHub" degrades to its existing message instead of breaking the page.
- Image fails to load: `alt` text shows and the card does not collapse (intrinsic `width`/`height` present).
- Narrow viewport (360px) and 200% zoom: no horizontal scroll, card text never overlaps the image.
- Long stack strings ("Go 1.27, React 19, PostgreSQL, Inertia") and long project titles wrap inside the metadata column instead of overflowing.

---

### Task 1: Capture and prepare the three screenshots

**Files:**
- Create: `assets/kosthub.webp`, `assets/poscaffe.webp`, `assets/sos-alert.webp`
- Create (outside the repo): `/tmp/opencode/qa/` — Playwright scratch dir

**Interfaces:**
- Produces: three WebP files with exact names above, referenced later as `assets/<name>.webp`. Desktop ones are 1200×750; `sos-alert.webp` is portrait (≈780×1688, or a `390×844` @2x capture).

**Prerequisite (blocking):** POSCaffe needs a logged-in session. Either the owner supplies demo credentials for `pos.allert.my.id`, or run it locally: `docker` container `pos-db` is already up; `bun install && bun run db:migrate && bun run db:seed`, then create the first manager as described in `poscaffe/README.md` ("Pengguna pertama"). KostHub runs locally against `postgres://postgres:postgres@localhost:5432/kosthub` (reuse the `pos-db` container, create the database), run migrations and seeders from `kosthub/database/`, then create one owner account.

- [ ] **Step 1: Install Playwright outside the repo**

```bash
mkdir -p /tmp/opencode/qa && cd /tmp/opencode/qa
bun init -y >/dev/null && bun add playwright
ls /data/home/.cache/ms-playwright   # browsers already cached; no download needed
```

- [ ] **Step 2: Serve the portfolio locally for later tasks**

```bash
cd /data/workspace/portfolio && python3 -m http.server 8099
```

Expected: `http://localhost:8099/` serves the current page.

- [ ] **Step 3: Capture POSCaffe at 1440×900, DSF 2**

Script `/tmp/opencode/qa/shot.mjs`, run with `node shot.mjs poscaffe`, logs in with the credentials in `process.env.POS_USER` / `POS_PASS`, navigates to the busiest manager screen (orders/cashier), waits for network idle, and writes `/tmp/opencode/qa/poscaffe.png` at 1440×900 with `deviceScaleFactor: 2`.

Expected: PNG present, shows real app chrome (sidebar/header), no loading spinner, no real customer data.

- [ ] **Step 4: Capture KostHub dashboard the same way**

Expected: PNG shows revenue chart, occupancy, and the unpaid list. If the app cannot build or log in within 30 minutes, record the reason in the spec's risk section and ship KostHub as a text-only ledger row: same copy, no image, no `Live`.

- [ ] **Step 5: Reuse the SOS capture**

Source: `/data/workspace/sos-alert-screens/sos-alert-home-map.png` (780×1688, already shows the 1 km radius and the SOS button). No crop of the UI; trim whitespace only if present.

- [ ] **Step 6: Encode to WebP within budget**

```bash
cd /data/workspace/portfolio
mkdir -p assets
# desktop: downscale 2400x1500 -> 1200x750, quality 80
cwebp -q 80 -resize 1200 750 /tmp/opencode/qa/poscaffe.png -o assets/poscaffe.webp
cwebp -q 80 -resize 1200 750 /tmp/opencode/qa/kosthub.png  -o assets/kosthub.webp
cwebp -q 78 /data/workspace/sos-alert-screens/sos-alert-home-map.png -o assets/sos-alert.webp
ls -l assets/
```

Expected: `kosthub.webp` and `poscaffe.webp` ≤ 120 KB, `sos-alert.webp` ≤ 100 KB. If over, lower quality to 72 before lowering dimensions.

- [ ] **Step 7: Verify dimensions**

```bash
cd /data/workspace/portfolio
for f in assets/*.webp; do printf "%s " "$f"; webpinfo "$f" | grep -m1 -o "Canvas: [0-9]* x [0-9]*"; done
```

Expected: 1200×750 for the two desktop files, portrait for `sos-alert.webp`.

- [ ] **Step 8: Commit**

```bash
git add assets && git commit -m "assets: project screenshots for KostHub, POSCaffe, SOS Alert"
```

---

### Task 2: QA checker script

**Files:**
- Create: `scripts/check-page.mjs`

**Interfaces:**
- Produces: `node scripts/check-page.mjs` exits `0` when the page passes and non-zero with one line per failure. Checks: every `href` that starts with `http` answers 200 (10s timeout, follows redirects); every `src`/`href` that is a local path exists on disk; every `<img>` has `alt`, `width`, `height`, `loading`; every `assets/*.webp` is within budget; the set of forbidden strings (`Backend developer in Go`, `Hiring for a backend Go role`, `poscafeblessgym.vercel.app`, `portfolio-psi-smoky-19.vercel.app`) appears zero times.

- [ ] **Step 1: Write the checker**

Implementation rules (one function per check, plain `node:fs` + `fetch`, no dependencies): parse `index.html` with regexes for `href="([^"]+)"`, `src="([^"]+)"`, `<img[^>]*>`; skip `mailto:`, `tel:`, `#` anchors, and `fonts.googleapis.com` / `fonts.gstatic.com` (third-party CDN, checked once manually). Failures print `FAIL <check>: <detail>`; success prints `PASS <check>`; exit code is `failures.length ? 1 : 0`.

- [ ] **Step 2: Run it and confirm it fails for the right reasons**

```bash
cd /data/workspace/portfolio && node scripts/check-page.mjs; echo "exit=$?"
```

Expected: FAIL on the forbidden "backend Go" strings (the repositioning has not happened yet). No crash: if it throws instead of reporting, fix the parser first.

- [ ] **Step 3: Commit**

```bash
git add scripts/check-page.mjs && git commit -m "test: add page checks for links, assets, alt text, and removed claims"
```

---

### Task 3: Card layout for the three featured projects

**Files:**
- Modify: `index.html` — CSS after the `.ledger-foot` rules (~line 176) and the responsive block (~line 267); markup inside `<div class="ledger">` (~line 340)

**Interfaces:**
- Consumes: `assets/*.webp` from Task 1.
- Produces: CSS classes `.entry-card`, `.entry-shot`, `.entry-main`, and markup that later tasks only edit text within. Card order: KostHub, POSCaffe, SOS Alert, then the text rows.

**Markup skeleton (repeat per card, exact class names):**

```html
<article class="entry entry-card">
  <div class="entry-shot">
    <img src="assets/kosthub.webp" width="1200" height="750" loading="lazy"
         alt="KostHub dashboard: six months of revenue, occupancy, and the tenants still short on this month's rent">
  </div>
  <div class="entry-main">
    <div class="entry-meta"><strong>2026</strong>Go 1.27, React 19, PostgreSQL, Inertia</div>
    <h3>KostHub</h3>
    <p>…</p>
    <ul>…</ul>
    <div class="entry-links">
      <span class="no-link">Private repo, walkthrough on request</span>
    </div>
  </div>
</article>
```

SOS card uses `class="entry entry-card entry-card-tall"` and `width="780" height="1688"`; its links row is `<a class="entry-link" href="https://sos.allert.my.id/" target="_blank" rel="noopener">Live</a> <a class="entry-link" href="https://github.com/khairulharu/sos-allert-be" target="_blank" rel="noopener">View repo</a>`. POSCaffe's links row is `Live` + the private-repo span.

**CSS to add:**

```css
.entry-card{grid-template-columns:minmax(0,5fr) minmax(0,7fr); gap:32px}
.entry-shot{border:1px solid var(--line); background:var(--pale); overflow:hidden}
.entry-shot img{display:block; width:100%; height:auto}
.entry-card .entry-shot{aspect-ratio:16/10}
.entry-card .entry-shot img{height:100%; object-fit:cover}
.entry-card-tall .entry-shot{aspect-ratio:auto; display:flex; align-items:center; justify-content:center; height:480px}
.entry-card-tall .entry-shot img{height:100%; object-fit:contain; max-height:none; width:auto; max-width:100%}
.entry-main{display:flex; flex-direction:column; gap:0}
.entry-links{display:flex; gap:18px; align-items:baseline; flex-wrap:wrap; margin-top:14px}
@media (max-width: 860px){
  .entry-card{grid-template-columns:1fr; gap:16px}
  .entry-card-tall .entry-shot{height:420px}
}
```

- [ ] **Step 1: Insert CSS**

Add the block above after `.ledger-foot a{…}`.

- [ ] **Step 2: Insert the three cards**

Order and links exactly as stated above; keep the existing `<article class="entry">` rows for Sales & inventory and E-Wallet below them.

- [ ] **Step 3: Run the checker**

```bash
cd /data/workspace/portfolio && node scripts/check-page.mjs; echo "exit=$?"
```

Expected: image/alt/size checks PASS; the forbidden-copy check still FAILs (Task 4 fixes it).

- [ ] **Step 4: Screenshot the section at two widths**

With `python3 -m http.server 8099` running, use Playwright to capture `http://localhost:8099/#work` at 1440×900 and 390×844. Expected: image left / text right at 1440; image above text at 390; no horizontal scrollbar (`document.documentElement.scrollWidth === clientWidth`); zero console errors.

- [ ] **Step 5: Check the failure modes from Review Focus**

Playwright: block `**/api.github.com/**` and reload (page still renders, Latest section shows its fallback), then `page.emulateMedia({media:'print'})` and confirm cards still visible, then set `deviceScaleFactor` 1 with 200% zoom via `document.body.style.zoom='2'` and confirm no overlap.

- [ ] **Step 6: Commit**

```bash
git add index.html && git commit -m "feat: screenshot cards for KostHub, POSCaffe, and SOS Alert"
```

---

### Task 4: Reposition the page copy

**Files:**
- Modify: `index.html` — `<title>`, meta description, hero (~line 296), `.routes` (~line 306), "How I work" (~line 315), entries text, Stack (~line 478), contact heading (~line 491)

**Interfaces:**
- Consumes: card markup from Task 3.
- Produces: final copy; no other task edits text.

**Exact copy:**

- `<title>`: `Khairul Aswad — Full-stack developer, Go and React`
- meta description: `Khairul Aswad builds products end to end: Go and PostgreSQL on the server, React and Next.js in the browser. Selected work, experience, and contact. Based in Bali, Indonesia.`
- Eyebrow: `Full-stack developer — Go backend, React frontend — Bali, Indonesia`
- `h1`: `Products built end to end: Go behind, React in front.`
- Lede paragraph 1: `I am Khairul Aswad, a full-stack developer. I build the parts that hold a product together — the data model, the API, and the screen people actually use — and I ship them. KostHub, POSCaffe, and SOS Alert below are running software, not sketches.`
- Lede paragraph 2: `Go and PostgreSQL on the server, React, Next.js, and Inertia in the browser. Code is linked wherever a repository is public; where it is not, the work is shown as it runs.`
- `.routes`: `scope per kost` / `kosthub, Go and React 19` · `prisma migrate deploy` / `poscaffe, Next.js and Supabase` · `GEOSEARCH radius 1 km` / `sos-allert-be, Redis geospatial`
- "How I work" intro: `Three habits, each tied to a project below. If a habit does not show up in the work, it does not belong here.` (unchanged) and the three items:
  1. `Start from the data model` — `In KostHub the shape of the product is a hierarchy: owner, kost, room, tenant, bill. One package decides which kost a query may touch, so a wrong id returns 404 instead of another owner's rooms. The data model came first; the screens followed it.`
  2. `Test the hard part first` — `Distance, expiry, and filtering are where an SOS feature goes quietly wrong, so those tests exist before the notification gateway does. The gateway starts as a stub that logs its recipients, and the real provider comes later.`
  3. `Keep the surface small` — `POSCaffe has two roles and one codebase. A barista sells and closes their own shift; a manager sees reports, menu, commissions, and voids, and never sees the barista screen. One boundary, enforced in routing, keeps the rest simple.`
- KostHub entry: h3 `KostHub`; meta `2026` + `Go 1.27, React 19, PostgreSQL, Inertia`; p `A multi-tenant manager for kost (rental housing). One installation serves many owners: each owner sees only their own properties, rooms, tenants, and bills.`; bullets `Every query is scoped per property through a single scope package, so another owner's data returns 404 rather than a filtered list.` and `Monthly rent targets and arrears are derived from active tenants and recorded payments, so there is no manual invoice status to get wrong.`
- POSCaffe entry: h3 `POSCaffe`; meta `2026` + `Next.js, TypeScript, Prisma, Supabase`; p `A cashier POS for a café: counter orders and payments, shifts with cash reconciliation, barista commission, and reports for the manager.`; bullets `Two roles in one codebase: baristas sell and close their own shifts, while managers get reports, menu, commissions, users, and voids.` and `Shift close reconciles counted cash against recorded sales, and the shift's commission is computed from what was actually sold.`
- SOS Alert entry: h3 `SOS Alert`; meta `2026` + `Go, Redis, PostgreSQL, Svelte`; p `A realtime SOS feature: holding the button notifies everyone within 1 km, shows the reporter's location, and records the alert for audit.`; bullets `Redis geospatial storage with GEOSEARCH for nearby users, replacing a Haversine check in the use case.` and `A Svelte frontend on the same API, with the alert screen, countdown, and responder map shown below.`
- Sales & inventory row: unchanged text, keep `Client work, no public repo`.
- E-Wallet row: unchanged.
- `.ledger-foot`: `More on GitHub: stockflow-test, mock-shipping-provider, and learning repositories.` linking to `https://github.com/khairulharu?tab=repositories`.
- Stack: Languages `Go, TypeScript, JavaScript, Dart`; Frameworks `Next.js, React, Inertia, Svelte, Fiber, Flutter`; Databases `PostgreSQL, Redis, Supabase, Prisma, MySQL, Tarantool, ClickHouse`; Tools `Git, Docker, Bun, RabbitMQ, VS Code`.
- Contact heading: `Building a product end to end, or hiring full-stack? Start with the work, then write to me.`
- Footer and license line: unchanged.

- [ ] **Step 1: Apply the copy edits**

- [ ] **Step 2: Run the checker**

```bash
cd /data/workspace/portfolio && node scripts/check-page.mjs; echo "exit=$?"
```

Expected: every check PASS, exit 0. If the forbidden-string check fails, grep for the exact phrase it names and remove the leftover.

- [ ] **Step 3: Confirm the narrative has no orphans**

Search `index.html` for `Go backend`, `backend role`, `three habits` and read each hit: every claim must be supported by a task-visible project. Expected: no leftover claim promising a Go-backend-only role.

- [ ] **Step 4: Commit**

```bash
git add index.html && git commit -m "copy: reposition khairul.cv as a full-stack developer"
```

---

### Task 5: Stop "Latest on GitHub" duplicating the featured cards

**Files:**
- Modify: `index.html` — the fetch/render module (~lines 690–760)

**Interfaces:**
- Consumes: existing `fetch` of `https://api.github.com/users/khairulharu/repos?...` and its render loop.
- Produces: a module-level `const FEATURED_REPOS = new Set(["sos-allert-be", "sos-allert-fe"]);` applied to the repo list before rendering.

- [ ] **Step 1: Add the filter**

Filter with `repos.filter(r => !FEATURED_REPOS.has(r.name))` immediately after the response is parsed, before slicing to five.

- [ ] **Step 2: Verify no duplicate appears**

Playwright, with network: load the page, wait for the Latest list, then assert every repository name in `#latest a` appears at most once, and that `sos-allert-be` / `sos-allert-fe` appear only in the cards above.

- [ ] **Step 3: Verify the fallback still works**

Playwright blocking `**/api.github.com/**`: the page still renders and the Latest section shows its existing message. Expected: no uncaught console error.

- [ ] **Step 4: Commit**

```bash
git add index.html && git commit -m "fix: keep featured repositories out of the auto-loaded list"
```

---

### Task 6: Full quality pass

**Files:**
- Modify: `index.html` only if a check fails

- [ ] **Step 1: Run everything**

```bash
cd /data/workspace/portfolio
node scripts/check-page.mjs; echo "checker exit=$?"
du -ch index.html assets/*.webp | tail -1
```

Expected: exit 0; total ≤ 500 KB.

- [ ] **Step 2: Accessibility sweep**

Playwright: assert one `<h1>`, headings in order (`h1 → h2 → h3`), every `img` has non-empty `alt`, every link has discernible text, and Tab reaches the three card links in order. Expected: all true.

- [ ] **Step 3: Responsive sweep**

Screenshots at 1440×900, 1024×768, 390×844 and 360×800 with `document.documentElement.scrollWidth === clientWidth` at each width. At 360px, assert the longest `.entry-meta` string (`Go 1.27, React 19, PostgreSQL, Inertia`) has `scrollWidth <= clientWidth + 1` inside its column. Expected: no horizontal scroll; cards stack below 860px; metadata wraps instead of overflowing.

- [ ] **Step 4: JS-disabled sweep**

Playwright with `javaScriptEnabled: false`: cards, images, and links still present in the DOM.

- [ ] **Step 5: Commit any fixes**

```bash
git add -A && git commit -m "fix: quality pass on layout, accessibility, and weight"
```

---

### Task 7: Release and verify live

**Files:** none in the repo (git push + GitHub repo metadata)

- [ ] **Step 1: Push**

```bash
cd /data/workspace/portfolio && git push origin main
```

- [ ] **Step 2: Wait for the Vercel deployment, then verify**

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://khairul.cv
for a in kosthub poscaffe sos-alert; do curl -s -o /dev/null -w "$a %{http_code} %{size_download}\n" "https://khairul.cv/assets/$a.webp"; done
node scripts/check-page.mjs; echo "exit=$?"
```

Expected: `200` for the page, `200` for all three images, checker exit 0 against the live URLs.

- [ ] **Step 3: Update repo metadata**

```bash
gh repo edit khairulharu/portfolio \
  --description "Portfolio site for Khairul Aswad, full-stack developer: Go, React, Next.js." \
  --homepage "https://khairul.cv"
gh repo edit khairulharu/poscaffe --homepage "https://pos.allert.my.id"
```

- [ ] **Step 4: Report**

State the live URL, the three image sizes, and confirm zero dead links. Leave `allert.my.id` untouched and mention it is still serving an older copy of the portfolio.
