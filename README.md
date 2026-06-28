# World Cup Bracket Builder

Pick your winners → generate a 1600×900 image → post it on X.

Single-page React app. No backend, no database, no auth. All data hardcoded.

---

## Fastest path to live (no terminal)

1. Go to **github.com** → **New repository** → name it `wc-bracket` → Create.
2. On the new repo page click **uploading an existing file**, then drag in
   **every file and folder from this project** (including the `src` folder).
   Commit.
3. Go to **vercel.com** → **Add New… → Project** → **Import** your `wc-bracket` repo.
4. Vercel auto-detects Vite. Leave everything default and click **Deploy**.
5. You get a live URL like `wc-bracket.vercel.app`. That's the link you post on X.

To use your own domain: Vercel project → **Settings → Domains → Add**.

---

## Run locally (optional)

Requires Node 18+.

```bash
npm install
npm run dev      # opens http://localhost:5173
npm run build    # production build into /dist
```

---

## How sharing works

X can't auto-attach a downloaded image to a tweet (browser security), so the flow is:

1. **Generate X Bracket Image** → downloads `my-world-cup-bracket.png`.
2. **Post on X** → opens the tweet composer with the text prefilled.
3. Attach the PNG you just downloaded. Post.

The **Copy post text** button is there if you'd rather paste manually.

---

## Customizing

- **Matchups / teams / flags:** edit `TEAMS` and `R32` at the top of `src/App.jsx`.
- **Footer handle / title on image:** search for `@ripchillpill` and
  `My World Cup Bracket` in `src/App.jsx`.
- **Colors:** neon green is `#39ff88`, purple accent is `#a98bff`.

No FIFA logos or official branding included.
