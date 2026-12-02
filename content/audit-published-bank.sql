-- Editorial-only export. Execute on an isolated copy, never the persistent source.
-- Read-only transaction. ASCII base64 per row preserves UTF-8 through Windows shells.
BEGIN READ ONLY;
SELECT replace(encode(convert_to(json_build_object(
  'questionId',r.question_id,'revisionId',r.id,'revisionNumber',r.revision_number,
  'track',t.slug,'trackKind',t.kind,'trackVersion',v.label,'topicId',r.topic_id,
  'topic',p.slug,'type',r.question_type,'javaRelease',r.java_release,'seniority',r.seniority,
  'difficulty',r.difficulty,'difficultyRationale',r.difficulty_rationale,
  'prompt',r.prompt,'explanation',r.explanation,
  'options',COALESCE((SELECT json_agg(json_build_object('key',o.option_key,'text',o.text,'correct',o.correct,'explanation',o.explanation) ORDER BY o.position)
    FROM certforge.qb_revision_option o WHERE o.revision_id=r.id),'[]'::json),
  'references',COALESCE((SELECT json_agg(json_build_object('title',f.title,'url',f.url) ORDER BY f.position)
    FROM certforge.qb_revision_reference f WHERE f.revision_id=r.id),'[]'::json),
  'objectiveKeys',COALESCE((SELECT json_agg(k.objective_key ORDER BY k.objective_key)
    FROM certforge.qb_revision_objective_key k WHERE k.revision_id=r.id),'[]'::json),
  'verificationOutput',r.verification_output,
  'verificationFiles',COALESCE((SELECT json_agg(json_build_object('path',f.path,'body',f.body) ORDER BY f.position)
    FROM certforge.qb_revision_verification_file f WHERE f.revision_id=r.id),'[]'::json),
  'approvalCount',(SELECT count(*) FROM certforge.qb_content_review c WHERE c.revision_id=r.id AND c.decision IN ('APPROVED','AI_APPROVED')),
  'aiApprovalCount',(SELECT count(*) FROM certforge.qb_content_review c WHERE c.revision_id=r.id AND c.decision='AI_APPROVED')
)::text,'UTF8'),'base64'),chr(10),'')
FROM certforge.qb_question_revision r
LEFT JOIN certforge.catalog_topic p ON p.id=r.topic_id
LEFT JOIN certforge.catalog_track t ON t.id=p.track_id
LEFT JOIN certforge.catalog_track_version v ON v.id=r.track_version_id
WHERE r.status='PUBLISHED'
ORDER BY t.slug,p.slug,r.id;
COMMIT;
