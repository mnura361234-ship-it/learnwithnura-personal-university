# LearnWithNura Personal University — Production Engineering Brief

## Mission
Build LearnWithNura Personal University (LWN-PU), the Education & Capability division of LearnWithNura Ecosystem Platform (LNEP). It is a serious, foundation-first personal learning system that helps the founder build independently demonstrable competence before specialisation. It complements formal university education; it does not replace it.

## Operating instruction
Act as the principal software architect, senior full-stack engineer, database engineer, security engineer, QA lead, and learning-science designer. Work directly in the existing repository. Inspect before editing. Preserve working features and decisions. Implement, test, and verify; do not merely describe or produce a mock-up.

## Product decisions (fixed)
- Founder-only access at initial launch; no public registration.
- Responsive web application, installable PWA as a later milestone.
- Mobile-first usability and accessible keyboard navigation.
- Free-first infrastructure without sacrificing security, data ownership, backups, or recovery.
- Modular monolith; avoid premature microservices.
- Existing frontend: React, TypeScript, Vite.
- Production persistence: PostgreSQL through Supabase Auth + Postgres + Row Level Security.
- Hosting: existing Vercel project; source of truth: existing GitHub repository.
- Never expose service-role keys or database secrets in browser code.
- Use environment variables; only the Supabase publishable/anon key may be client-side, protected by RLS.
- Do not claim a feature works until it has been implemented and tested.

## Learning philosophy
Diagnose → identify prerequisite gaps → recommend pathway → teach → guided practice → independent practice → assessment → evidence review → update competence → schedule revision → next activity.

Competence levels:
0 Unassessed
1 Exposed
2 Developing
3 Independent demonstration
4 Applied
5 Advanced

Lesson completion is not mastery. A learner may only receive a competence increase from explicit assessment evidence or reviewed practical work. Never fabricate progress.

## Required product areas
1. Founder dashboard and study overview.
2. Diagnostic assessment across mathematics, logical reasoning, computational thinking, programming, and computer fundamentals.
3. Prerequisite-aware curriculum and learning pathways.
4. Lesson library with objectives, explanations, worked examples, misconceptions, guided practice, independent tasks, and references.
5. Practice lab with saved attempts and feedback.
6. Assessment centre with question banks, attempts, scoring, and review.
7. Competency centre with evidence, confidence, last demonstrated date, and next review.
8. Project studio with milestones, artefacts, and reflections.
9. Knowledge library and study notes.
10. Study planner, session tracking, spaced review, and weekly reflection.
11. AI learning assistant with tutoring guardrails; no API keys in client code.
12. Life Compass as a supporting reflection tool, not a replacement for the learning engine.
13. Founder settings, export, account recovery, audit history, and data deletion/export controls.

## Engineering standards
- Strict TypeScript; avoid any unless justified.
- Domain-oriented folders and typed data-access services.
- Validate all external inputs (Zod or equivalent).
- Database constraints, indexes, migrations, and Row Level Security.
- Use server-side privileged operations only.
- Accessible forms, labels, focus states, loading/error/empty states.
- No dead buttons, placeholder routes, fake metrics, lorem ipsum, or hard-coded learner progress.
- Error boundaries and actionable user-facing errors.
- Keep secrets out of Git and deployment logs.
- Every mutation must handle pending, success, and failure states.
- Every important user record must persist across devices after authentication.
- Export user-owned data in a portable format.
- Add unit and integration tests for critical logic; add end-to-end smoke coverage for authentication, diagnostic, lesson, assessment, and persistence.
- Document setup, environment variables, migrations, backups, restore, deployment, and operational limitations.

## Delivery method
Implement in independently verifiable milestones:
A. Architecture, threat model, database schema, migrations, and environment contract.
B. Secure founder authentication, session handling, route protection, and RLS verification.
C. Cloud persistence for profile, diagnostic, learning activity, notes, assessment attempts, competence evidence, and projects.
D. Real learning engine and content model; migrate current starter lessons into structured content.
E. Assessment and competence evidence workflows.
F. Study planning, revision scheduling, exports, and audit trail.
G. AI tutor through a server-side endpoint with rate limits, safe prompting, and usage controls.
H. PWA/offline-safe read experience and conflict-aware sync.
I. Automated tests, accessibility, security review, performance, and production release.

At each milestone:
1. Inspect current implementation and dependencies.
2. Write a short implementation plan.
3. Implement actual code and migrations.
4. Run typecheck, build, tests, and security checks available in the environment.
5. Fix all failures before moving on.
6. Update README and a CHANGELOG with what is genuinely complete.
7. Deploy only after successful checks; verify the deployed route.
8. Report completed, not completed, blockers, and next action honestly.

## Definition of done
The product is not complete merely because the homepage renders. It is complete only when the founder can securely sign in, retain learning data across devices, complete a diagnostic, receive a prerequisite-aware pathway, study real lessons, submit independent work, complete assessments, review evidence-based competence, plan revisions, manage projects, export records, and recover from errors—with automated tests and documented operations.

## Critical security rule
Do not invent Supabase project URLs, keys, account credentials, or secrets. If external provisioning or owner approval is required, build the integration contract and safe setup instructions, then ask only for the minimum non-secret information needed. Never ask the user to paste a service-role key into chat or commit secrets.
