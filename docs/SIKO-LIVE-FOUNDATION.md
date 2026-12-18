# SIKO LIVE — Classroom, Webinar & Smart Teaching Canvas Foundation

Status: implementation foundation / prototype branch  
Branch: `feat/siko-smart-teaching-canvas-foundation`  
Integration target: existing SIKO platform served from `siko-frontend`; packaged mirror under `siko-app/frontend`.

## Product scope

SIKO LIVE is an integrated capability within joinSIKO.com, not a separate login or disconnected product. It contains:

1. Smart Classroom — teacher-led interactive classes for batches.
2. Webinar Studio — registration, audience management, panelists, moderated Q&A, polls, recording and replay.
3. Smart Teaching Canvas — subject-aware visual teaching workspace.
4. Shared collaboration — chat, files, hand-raising, quizzes, polls, breakout rooms and controlled student board access.
5. AI teaching assistant — teacher-reviewed lesson preparation, diagram generation, explanations, quiz/worksheet creation, transcription and post-class summaries.
6. Academic integration — link class sessions to curriculum, chapter/topic, batch, student profile and SIKO Academic Intelligence.

## Curriculum coverage

The content model must support:
- CBSE Classes 8–12
- ICSE Classes 8–10
- ISC Classes 11–12
- Maharashtra State Board Classes 8–12
- JEE Main and JEE Advanced
- NEET UG

Curriculum is data-driven: board, class, stream, exam track, subject, chapter, topic, learning outcome, prescribed practical/diagram, and source verification. Do not infer official chapter lists, syllabus coverage, marks distribution or exam patterns. Store source URL, publisher, publication/version date, retrieval date, licence/usage basis and verification status for every imported curriculum record.

JEE and NEET are separate exam tracks layered over Class 11–12 subject foundations. Do not treat them as board-curriculum aliases.

## Teacher experience principles

- One-click entry from the existing teacher dashboard and scheduled batch.
- Context-aware board defaults from the scheduled class and chapter.
- Subject tools are surfaced automatically; avoid a cluttered universal toolbar.
- AI suggestions are optional, editable and teacher-approved.
- Undo/redo, autosave, reusable templates, keyboard/touch/stylus support and low-bandwidth mode.
- Teacher controls permissions; student tools are limited to what the teacher enables.
- No false status labels: show live sync, recording or AI processing only when the corresponding service confirms it.
- Keep the existing login, roles, batch records and Super Admin untouched.

## Smart Teaching Canvas domains

### Mathematics
Geometry construction (line, angle, triangle, circle, tangent, chord, perpendicular bisector, compass/ruler/protractor), coordinate geometry, graph plotting, algebra, calculus, trigonometry, vectors and 2D/3D geometry.

### Physics
Free-body diagrams, vectors, mechanics, projectile motion, circuits, optics/ray diagrams, waves, electrostatics, magnetism, induction and variable-driven simulations. Simulation outputs must expose the assumptions and units.

### Chemistry
Periodic table, atomic structure, electron configuration, bonding, Lewis structures, molecular 2D/3D views, organic structures/reaction mechanisms, balancing, pH and safe virtual lab demonstrations. Do not present simplified visualisations as experimentally validated lab results.

### Biology
Cell and organelle models, anatomy, physiology, heart/circulation, respiratory/digestive/nervous systems, genetics, DNA, mitosis/meiosis, plant physiology and ecology. 3D models need labels, layer toggles, rotation and zoom.

### Geography and social science
World/India map workspace, political/physical layers, map marking, rivers, terrain, climate, population and timelines. Production map data and tile services must be licence-compliant; do not rely on public tile servers as unlimited free infrastructure.

## Current implementation in this branch

- Added `siko-frontend/js/views/smartTeachingCanvas.js`.
- Added a Smart Board mode button to the existing classroom toolbar.
- Added a Smart Board stage to the existing classroom renderer.
- Added subject tool palettes and local SVG demonstration templates for Mathematics, Physics, Chemistry, Biology and Geography.
- Added a quick-build command matcher for the local demo templates.
- Added undo/redo and SVG export for the current board illustration.
- Updated `sync_and_bundle.py` so the new view and the existing classroom view are mirrored into the packaged frontend.

### Prototype limitations — not production claims

