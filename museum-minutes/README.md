# Museum Minutes

Three original museum-themed logic puzzles, with optional hints, answer explanations and a free, non-binding interest survey.

[Play the live game](https://museum-minutes.pages.dev/).

## Build and test

From this directory:

```sh
python3 build.py
python3 test.py
(cd src && node test.cjs)
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000/. Serve or deploy the contents of `dist/` at a site's root, so the absolute route links resolve correctly. The production site is a separate Cloudflare Pages project. This standalone game has no backend, payment flow, account sign-in or credentials. Its live site may use anonymous aggregate page statistics.

`src/index.html` is the original one-page game. The build generates the multi-route public preview in `dist/`. The game was created with AI assistance and logic-checked.
