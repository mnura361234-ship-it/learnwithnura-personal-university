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

The initial PostgreSQL schema and security policies are committed but have **not** been applied to a live Supabase project. Founder authentication, cloud persistence, full curriculum, evidence-based assessments, AI tutor, PWA/offline support, and production acceptance testing remain incomplete.

## Setup
1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Run `npm run dev`.
4. For database and authentication setup, follow `docs/SUPABASE_SETUP.md`.

Never commit `.env.local`, passwords, API secrets, or Supabase service-role keys.

## Competence scale
0 Unassessed · 1 Exposed · 2 Developing · 3 Independent demonstration · 4 Applied · 5 Advanced.