The current Smart Teaching Canvas is a first UI/interaction foundation. Its quick-build command matcher is local template selection, not a connected LLM. It does not yet provide cross-user realtime board sync, cloud persistence, PDF/PPT import/annotation, actual scientific simulation engines, licensed map tiles, 3D biological assets, AI-generated diagrams, or webinar infrastructure. These must be implemented and tested in subsequent milestones.

## Target architecture

- Frontend: retain the existing Vanilla ES module application and design system for the first integration; isolate SIKO LIVE modules so they can later be extracted without changing product contracts.
- Existing identity and business records: reuse the current SIKO authentication, teacher/student roles, batches and course context. Do not introduce a parallel identity system.
- API: add versioned classroom and webinar endpoints to the existing backend only after reviewing its authentication, database and deployment configuration.
- Persistence: additive database migrations for sessions, participants, assets, board documents, document revisions, quizzes, polls, webinar registrations, attendance, recordings and audit events.
- Realtime: authenticated WebSocket/realtime channel with server-enforced room membership and teacher-controlled permissions. Do not treat local UI state as realtime sync.
- Media: retain the current Jitsi integration as the initial classroom compatibility path. Evaluate self-hosted Jitsi plus recording components and alternative SFU/broadcast architecture for scale. The public `meet.jit.si` service must not be assumed to provide SIKO's production SLA, branding, recording, webinar capacity or data-control requirements.
- Webinar scale: separate interactive presenters/panelists from audience distribution; validate concurrency, regional bandwidth, recording and egress costs before choosing the production topology.
- Storage: private object storage, signed access, malware/type checks, size limits and retention controls for PDFs, slides, images and recordings.
- AI: provider abstraction with local/open-weight inference where operationally feasible; paid APIs remain disabled unless explicitly approved. Enforce per-tenant quotas, cost telemetry and teacher review.
- Academic Intelligence: integrate by authenticated APIs and stable identifiers; do not merge or reset its separate database or repository.
- Observability: structured logs, room health, reconnect metrics, media quality, recording status, cost per attendee-hour and AI cost per output.

## Open-source and content policy

"Open source" is not synonymous with "free for every commercial use." Before adding any dependency or dataset:
1. Pin the exact package and version.
2. Record the upstream repository and exact licence text.
3. Check commercial use, redistribution, attribution, trademark, patent and network-use clauses.
4. Review transitive dependencies and bundled assets/fonts.
5. Record notices in a third-party notices file.
6. Do not use an open-source licence as permission to redistribute third-party textbook scans, proprietary diagrams, exam papers or answer keys.

Prefer original SIKO-created explanations, diagrams, simulations and question content. Import official syllabus metadata only under a documented permitted-use basis. Maintain provenance and review status for all academic content.

## Delivery milestones

1. **M0 — Safe foundation:** branch, architecture notes, initial subject-aware board and packaging sync. Current branch starts this milestone.
2. **M1 — Board MVP:** complete geometry tools, equation/graph editor, teacher drawing/annotation, save/restore and keyboard/touch controls.
3. **M2 — Subject laboratories:** validated physics simulations, chemistry structure editor, biology 3D viewer and geography map layers.
4. **M3 — Classroom collaboration:** authenticated session lifecycle, role/permission enforcement, realtime board, chat, files, polls, quizzes and leaderboard.
5. **M4 — Webinar Studio:** registration, host/co-host/panelist/audience roles, moderated Q&A, audience polls, attendance and replay.
6. **M5 — AI workflows:** chapter-aware preparation, diagram suggestions, transcripts, summaries and post-class assignments with teacher review.
7. **M6 — Production hardening:** security/RLS review, accessibility, load tests, mobile/low-bandwidth tests, recording reliability, backup/restore, observability and cost controls.

## Acceptance gates

- Existing platform login, Super Admin, CRM and Academic Intelligence remain unchanged.
- All new database changes are additive and reversible.
- No secret is committed or exposed to browser code.
- Teacher-only actions are enforced on the server, not just hidden in the UI.
- Student access is limited to the assigned batch/session.
- Recording and AI status are truthful and consent/retention rules are explicit.
- Every subject diagram/simulation is reviewed for scientific and curriculum accuracy.
- Every third-party package and dataset has a recorded licence review.
- A deployment is not considered complete until automated tests and the live deployment health check pass.
