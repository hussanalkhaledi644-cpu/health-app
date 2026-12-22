# Swollywoo

A gym app for one person's phone: four upper body sessions a week, about 85 minutes each, with no leg work, no deadlifts and nothing that loads an unsupported back. The painted background changes colour with the time of day.

It is a plain web app with no build step and no server. The workout log stays in the phone's own storage.

## Put it on an iPhone

1. Open the app's web address in Safari.
2. Tap Share, then **Add to Home Screen**.
3. Open it from the new icon. It works offline from then on.

## Work on it

```bash
npm start
```

```bash
npm test
```

| File | What it holds |
| --- | --- |
| `js/program.js` | Exercises, sessions, swaps, progression rules |
| `js/scene.js` | The background, its colours through the day, and Coach Skip |
| `js/figures.js` | Stick figure diagrams, drawn from joint angles and checked against the public domain [free-exercise-db](https://github.com/yuhonas/free-exercise-db) photos |
| `js/app.js` | Screens, logging, rest timer |
| `js/store.js` | Saving, loading and checking backups |
| `tools/icon.svg` | App icon source. Rebuild the images with `node tools/render-icons.cjs` |

After changing any file the app loads, raise `VERSION` in both `sw.js` and `js/app.js`. Installed copies check for a new version each time they are opened and update themselves, or ask first if a session is open.

The artwork is original, inspired by the look of BoJack Horseman. Fonts are Londrina Solid and Cabin, under the licences in `fonts/`.
