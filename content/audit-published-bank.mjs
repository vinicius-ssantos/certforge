import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {readPack,readReviewRecord,reviewStatusOf} from "./pack.mjs";
import {readManifestPack,readReviewRecordV2,reviewStatusOfV2} from "./manifest-pack.mjs";
import {gitBlobSha} from "./review-integrity.mjs";
const [input,output]=process.argv.slice(2);
if(!input||!output||path.resolve(input)===path.resolve(output))throw Error("Provide distinct input and output paths for the editorial-only export");
const rows=fs.readFileSync(input,"utf8").trim().split(/\r?\n/).map(JSON.parse);
const hash=v=>"sha256:"+createHash("sha256").update(JSON.stringify(v)).digest("hex");
const norm=v=>typeof v==="string"?v.replace(/\r\n/g,"\n"):v;
function fields(q){return {type:q.type,topicId:q.topicId,javaRelease:q.javaRelease??null,seniority:q.seniority??null,difficulty:q.difficulty,difficultyRationale:norm(q.difficultyRationale),prompt:norm(q.prompt),explanation:norm(q.explanation),options:q.options.map(o=>[o.key,norm(o.text),o.correct,norm(o.explanation)]),references:q.references.map(r=>[norm(r.title),r.url]),objectiveKeys:[...(q.objectiveKeys??[])].sort()};}
const candidates=[];
for(const pack of ["java-se-21","infrastructure-devops-foundations","java-backend-interview"]){
 const dir=path.join("content",pack),legacy=pack==="java-se-21";
 const {manifest,questions}=legacy?{manifest:null,questions:readPack(dir)}:readManifestPack(dir);
 const record=legacy?readReviewRecord(dir):readReviewRecordV2(dir);
 for(const q of questions){
  const e=record?.questions?.[q.name];let review="MISSING";
  if(e){
   if(legacy){const s=reviewStatusOf(record,q);review=s.state==="reviewed"&&s.verdict==="APPROVED"?"CURRENT_APPROVAL":"NOT_CURRENT_APPROVAL";}
   else if(e.digest!==undefined){const s=reviewStatusOfV2(record,manifest,q);review=s.state==="reviewed"&&s.verdict==="APPROVED"?"CURRENT_APPROVAL":"NOT_CURRENT_APPROVAL";}
   else {const p=path.posix.join("content",pack,q.name,"question.json");const blob=gitBlobSha(execFileSync("git",["show","HEAD:"+p]));review=e.verdict==="APPROVED"&&e.sourceFile===p&&e.sourceGitBlobSha===blob&&JSON.stringify(e.answerKey)===JSON.stringify(q.options.filter(o=>o.correct).map(o=>o.key))&&e.serverEditorialStatus==="NOT_SUBMITTED_OR_APPROVED_BY_THIS_RECORD"?"CURRENT_HUMAN_GIT_ACCEPTANCE":"NOT_CURRENT_APPROVAL";}
  }
  const canonical=fields(q);
  candidates.push({pack,name:q.name,review,reviewDigest:e?.digest??e?.sourceGitBlobSha??null,fields:canonical,digest:hash(canonical),expected:q.expected??null,program:q.program??null});
 }
}
const seen=new Set();const result=[];
for(const r of rows){
 if(!r.revisionId||seen.has(r.revisionId))throw Error("missing or duplicate revision id");seen.add(r.revisionId);
 const rf=fields(r);const digest=hash(rf);const exact=candidates.filter(c=>c.digest===digest);
 const stem=candidates.filter(c=>c.fields.topicId===rf.topicId&&c.fields.prompt===rf.prompt);
 const matches=exact.length?exact:stem;
 const c=matches.length===1?matches[0]:null;
 const problems=[];
 const key=r.options.filter(o=>o.correct).map(o=>o.key);
 if(!r.prompt?.trim()||!r.explanation?.trim()||!r.difficultyRationale?.trim())problems.push("MISSING_TEXT");
 if(r.options.length<2||new Set(r.options.map(o=>o.key)).size!==r.options.length||r.options.some(o=>!o.text?.trim()||!o.explanation?.trim()))problems.push("INVALID_OPTIONS");
 if((r.type==="SINGLE_CHOICE"&&key.length!==1)||(r.type==="MULTIPLE_CHOICE"&&key.length<2))problems.push("INVALID_KEY");
 if(!r.references.length||r.references.some(x=>!x.title?.trim()||!/^https:\/\//.test(x.url)))problems.push("INVALID_OR_MISSING_REFERENCES");
 if(!r.approvalCount)problems.push("NO_SERVER_APPROVAL");
 if(!r.track||!r.topic||!r.trackVersion)problems.push("MISSING_CATALOG_CONTEXT");
 const diff=c?Object.keys(rf).filter(k=>JSON.stringify(rf[k])!==JSON.stringify(c.fields[k])):[];
 const match=exact.length===1?"EXACT_CONTENT":matches.length>1?"AMBIGUOUS":c?"DRIFT":"UNMATCHED";
 result.push({track:r.track,topic:r.topic,questionId:r.questionId,revisionId:r.revisionId,revisionNumber:r.revisionNumber,type:r.type,key:key.join(""),referenceCount:r.references.length,approvalCount:r.approvalCount,aiApprovalCount:r.aiApprovalCount,source:c?c.pack+"/"+c.name:null,sourceReview:c?.review??null,sourceReviewDigest:c?.reviewDigest??null,sourceContentDigest:c?.digest??null,match,differences:diff,structuralFindings:problems,contentDigest:digest,verificationEvidence:c?.program?.length?(r.verificationFiles?.length&&r.verificationOutput!==null?"PRESENT_NOT_COMPARED":"SOURCE_PRESENT_RUNTIME_ABSENT"):"NO_JAVA_PROGRAM_IN_SOURCE",semanticStatus:"NOT_REVIEWED",learnerVerification:"NOT_VERIFIED",disposition:match!=="EXACT_CONTENT"?"BLOCKED_SOURCE_DRIFT":problems.length?"BLOCKED_STRUCTURE":c?.review!=="CURRENT_APPROVAL"?"CHECK_SOURCE_REVIEW":"PENDING_SEMANTIC_REVIEW"});
}
const count=(arr,key)=>Object.fromEntries([...new Set(arr.map(x=>x[key]))].sort().map(k=>[k,arr.filter(x=>x[key]===k).length]));
console.log(JSON.stringify({total:result.length,track:count(result,"track"),match:count(result,"match"),sourceReview:count(result,"sourceReview"),issues:result.filter(r=>r.structuralFindings.length).length,drift:result.filter(r=>r.match!=="EXACT_CONTENT").map(r=>({source:r.source,track:r.track,topic:r.topic,match:r.match,diff:r.differences,revisionId:r.revisionId})).slice(0,40),topics:count(result,"topic")},null,2));
fs.writeFileSync(output,result.map(row=>JSON.stringify(row)).join("\n")+"\n");
