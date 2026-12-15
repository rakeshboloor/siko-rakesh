# SIKO AI Academic Intelligence

An isolated, additive academic-assessment module for the SIKO learning platform. This directory is intentionally self-contained and does not alter the existing production entrypoint, CRM, authentication, database, or deployment configuration.

## Current status

The current branch contains an interactive frontend workflow preview. It is **not yet a production AI assessment engine**: generation, OCR, grading, storage, role checks, and publishing are simulated in the preview. Do not expose it to students or represent sample marks/questions as real AI results.

## Product workflow

1. Lecture source ingestion: Jitsi transcript, teacher-uploaded TXT/SRT/DOCX/PDF, with source and lecture metadata.
2. Lecture understanding: transcript segmentation, concept extraction, learning-outcome mapping, timestamp/source citations, and explicit coverage confidence.
3. Assessment generation: worksheet, diagnostic, chapter test, board-pattern paper, JEE/NEET practice, answer key, stepwise rubric, difficulty and cognitive-level blueprint.
4. Independent quality checks: syllabus alignment, lecture evidence, factual/mathematical verification, duplicate detection, marks totals, answer-key consistency, and question ambiguity.
5. Teacher review: edit, regenerate, reject, approve; show source evidence and confidence/flag reasons for every item.
6. Student delivery: publish only after server-side teacher authorization; maintain immutable versions and audit events.
7. Submission and evaluation: online response or scanned handwritten pages; OCR/vision extraction; question segmentation; rubric-based step scoring; uncertainty routing; teacher correction.
8. Learning intelligence: mastery estimates from multiple assessment events, misconception taxonomy, individual/batch concept gaps, remedial practice and parent-facing summaries after teacher approval.

## SIKO curriculum scope

- Grades 8–10: CBSE, ICSE, Maharashtra State Board.
- Grades 11–12: JEE and NEET tracks.
- Use versioned curriculum records and approved textbook mappings. The syllabus source, board, grade, subject, edition and chapter identifiers must be stored with every generated item.
- IGCSE is out of scope for the initial release.

## Integration principles

- Preserve the existing SIKO learning website and the separate SIKO CRM.
- Develop behind a feature flag and a separate route until integration testing is complete.
- Reuse existing authenticated SIKO identities and role claims; do not create shadow teacher/student accounts.
- Suggested roles: teacher, academic lead/reviewer, student, parent (read-only after publication), platform admin.
- Persist academic records in the SIKO learning platform's approved data store; do not use the CRM database as a shortcut.
- Store files in private object storage; use signed, short-lived URLs and enforce per-class access.
- AI provider calls must be server-side only. Never expose provider keys in browser code.
- Existing Cloudflare Workers AI text/transcription services may be reused after verifying current model availability, input limits, and quality for each task. Handwriting OCR and diagram/math understanding require a separately validated vision-capable path; a text-only model is insufficient.
- No production migration, credential change, existing user modification, or release to the live domain is part of this branch.

## Required production services

- Transcript ingestion and transcription callback.
- Curriculum retrieval service with versioned board mappings.
- Assessment generation service with JSON schema validation and retry/error handling.
- Independent verifier service (answer correctness, arithmetic checks, rubric/marks validation, source grounding).
- OCR/vision service for handwritten work, with page geometry and confidence metadata.
- Evaluation service with criterion-level marks, evidence spans, alternative valid methods, and uncertainty flags.
- Teacher approval/publish service with authorization, audit trail and immutable versions.
- Student delivery and submission service.
- Analytics service for concept mastery and intervention cohorts.

## Non-negotiable assessment safeguards

- Never invent unreadable student writing or infer missing pages.
- Never silently guess question-to-answer alignment.
- Never award a mark solely from surface similarity to a model answer.
- Accept semantically equivalent correct answers and valid alternative solution methods.
- For mathematics/science, evaluate intermediate reasoning and units as well as the final result.
- Keep marks within the rubric maximum; validate totals server-side.
- Low OCR confidence, ambiguous diagrams, multiple plausible readings, rubric conflicts, and model disagreement must be flagged for teacher review.
- Keep AI-proposed marks distinct from teacher-confirmed marks.
- Students see neither draft assignments nor draft evaluation results.
- Every edit, override, approval, release and recheck request is auditable.

## Acceptance criteria before production

- Unit tests for marks bounds, question totals, rubric allocation, role access and publish gating.
- Golden test sets across CBSE/ICSE/Maharashtra and JEE/NEET question types.
- Handwriting test set across varied writing styles, scan quality, formulae, diagrams and page rotations.
- Human-vs-AI agreement analysis by subject and question type; report MAE, exact/within-one-mark agreement and weighted kappa where applicable.
- False-positive/false-negative analysis for concept-gap detection.
- Load, privacy, access-control and retention testing.
- Teacher sign-off on generated content and answer-checking quality before enabling student release.

## Reference research

IntelGrader's public product describes curriculum mapping, concept mastery, formula-level diagnostics, spatial feedback, intervention cohorts and teacher review. Its teacher app describes editable answer keys, question-part parsing, stepwise marking and teacher-controlled publication. SIKO should implement the same broad workflow goals independently, without copying proprietary code, private prompts, branding, or inaccessible internals.
