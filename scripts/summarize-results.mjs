// Turns Playwright's JSON report into a short HTML/Markdown summary for the
// failure email and the GitHub job summary.
// Usage: node scripts/summarize-results.mjs test-results/results.json out-dir
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const [, , input = 'test-results/results.json', outDir = 'test-results'] = process.argv;
const report = JSON.parse(readFileSync(input, 'utf8'));
const runUrl = process.env.RUN_URL ?? '';
const baseUrl = process.env.BASE_URL ?? 'https://www.jollyanime.com';

const failures = [];
const flaky = [];
const walk = (suite, path = []) => {
  const here = suite.title ? [...path, suite.title] : path;
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests ?? []) {
      const title = [...here.slice(1), spec.title].join(' › ');
      const project = t.projectName;
      if (t.status === 'unexpected') {
        const last = t.results.at(-1);
        const error = (last?.error?.message ?? last?.errors?.[0]?.message ?? '').replace(/\u001b\[[0-9;]*m/g, '');
        failures.push({ title, project, file: spec.file, line: spec.line, error: error.split('\n').slice(0, 6).join('\n') });
      } else if (t.status === 'flaky') {
        flaky.push({ title, project });
      }
    }
  }
  for (const child of suite.suites ?? []) walk(child, here);
};
report.suites.forEach((s) => walk(s));

const st = report.stats ?? {};
const passed = st.expected ?? 0;
const failed = st.unexpected ?? failures.length;
const skipped = st.skipped ?? 0;
const duration = Math.round((st.duration ?? 0) / 1000);
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

const subject = failed
  ? `❌ JollyAnime e2e: ${failed} failing test${failed === 1 ? '' : 's'}`
  : `✅ JollyAnime e2e: all ${passed} tests passed`;

const html = `<!doctype html><html><body style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#222;max-width:760px">
<h2 style="margin:0 0 8px">${esc(subject)}</h2>
<p style="margin:0 0 16px;color:#555">Site: ${esc(baseUrl)} · ${passed} passed · ${failed} failed · ${flaky.length} flaky · ${skipped} skipped · ${duration}s</p>
${failures.length ? `<h3>Failures</h3>` + failures.map((f) => `
<div style="border-left:4px solid #d33;padding:8px 12px;margin:0 0 12px;background:#fff5f5">
<b>${esc(f.title)}</b> <span style="color:#777">[${esc(f.project)}] ${esc(f.file)}:${f.line}</span>
<pre style="white-space:pre-wrap;font-size:12px;margin:6px 0 0">${esc(f.error)}</pre></div>`).join('') : ''}
${flaky.length ? `<h3>Flaky (passed on retry)</h3><ul>${flaky.map((f) => `<li>${esc(f.title)} [${esc(f.project)}]</li>`).join('')}</ul>` : ''}
<p>The full HTML report (screenshots, videos, traces) is attached as <code>playwright-report.zip</code>${runUrl ? ` and on the <a href="${esc(runUrl)}">GitHub Actions run</a>` : ''}. Unzip it and open <code>index.html</code>.</p>
</body></html>`;

const md = [`## ${subject}`, '', `${passed} passed · ${failed} failed · ${flaky.length} flaky · ${skipped} skipped · ${duration}s`, '',
  ...failures.map((f) => `- **${f.title}** \`[${f.project}]\` ${f.file}:${f.line}\n  \`\`\`\n  ${f.error.split('\n').join('\n  ')}\n  \`\`\``),
  ...(flaky.length ? ['', '**Flaky:**', ...flaky.map((f) => `- ${f.title} \`[${f.project}]\``)] : []),
].join('\n');

mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/summary.html`, html);
writeFileSync(`${outDir}/summary.md`, md);
writeFileSync(`${outDir}/subject.txt`, subject);
console.log(subject);
