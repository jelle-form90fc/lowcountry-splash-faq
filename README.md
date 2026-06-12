# Lowcountry Splash FAQ

Standalone FAQ page for the Lowcountry Splash open-water swim.  
Deployed to **splash-faq.netlify.app** — the landing target for QR cards handed out at packet pickup.

## Run locally

Any static file server works:

```sh
npx serve .
# or
python3 -m http.server 8000
```

Open `http://localhost:3000` (serve) or `http://localhost:8000` (python).

## Deploy to Netlify

1. Push this repo to GitHub.
2. In Netlify → "Add new site" → "Import an existing project" → select the repo.
3. Build command: *(leave blank — no build step)*
4. Publish directory: `.`
5. Set the site name to `splash-faq` (so the URL is `splash-faq.netlify.app`).
6. Deploy.

The `netlify.toml` in the repo handles cache headers automatically.

## Edit FAQ content

All questions and answers live in **`data/faqs.json`**. Each entry looks like:

```json
{
  "id": "start-time",
  "category": "raceday",
  "popRank": 1,
  "question": "What time does the swim start?",
  "answer": "The 6-mile swim starts at 7:30 AM EDT...",
  "keywords": "start time when begin wave morning"
}
```

- **id** — unique slug (no spaces)
- **category** — one of: `raceday`, `course`, `safety`, `spectators`, `results`, `registration`, `volunteering`, `sponsorship`
- **popRank** — (optional) 1–8 for the "Popular" default view; lower = shown first
- **question** — the question text
- **answer** — the answer; HTML links are allowed (e.g. `<a href="...">text</a>`)
- **keywords** — space-separated search terms and synonyms

To update an answer: edit the JSON, push to GitHub, Netlify redeploys automatically.

## Contacts

- **General:** Mirjam Rutledge — 843-642-9232 / lowcountrysplash@gmail.com
- **Sponsorship:** Emily Murray — 704-575-7525 / director@sclaps.com
