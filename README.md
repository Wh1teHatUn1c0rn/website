# offsecvukmarkovic.com

The portfolio of Vuk Markovic, Offensive Unicorn Crew: a terminal you can type into, at
[www.offsecvukmarkovic.com](https://www.offsecvukmarkovic.com/). Type `help` to look around.

Plain HTML, CSS and JavaScript, with no build step and no third-party scripts.

- `index.html`, `styles.css`, `main.js`: the terminal, its commands, and the background canvas
  (the logo drawn in hex glyphs, and Morphy's Opera Game replayed beside it).
- `404.html`, `404.js`: the not-found page.
- `vercel.json`: security headers (CSP, HSTS and others) for Vercel. `_headers` carries the same
  headers for Cloudflare Pages or Netlify.
- `.well-known/security.txt`: how to report a security issue.
- `fonts/`: JetBrains Mono and Martian Mono, self-hosted, with their OFL licences.

## Run it locally

```bash
python -m http.server 8080
```

Then open http://localhost:8080. The live news panel loads headlines from api.rss2json.com
and hn.algolia.com; everything else is served from this folder.
