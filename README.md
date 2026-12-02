# offsecvukmarkovic.com

The portfolio of Vuk Markovic, Offensive Unicorn Crew: a terminal you can type into, at
[www.offsecvukmarkovic.com](https://www.offsecvukmarkovic.com/), and a plain CV at
[/cv](https://www.offsecvukmarkovic.com/cv). Type `help` in the terminal to look around.

Plain HTML, CSS and JavaScript, with no build step on the server and no third-party scripts.

- `data.js`: the site's content (profile, experience, skills, projects, recommendations), shared
  by the terminal and the CV.
- `index.html`, `styles.css`, `main.js`: the terminal, its commands, and the background canvas
  (the logo drawn in hex glyphs, and Morphy's Opera Game replayed beside it).
- `cv.html`, `cv.css`, `cv.js`: the CV page. `cv.html` and the schema.org block in `index.html`
  are generated from `data.js`; do not edit them by hand.
- `tools/build-cv.mjs`: regenerates them. Not deployed (see `.vercelignore`).
- `404.html`, `404.js`: the not-found page.
- `vercel.json`: security headers (CSP, HSTS and others) and clean URLs for Vercel. `_headers`
  carries the same headers for Cloudflare Pages or Netlify.
- `.well-known/security.txt`: how to report a security issue.
- `fonts/`: JetBrains Mono and Martian Mono, self-hosted, with their OFL licences.

## Editing content

Change `data.js`, then regenerate the CV and check it:

```bash
node tools/build-cv.mjs
node tools/build-cv.mjs --check
```

## Run it locally

```bash
python -m http.server 8080
```

Then open http://localhost:8080 (the CV is at /cv.html locally). The live news panel loads
headlines from api.rss2json.com and hn.algolia.com; everything else is served from this folder.
