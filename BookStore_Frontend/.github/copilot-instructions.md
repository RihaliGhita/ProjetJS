# Copilot / AI Agent Instructions for E-Book Store

Purpose: make an AI coding agent productive in this small static web app.

Quick repo summary
- A minimal **static frontend app** (no build system, no package.json). Open `src/view/*.html` in a browser or use a simple static server (e.g. Live Server, `python -m http.server`, or `npx serve`).
- Key directories:
  - `src/view/` — HTML pages (`auth.html`, `book.html`)
  - `src/controller/` — frontend JS that manipulates DOM (`auth.js`, `BOOK.js`)
  - `src/model/` — simple data files (`data.js`)
  - `assets/`, `src/css/` — images and styles

Important high-level observations (read before making changes)
- There are currently two separate book data sources:
  - `src/model/data.js` defines a `Books` array (but does not export it)
  - `src/controller/BOOK.js` defines a `books` array used for rendering/filtering
  Consolidate to a single source of truth before adding features.
- The project is implemented in plain browser JavaScript and relies on DOM IDs to connect UI and logic (e.g., `searchInput`, `categoryFilter`, `bookList`, `entrerBtn`, `cartItems`, `orderForm`).
- Authentication is a front-end stub with **hardcoded credentials** in `src/controller/auth.js`. This is acceptable for the exercise but note it for any security work.

Concrete agent tasks / suggestions (prioritized)
1. Fix/implement search + category filter
   - File: `src/controller/BOOK.js`
   - Implement `filterBooks()` to read `searchInput.value` and `categoryFilter.value`, filter books by `titre`, `auteur`, or `categorie`, and call a `renderBooks(filtered)` helper to populate `#bookList`.
   - Example pattern: loop over books, create DOM nodes, attach `add-to-cart` click handlers.
2. Consolidate book data
   - Make `src/model/data.js` the single source. Export `Books` or expose it to the global window (keep changes minimal — the project has no bundler).
   - Update `BOOK.js` to use the consolidated source instead of duplicating data.
3. Cart & persistence
   - Use `localStorage` to persist cart items. Update `#cartItems` and `#totalPrice` on changes. Add `clearCart` handler (file: `BOOK.js`).
4. Improve order form validation & UX
   - Validate `#orderForm` fields before submitting. Show success/error messages in `#orderMessage`.
5. Replace hardcoded auth in future work
   - If adding a backend, remove hardcoded credentials in `src/controller/auth.js` and replace with fetch calls to an auth endpoint.

Project-specific conventions and patterns
- UI text and filenames use French labels and variables (`titre`, `auteur`, `categorie`, `prix`). Keep naming consistent when adding fields.
- HTML uses ID-based wiring (avoid changing IDs without updating JS selectors).
- Images are referenced relative to `/assets/` or with relative paths in `data.js` (some images are empty strings — add assets or fallback icons).

Debugging & running
- No build step — run files directly. Recommended workflows:
  - Use VS Code Live Server extension for quick dev server
  - Or from repo root: `python -m http.server 5500` (then open http://localhost:5500/src/view/book.html)
- Use the browser console to diagnose JS errors or missing DOM IDs.

Quality notes & small fix rules (do these when editing)
- When you add exports/imports, prefer minimal-impact changes: use `window.Books = Books` if you don't add a bundler.
- Keep UI text language consistent (French in this project).
- Preserve existing DOM IDs and CSS class names when refactoring to avoid breaking views.

Examples of useful prompts for an agent working here
- "Implement `filterBooks()` in `src/controller/BOOK.js` to filter by title, author, and category and render to `#bookList` using `src/model/data.js` as source." 
- "Consolidate book data by exporting `Books` from `src/model/data.js` and update `BOOK.js` to use it (no bundler)." 
- "Add cart persistence using `localStorage`, and implement `clearCart` and `addToCart` handlers." 
- "Replace hardcoded auth with a small fetch-based stub that calls `/api/login` (server not present; mock responses in the frontend)."

Security & privacy
- This is a demo app — credentials are hardcoded; do not accept real user data or secrets in this repo.

If anything above is unclear or you'd like me to expand a section (testing, migration to modules, or adding CI), tell me which area to expand or any missing conventions to capture.✅
