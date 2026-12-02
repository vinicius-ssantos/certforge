import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verify, github } from '../tools/verify-inventory-529.mjs';
const base='6d0f1a95a1c578a1351364eb1238ffa58a7329d4', head='477834d268fc51cf249042c072ff9c9076932d7a', repo='vinicius-ssantos/certforge';
const names=['Java 25 / Maven verify','Web / lint, types, tests, build','End-to-end / Playwright','Secret scan / whole history','Release images / scan, checks and end-to-end','CodeQL / java-kotlin','CodeQL / javascript-typescript','CodeQL'];
function fixture() {
 const pr={number:546,state:'open',base:{ref:'main',sha:base,repo:{full_name:repo}},head:{sha:head,repo:{full_name:repo}}};
 const paths=['content/audit-published-bank.mjs','content/audit-published-bank.sql','content/audit-published-bank.test.mjs','docs/audits/2026-12-02-published-bank-529/README.md','docs/audits/2026-12-02-published-bank-529/inventory.jsonl',...['.openspec.yaml','design.md','proposal.md','specs/content-review-integrity/spec.md','tasks.md'].map(x=>`openspec/changes/audit-published-question-bank-529/${x}`)];
 const checks=names.map((name,i)=>({name,id:i+1,head_sha:head,status:'completed',conclusion:'success',app:{id:i===7?57789:15368},details_url:`https://github.com/${repo}/actions/runs/${i<5?1:2}/job/${i+1}`}));
 const runs=[1,2].map((id,i)=>({id,name:i?'CodeQL':'CI',path:i?'.github/workflows/codeql.yml':'.github/workflows/ci.yml',head_sha:head,event:'pull_request',status:'completed',conclusion:'success',repository:{full_name:repo},pull_requests:[{number:546,head:{sha:head},base:{sha:base}}]}));
 return {pr,branch:{commit:{sha:base}},files:paths.map(filename=>({filename,status:'added'})),checks,runs};
}
function api(f) { return async path => path==='pulls/546'?f.pr:path==='branches/main'?f.branch:path.startsWith('pulls/546/files')?f.files:path.startsWith('commits/')?f.checks:f.runs[Number(path.split('/').pop())-1]; }
test('qualifies the pinned inventory and returns provenance',async()=>assert.equal((await verify(api(fixture()))).checks.length,8));
for (const [name, mutate] of [
 ['stale head',f=>f.pr.head.sha='a'.repeat(40)], ['advanced main',f=>f.branch.commit.sha='b'.repeat(40)],
 ['missing check',f=>f.checks.pop()], ['skipped',f=>f.checks[0].conclusion='skipped'],
 ['cancelled',f=>f.checks[0].conclusion='cancelled'], ['wrong app',f=>f.checks[0].app.id=7],
 ['duplicate expected file replacing another',f=>f.files[1]={...f.files[0]}],
 ['duplicate check',f=>f.checks.push({...f.checks[0]})], ['changed workflow',f=>f.files.push({filename:'.github/workflows/ci.yml',status:'modified'})],
 ['changed criterion',f=>f.files[0]={filename:'tools/verify-inventory-529.mjs',status:'modified'}],
 ['wrong workflow',f=>f.runs[0].path='.github/workflows/other.yml'], ['wrong event',f=>f.runs[0].event='push'],
 ['run bound to different base',f=>f.runs[0].pull_requests[0].base.sha='c'.repeat(40)],
]) test(`rejects ${name}`,async()=>{const f=fixture(); mutate(f); await assert.rejects(verify(api(f)));});
test('rejects head changing during collection',async()=>{const f=fixture(), real=api(f);let n=0;await assert.rejects(verify(async p=>{if(p==='pulls/546' && ++n===2) f.pr.head.sha='d'.repeat(40);return real(p);}));});

test('gh adapter uses authenticated read-only GET and collects all pages', async()=>{
 let call;
 const run=(cmd,args,opts)=>{call={cmd,args,opts};return {status:0,stdout:JSON.stringify([{check_runs:[{id:1}]},{check_runs:[{id:2}]}])};};
 assert.deepEqual(await github('commits/abc/check-runs?per_page=100',true,'check_runs',run),[{id:1},{id:2}]);
 assert.equal(call.cmd,'gh'); assert.ok(call.args.includes('GET')); assert.ok(call.args.includes('--paginate')); assert.equal(call.opts.env.GH_PROMPT_DISABLED,'1');
});
test('gh adapter fails closed on authentication or access failure without echoing stderr', async()=>{
 const run=()=>({status:1,stderr:'sensitive diagnostic'});
 await assert.rejects(github('pulls/546',false,undefined,run),e=>/authentication/.test(e.message) && !e.message.includes('sensitive diagnostic'));
});
test('gh adapter rejects malformed pages', async()=>{
 await assert.rejects(github('pulls/546/files?per_page=100',true,undefined,()=>({status:0,stdout:'[{}]'})),/Invalid GitHub response/);
});
