# LearnWithNura Personal University

A founder-first, foundation-led learning environment within the LearnWithNura Ecosystem Platform.

## Product principles
- Diagnose before prescribing a learning pathway.
- Strengthen mathematics, logical reasoning, computational thinking, programming, and computer fundamentals before specialisation.
- Lesson completion is not mastery. Competence requires evidence.
- Never fabricate progress, credentials, or mastery claims.
- Responsive mobile and desktop experience; free-first infrastructure with production-grade security.

## Engineering direction
- Frontend: React, TypeScript, Vite.
- Backend: Supabase Auth and PostgreSQL with Row Level Security.
- Hosting: Vercel.
- Source control: GitHub.
- Architecture: modular monolith.

## Repository map
- `src/`: current frontend application.
- `docs/PRODUCTION_ENGINEERING_BRIEF.md`: product scope, architecture constraints, delivery milestones, and definition of done.
- `docs/SUPABASE_SETUP.md`: external project setup and security requirements.
- `supabase/migrations/`: versioned PostgreSQL schema and RLS policies.
- `.github/workflows/quality.yml`: build verification on pushes and pull requests.

## Current implementation status
The deployed frontend is an early working foundation with a dashboard, starter diagnostic, curriculum map, lesson reader, practice notes, local progress, and export. This is not yet the complete LWN-PU product.

The initial PostgreSQL schema and founder-only security policies are applied to the live Supabase project. Founder password authentication is active. The current frontend persists a recovery snapshot and synchronises diagnostic results, lesson completions, practice submissions, project records, and Life Compass reflections into structured PostgreSQL tables. This is an early foundation release; full curriculum delivery, richer assessments, AI tutor, PWA/offline support, and broader production acceptance testing remain incomplete.

## Setup
1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Run `npm run dev`.
4. For database and authentication setup, follow `docs/SUPABASE_SETUP.md`.

Never commit `.env.local`, passwords, API secrets, or Supabase service-role keys.

## Competence scale
0 Unassessed · 1 Exposed · 2 Developing · 3 Independent demonstration · 4 Applied · 5 Advanced.

## Supabase authentication and cloud state

The React workspace now uses Supabase password authentication. The frontend uses only the project URL and publishable key; no service-role credential is included in browser code.

- Founder-only sign-in gate: `src/AuthGate.tsx`
- Supabase client: `src/lib/supabase.ts`
- Founder-owned cloud workspace snapshot: `public.user_workspace_state`
- Founder allowlist and row-level security: migrations `0002` and `0003`
- Required dashboard actions: see [Founder authentication setup](docs/FOUNDER_AUTH_SETUP.md)

The production frontend is deployed at https://learnwithnura-personal-university.vercel.app. Public sign-up has been disabled and the authorised founder account has been created. The structured-record migration is versioned in `supabase/migrations/0004_structured_workspace_records.sql`.


## API integration project evidence

This application includes a practical Supabase integration covering authentication, session handling, and PostgreSQL-backed workspace data. See the [API Integration Case Study](docs/API_INTEGRATION_CASE_STUDY.md) for the implementation scope, relevant source files, security boundaries, and next learning targets. The case study distinguishes implemented work from skills still being developed.
