
# RosieTrack — Quality Pack

This pack adds opinionated configs to keep code **clean, consistent, testable**, and **safe**.

## What's inside
- **Formatting**: Prettier + EditorConfig
- **Linting**: ESLint (browser ESM), sensible rules
- **Testing**: Vitest (JS DOM env), sample test
- **CI**: GitHub Actions (format check, lint, test)
- **Netlify**: `netlify.toml` with basic security headers & SPA redirect
- **Firebase**: example `firestore.rules` to tighten security
- **.gitignore**: common ignores

## How to use
In your repository root (next to `index.html`):
1. Copy all files from this pack.
2. Run:
   ```bash
   npm i -D prettier eslint @eslint/js eslint-plugin-import vitest jsdom
   ```
3. Try the scripts:
   ```bash
   npm run format
   npm run lint
   npm test
   ```
4. Commit & push. CI will run automatically on GitHub.

> If you don't want tests, just skip `npm i -D vitest jsdom` and remove `test` script and `tests/` folder.
