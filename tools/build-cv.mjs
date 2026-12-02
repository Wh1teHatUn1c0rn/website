// Builds cv.html, and the schema.org Person block in index.html, from data.js.
//
//   node tools/build-cv.mjs          write cv.html and update index.html
//   node tools/build-cv.mjs --check  exit 1 if either is out of date (run before deploying)
//
// The output depends only on data.js, never on the date, so --check is reliable.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(readFileSync(join(root, 'data.js'), 'utf8'), sandbox);
const D = sandbox.window.OUC;
const { LINKS, PROFILE, SINCE, EDUCATION, TRAINING, STACK, SKILL_MATRIX, EXPERIENCE,
  INTERVIEWS, CERTS, ASSESSMENTS, PROJECTS, RECOMMENDATIONS } = D;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// the terminal's rich-text tokens, reduced to their visible text
const text = (s) => String(s)
  .replace(/<<([^|>]+)(?:\|([^>]+))?>>/g, (_, cmd, label) => label || cmd)
  .replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1')
  .replace(/\{\{[\w-]+:([^}]*)\}\}/g, '$1');
const t = (s) => esc(text(s));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
  'October', 'November', 'December'];
const sinceText = ([y]) => String(y);
// month names are lower case in the terminal; a CV capitalises them
const caps = (s) => s.replace(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/g,
  (m) => m[0].toUpperCase() + m.slice(1));
const host = (url) => url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
const employer = EXPERIENCE[0].org.split(',')[0];

/* ---------------------------------------------------------------- schema.org Person */

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: PROFILE.name,
  alternateName: PROFILE.name.normalize('NFD').replace(/[̀-ͯ]/g, ''),
  jobTitle: PROFILE.title,
  description: text(PROFILE.summary),
  url: LINKS.site,
  email: 'mailto:' + LINKS.email,
  address: { '@type': 'PostalAddress', addressLocality: PROFILE.city, addressCountry: PROFILE.countryCode },
  worksFor: { '@type': 'Organization', name: employer },
  alumniOf: EDUCATION.map((e) => ({ '@type': 'CollegeOrUniversity', name: e.school })),
  knowsAbout: SKILL_MATRIX.filter(([, level]) => level >= 4).map(([name]) => name),
  sameAs: [LINKS.linkedin, LINKS.github, LINKS.youtube],
};
// JSON inside <script>: escape "<" so no string can close the element
const personJson = JSON.stringify(person, null, 2).replace(/</g, '\\u003c');
const personBlock = (indent) => '<script type="application/ld+json">\n' +
  personJson.split('\n').map((l) => indent + l).join('\n') + '\n' + indent + '</script>';

/* ---------------------------------------------------------------- cv.html */

const LEVELS = { 5: 'Expert', 4: 'Advanced', 3: 'Solid' };
const skillGroups = Object.entries(LEVELS).sort((a, b) => b[0] - a[0]).map(([lvl, label]) => ({
  label,
  names: SKILL_MATRIX.filter(([, level]) => level === Number(lvl)).map(([name]) => name),
})).filter((g) => g.names.length);

const section = (id, title, body) => `
    <section aria-labelledby="${id}">
      <h2 id="${id}">${esc(title)}</h2>
${body}
    </section>`;

// career highlights only: the roles marked highlight in data.js
const experience = EXPERIENCE.filter((job) => job.highlight).map((job) => `      <article class="entry">
        <p class="when">${t(job.when)}</p>
        <div>
          <h3>${t(job.role)} <span class="org">${t(job.org)}</span></h3>${job.points.length ? `
          <ul>
${job.points.map((p) => `            <li>${t(p)}</li>`).join('\n')}
          </ul>` : ''}
        </div>
      </article>`).join('\n');

const skills = `      <dl class="pairs">
${skillGroups.map((g) => `        <dt>${esc(g.label)}</dt>\n        <dd>${g.names.map(esc).join(', ')}</dd>`).join('\n')}
      </dl>
      <h3 class="sub">Tools</h3>
      <dl class="pairs">
${STACK.map(([grp, tools]) => `        <dt>${esc(grp)}</dt>\n        <dd>${tools.map((x) => esc(x.replace(/-/g, ' '))).join(', ')}</dd>`).join('\n')}
      </dl>`;

const projects = `      <ul class="projects">
${PROJECTS.map((p) => `        <li>
          <h3><a href="${esc(LINKS.github + '/' + p.repo)}">${esc(p.repo.replace(/_/g, ' '))}</a> <span class="org">${t(p.meta)}</span></h3>
          <p>${t(p.what)}</p>
        </li>`).join('\n')}
      </ul>`;

const credentials = `      <dl class="pairs">
        <dt>Certifications</dt>
        <dd>
          <ul class="plain">
${CERTS.map((c) => `            <li>${t(c)}</li>`).join('\n')}
          </ul>
        </dd>
${EDUCATION.map((e) => `        <dt>Education</dt>\n        <dd>${esc(e.school)}, ${esc(e.field)}</dd>`).join('\n')}
        <dt>Assessments</dt>
        <dd>${t(ASSESSMENTS)}.</dd>
        <dt>Training</dt>
        <dd>${t(TRAINING)}</dd>
        <dt>Interviews</dt>
        <dd>${INTERVIEWS.map(([label, url]) => `<a href="${esc(url)}">${esc(label)}</a>`).join('<br>')}</dd>
      </dl>`;

