#!/usr/bin/env node
// Read-only, narrowly scoped verifier. Run only from an independently trusted revision.
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const repo = 'vinicius-ssantos/certforge';
const base = '6d0f1a95a1c578a1351364eb1238ffa58a7329d4';
const head = '477834d268fc51cf249042c072ff9c9076932d7a';
const files = new Set([
  'content/audit-published-bank.mjs', 'content/audit-published-bank.sql',
  'content/audit-published-bank.test.mjs', 'docs/audits/2026-12-02-published-bank-529/README.md',
  'docs/audits/2026-12-02-published-bank-529/inventory.jsonl',
  ...['.openspec.yaml','design.md','proposal.md','specs/content-review-integrity/spec.md','tasks.md'].map(x => `openspec/changes/audit-published-question-bank-529/${x}`),
]);
const required = new Map([
  ['Java 25 / Maven verify', 'CI'], ['Web / lint, types, tests, build', 'CI'],
  ['End-to-end / Playwright', 'CI'], ['Secret scan / whole history', 'CI'],
  ['Release images / scan, checks and end-to-end', 'CI'],
  ['CodeQL / java-kotlin', 'CodeQL'], ['CodeQL / javascript-typescript', 'CodeQL'],
  ['CodeQL', 'analysis'],
]);
const fail = msg => { throw new Error(msg); };
export async function verify(api) {
  const pr = await api(`pulls/546`);
  const branch = await api('branches/main');
  const validPr = p => p.state === 'open' && p.number === 546 && p.base?.ref === 'main' &&
    p.base?.sha === base && p.head?.sha === head && p.base?.repo?.full_name === repo && p.head?.repo?.full_name === repo;
  if (!validPr(pr) || branch.commit?.sha !== base) fail('PR head/base or main changed; requalify policy and evidence');
  const changed = await api('pulls/546/files?per_page=100', true);
  if (changed.length !== files.size || new Set(changed.map(f => f.filename)).size !== files.size || changed.some(f => !files.has(f.filename) || f.status !== 'added' || f.previous_filename)) fail('Unexpected changed files or criteria; trusted validation required');
  const runs = (await api(`commits/${head}/check-runs?per_page=100`, true, 'check_runs'));
  const evidence = [];
  for (const [name, workflow] of required) {
    const matches = runs.filter(c => c.name === name);
    if (matches.length !== 1) fail(`Missing or ambiguous check: ${name}`);
    const c = matches[0];
    if (c.head_sha !== head || c.status !== 'completed' || c.conclusion !== 'success' || c.app?.id !== (workflow === 'analysis' ? 57789 : 15368)) fail(`Unsuccessful or untrusted check: ${name}`);
    if (workflow !== 'analysis') {
      const match = /^https:\/\/github\.com\/vinicius-ssantos\/certforge\/actions\/runs\/(\d+)\/job\/\d+$/.exec(c.details_url || '');
      if (!match) fail(`Invalid run provenance: ${name}`);
      const run = await api(`actions/runs/${match[1]}`);
      const expectedPath = workflow === 'CI' ? '.github/workflows/ci.yml' : '.github/workflows/codeql.yml';
      if (run.name !== workflow || run.path !== expectedPath || run.head_sha !== head || run.event !== 'pull_request' || run.status !== 'completed' || run.conclusion !== 'success' || run.repository?.full_name !== repo || !run.pull_requests?.some(p => p.number === 546 && p.head?.sha === head && p.base?.sha === base)) fail(`Untrusted workflow run: ${name}`);
      evidence.push({name, check_id:c.id, app_id:c.app.id, run_id:run.id, attempt:run.run_attempt, url:c.details_url});
    } else evidence.push({name, check_id:c.id, app_id:c.app.id, url:c.details_url});
  }
  const finalRuns = await api(`commits/${head}/check-runs?per_page=100`, true, 'check_runs');
  for (const e of evidence) {
    const matches = finalRuns.filter(c => c.name === e.name);
    if (matches.length !== 1 || matches[0].id !== e.check_id || matches[0].status !== 'completed' || matches[0].conclusion !== 'success' || matches[0].head_sha !== head || matches[0].app?.id !== e.app_id) fail(`Check changed during collection: ${e.name}`);
  }
  if (!validPr(await api('pulls/546')) || (await api('branches/main')).commit?.sha !== base) fail('PR or main changed while collecting evidence');
  return {repository:repo, pr:546, base, head, checks:evidence, limitation:'Read-only preflight, not branch protection or editorial/learner verification. Recheck immediately before any merge.'};
}
export async function github(path, paginate=false, field, run=spawnSync) {
  const args = ['api', '--hostname', 'github.com', '--method', 'GET', '-H', 'Accept: application/vnd.github+json', '-H', 'X-GitHub-Api-Version: 2022-11-28'];
  if (paginate) args.push('--paginate', '--slurp');
  args.push(`repos/${repo}/${path}`);
  const result = run('gh', args, {encoding:'utf8', timeout:30000, maxBuffer:16*1024*1024, stdio:['ignore','pipe','pipe'], env:{...process.env, GH_PROMPT_DISABLED:'1'}});
  if (result.error || result.status !== 0) fail('GitHub read failed: gh unavailable, timed out, or existing authentication lacks repository/checks access; supply scoped read credentials through the operator environment');
  let data;
  try { data = JSON.parse(result.stdout); } catch { fail(`Invalid GitHub response: ${path}`); }
  if (!paginate) return data;
  if (!Array.isArray(data) || data.length > 10) fail(`Invalid or excessive GitHub pages: ${path}`);
  const items = data.map(page => field ? page[field] : page);
  if (items.some(page => !Array.isArray(page))) fail(`Invalid GitHub response: ${path}`);
  return items.flat();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { console.log(JSON.stringify(await verify(github), null, 2)); }
  catch (e) { console.error(`NOT QUALIFIED: ${e.message}`); process.exitCode = 1; }
}
