# The product film

The film under the hero on the home page: the real desktop app, recorded with
sample accounts and projects, edited into a 36-second silent loop.

To re-shoot it after a release of the app (macOS, with Rust, ffmpeg and Chrome):

```bash
scripts/film/capture/record.sh ../Multigravity /tmp/mg-film
node scripts/film/render.mjs /tmp/mg-film/take
```

- `capture/` records the take. It builds a copy of the app with a scripted
  demo engine and a "director" (`crates/mg-desktop/src/film.rs` in
  `app.patch`) that types, approves and reviews by itself while saving the
  window's frames. The window opens off the side of the screen. The accounts,
  the quota running out and the agent's answers are scripted; the interface,
  the account handoff, the worktree, the diff and the merge are the app's own.
- `film.html` is the edit: camera moves, captions, pointer and end card. Its
  timing follows the marks the director writes, so a new take needs no retiming.
  `node scripts/film/render.mjs <take> 4 12.5` renders single moments to check.
- After a render, check the chapter times in `src/content/tour.ts`.

If `app.patch` no longer applies to a newer version of the app, the places it
touches are small: one message, one field, one subscription and the engine switch.