// the letters in full, word for word
const recommendations = RECOMMENDATIONS.map((r) => `      <figure class="quote">
        <blockquote>
${r.letter.map((p) => `          <p>${t(p)}</p>`).join('\n')}
        </blockquote>
        <figcaption><span class="who">${t(r.who)}</span>, ${esc(caps(text(r.role)))}. ${esc(caps(text(r.note[0].toUpperCase() + r.note.slice(1))))}.</figcaption>
      </figure>`).join('\n');

// the CV's profile: the short summary; the career story is the Experience section
const profile = [PROFILE.summary];

const since = `IT since ${sinceText(SINCE.it)}, security since ${sinceText(SINCE.security)}, offensive security since ${MONTHS[SINCE.offensive[1]]} ${SINCE.offensive[0]}.`;

const cvHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(PROFILE.name)}: CV | ${esc(PROFILE.title)}</title>
  <meta name="description" content="${esc(PROFILE.name)}, ${esc(PROFILE.title.toLowerCase())} in ${esc(PROFILE.city)}. ${esc(since)}">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta name="theme-color" content="#07060d">
  <link rel="canonical" href="${esc(LINKS.site)}cv">
  <meta property="og:type" content="profile">
  <meta property="og:url" content="${esc(LINKS.site)}cv">
  <meta property="og:title" content="${esc(PROFILE.name)}: CV">
  <meta property="og:description" content="${esc(PROFILE.title)}. ${esc(since)}">
  <meta property="og:image" content="${esc(LINKS.site)}og.png">
  <link rel="icon" type="image/png" href="favicon.png">
  <link rel="stylesheet" href="cv.css">
  <!-- not deferred: it hides the page for the intro before the first paint -->
  <script src="cv.js"></script>
  ${personBlock('  ').trimStart()}
</head>
<body>
  <!-- generated by tools/build-cv.mjs from data.js: edit data.js, not this file -->
  <nav class="bar" aria-label="Site">
    <a href="/">${esc(host(LINKS.site))}</a>
    <button type="button" id="print" hidden>Print or save as PDF</button>
  </nav>

  <header class="head">
    <h1>${esc(PROFILE.name)}</h1>
    <p class="title">${esc(PROFILE.title)}</p>
    <p class="meta">${esc(PROFILE.crew)}. ${esc(PROFILE.city)}, ${esc(PROFILE.country)}. ${esc(since)}</p>
    <ul class="contact">
      <li><a href="mailto:${esc(LINKS.email)}">${esc(LINKS.email)}</a></li>
      <li><a href="${esc(LINKS.linkedin)}">${esc(host(LINKS.linkedin))}</a></li>
      <li><a href="${esc(LINKS.github)}">${esc(host(LINKS.github))}</a></li>
      <li><a href="${esc(LINKS.site)}">${esc(host(LINKS.site))}</a></li>
    </ul>
  </header>

  <main>${section('profile', 'Profile', profile.map((p) => `      <p>${t(p)}</p>`).join('\n'))}
${section('experience', 'Experience highlights', experience)}
${section('skills', 'Skills', skills)}
${section('projects', 'Open source', projects)}
${section('credentials', 'Certifications and education', credentials)}
${section('recommendations', 'Recommendations', recommendations)}
  </main>

  <footer class="foot">
    <p>The same content lives in the terminal at <a href="/">${esc(host(LINKS.site))}</a>. Type <code>help</code> there.</p>
  </footer>
</body>
</html>
`;

/* ---------------------------------------------------------------- write or check */

const indexPath = join(root, 'index.html');
const index = readFileSync(indexPath, 'utf8').replace(/\r\n/g, '\n');
const START = '<!-- person:start (generated by tools/build-cv.mjs) -->';
const END = '<!-- person:end -->';
const a = index.indexOf(START), b = index.indexOf(END);
if (a < 0 || b < a) throw new Error('index.html is missing the person:start / person:end markers');
const newIndex = index.slice(0, a + START.length) + '\n  ' + personBlock('  ') + '\n  ' + index.slice(b);

const outputs = [[join(root, 'cv.html'), cvHtml], [indexPath, newIndex]];
if (process.argv.includes('--check')) {
  const stale = outputs.filter(([p, want]) => {
    try { return readFileSync(p, 'utf8').replace(/\r\n/g, '\n') !== want; } catch { return true; }
  });
  if (stale.length) {
    console.error('out of date: ' + stale.map(([p]) => p.slice(root.length + 1)).join(', ') + '. Run: node tools/build-cv.mjs');
    process.exit(1);
  }
  console.log('cv.html and index.html are up to date with data.js');
} else {
  for (const [p, content] of outputs) writeFileSync(p, content);
  console.log('wrote cv.html and the Person block in index.html');
}
