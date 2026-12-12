# Larkspur House

- Use Node 22.13+ and `npm ci`. Run `npm run check` for lint, tests, and the offline build.
- Run `npm run play` for a Chrome smoke test or `npm run play:all` for every discovery, instrument, window, lock and the ending. Both build first and use an isolated profile. Use `npm run touch` after input changes.
- Run `npm run scenes` to inspect desktop and mobile screenshots in `screenshots/`. Check lighting, readable clues and unobstructed interactions by eye.
- Keep plant and clue IDs stable across saves. Pair content edits in `src/story.js` with independent moves in `tests/walkthrough.js`.
- The gift is one offline HTML file. Keep assets local. Edit source files and rebuild with `npm run gift`.
