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

- Classes 8–10: CBSE, ICSE, Maharashtra State Board (SSC).
- Classes 11–12: CBSE, ISC, Maharashtra State Board (HSC), plus JEE Main/JEE Advanced and NEET UG preparation tracks.
- School-section subjects (where offered by the selected board/class): Physics, Chemistry, Mathematics, Biology, Social Studies, Hindi, Marathi and English. The curriculum registry must represent each board's actual subject names, combinations, language options and grade availability; do not assume every subject is a separately examined subject in every grade.
- Senior secondary tracks additionally map the applicable Physics, Chemistry, Mathematics and Biology curricula for JEE/NEET.
- IGCSE is out of scope for the initial release.
- Use versioned curriculum records and approved textbook mappings. The syllabus source, board, grade, subject, edition and chapter identifiers must be stored with every generated item.
- IGCSE is out of scope for the initial release.

## Acadine-inspired red-pen evaluation experience

Implement a teacher-style annotated answer-sheet viewer inspired by the publicly demonstrated Acadine workflow, without copying its proprietary UI assets or code:

- Preserve the original student scan as an immutable source image/PDF.
- Render AI-proposed red annotations as a separate overlay layer: ticks, crosses, underlines, circled marks, margin comments, step-level marks, corrected workings and a final examiner summary.
- Every annotation must be anchored to a page coordinate and question/answer region, with a linked rubric criterion and rationale.
- Support teacher add/edit/move/delete of annotations and teacher override of every proposed mark.
- Export a flattened annotated PDF only after teacher approval; also retain the original and editable annotation data.
- Avoid obscuring student writing. Provide zoom, page rotation, crop correction and side-by-side original/marked views.
- Mark uncertain handwriting or diagram interpretation with a visible amber review flag, not a fabricated red correction.
- Match the board's evaluation rubric and accepted alternate methods. Red ink is a visual convention, not a substitute for evidence-based marking.

## Board-prescribed question paper compliance (hard requirement)

Every generated school paper must be built from a verified, versioned official pattern for the selected board, class, subject and academic year. JEE and NEET use their respective NTA information bulletins and current syllabi, not a school-board template.

The pattern registry must store:
- issuing authority, official source URL/document, document checksum, publication/revision date and academic year;
- board, class, subject, exam type and applicable syllabus version;
- paper duration, maximum marks, section sequence, question numbering, compulsory/optional rules, internal choices, question types and per-question marks;
- official sample/specimen paper and marking scheme, where available;
- language/medium and any subject-specific instructions.

Generation must be blocked when the exact current pattern has not been verified. Never fill a missing blueprint with generic percentages, assumed section structures, stale patterns or a model's memory. If official sources conflict or a board has not published the relevant year's pattern, mark it "Awaiting academic verification" and require an authorised academic admin to approve a documented interim specification before use. Clearly label internal practice papers as practice papers; never imply board endorsement.

Keep separate pattern families for CBSE, CISCE ICSE, CISCE ISC, Maharashtra SSC, Maharashtra HSC, JEE Main, JEE Advanced and NEET UG. Board rules can differ by grade, subject and year, and must not be conflated.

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

- Acadine publicly describes handwritten answer-sheet evaluation, step-wise marking/partial credit, board-aligned rubrics, question-paper generation and student/batch performance analytics. Its Google Play listing describes teacher controls, question-paper editing and per-question feedback. SIKO's red-pen layer is an independently designed interaction based on the requested visual feedback style.
- Official pattern sources to ingest and version include CBSE Academic sample question papers and marking schemes, CISCE specimen papers/regulations, Maharashtra State Board SSC/HSC notifications and papers, and NTA's JEE/NEET information bulletins and syllabi.
- Example official sources reviewed during initial specification: CBSE Class X 2026–27 SQP/MS page; CBSE curriculum 2026–27; NTA JEE Main information bulletin page; NTA NEET UG bulletin. These are examples, not a complete curriculum corpus. The source registry must be refreshed for each academic year.
- IntelGrader's public product describes curriculum mapping, concept mastery, formula-level diagnostics, spatial feedback, intervention cohorts and teacher review. SIKO should implement the same broad workflow goals independently, without copying proprietary code, private prompts, branding, or inaccessible internals.

IntelGrader's public product describes curriculum mapping, concept mastery, formula-level diagnostics, spatial feedback, intervention cohorts and teacher review. Its teacher app describes editable answer keys, question-part parsing, stepwise marking and teacher-controlled publication. SIKO should implement the same broad workflow goals independently, without copying proprietary code, private prompts, branding, or inaccessible internals.
