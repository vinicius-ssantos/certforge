import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { readPack } from "./pack.mjs";

test("inventory distinguishes exact text, drift and missing source without granting reviews", () => {
  const dir = mkdtempSync(join(tmpdir(), "certforge-audit-"));
  try {
    const source = readPack("content/java-se-21").find(q => q.name === "t01-integer-boxing-guarantee");
    assert.ok(source);
    const row = {...source, track:"java-certification",topic:"date-time-text-numeric-boolean",
      trackVersion:"Java SE 21",questionId:"synthetic-1",revisionId:"synthetic-1",revisionNumber:1,
      approvalCount:1,aiApprovalCount:0,verificationFiles:[],verificationOutput:null};
    const rows = [row,
      {...row, questionId:"synthetic-2",revisionId:"synthetic-2",explanation:"changed explanation"},
      {...row, questionId:"synthetic-3",revisionId:"synthetic-3",prompt:"unknown source",approvalCount:0}];
    const input = join(dir,"input.jsonl"), output = join(dir,"output.jsonl");
    writeFileSync(input, rows.map(r=>JSON.stringify(r)).join("\n")+"\n");
    execFileSync(process.execPath,["content/audit-published-bank.mjs",input,output]);
    const actual=readFileSync(output,"utf8").trim().split("\n").map(JSON.parse);
    assert.deepEqual(actual.map(r=>r.match),["EXACT_CONTENT","DRIFT","UNMATCHED"]);
    assert.deepEqual(actual[1].differences,["explanation"]);
    assert.ok(actual[2].structuralFindings.includes("NO_SERVER_APPROVAL"));
    assert.equal(actual[0].verificationEvidence,"SOURCE_PRESENT_RUNTIME_ABSENT");
    assert.ok(actual.every(r=>r.semanticStatus==="NOT_REVIEWED"&&r.learnerVerification==="NOT_VERIFIED"));
    assert.equal(actual[0].sourceContentDigest,actual[0].contentDigest);
    assert.notEqual(actual[1].sourceContentDigest,actual[1].contentDigest);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

test("historical inventory keeps the 372 revisions distinct and leaves semantic status open", () => {
  const records=readFileSync("docs/audits/2026-12-02-published-bank-529/inventory.jsonl","utf8").trim().split(/\r?\n/).map(JSON.parse);
  assert.equal(records.length,372);
  assert.equal(new Set(records.map(r=>r.revisionId)).size,372);
  assert.equal(records.filter(r=>r.match==="EXACT_CONTENT").length,370);
  assert.equal(records.filter(r=>r.disposition==="BLOCKED_SOURCE_DRIFT").length,2);
  assert.equal(records.filter(r=>r.aiApprovalCount>0).length,342);
  assert.equal(records.filter(r=>r.verificationEvidence==="SOURCE_PRESENT_RUNTIME_ABSENT").length,134);
  assert.ok(records.every(r=>r.semanticStatus==="NOT_REVIEWED"&&r.learnerVerification==="NOT_VERIFIED"));
});
