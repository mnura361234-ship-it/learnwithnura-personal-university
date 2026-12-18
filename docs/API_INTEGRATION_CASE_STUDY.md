# API Integration Case Study — LearnWithNura Personal University

**Author:** Nura Abdulkareem Muhammad  
**Project:** [LearnWithNura Personal University](https://github.com/mnura361234-ship-it/learnwithnura-personal-university)  
**Role represented:** Student developer / project builder  
**Status:** Working integration documented; further API engineering practice in progress.

## Overview

LearnWithNura Personal University (LWN-PU) is a React and TypeScript learning application connected to Supabase for authentication and PostgreSQL-backed application data. This project gives practical experience integrating an external backend service into a frontend application, managing authenticated sessions, handling asynchronous data operations, and applying database access controls.

This is a project case study, not a claim of professional API engineering employment or mastery of every technology in the LIT vacancy.

## Integration implemented

### 1. Supabase client configuration

The application creates a Supabase client from environment-provided project configuration. The browser uses the project URL and publishable key only. Session persistence, token refresh, and callback URL session detection are configured through the Supabase client.

Relevant implementation: `src/lib/supabase.ts`

### 2. Authentication and session handling

The application uses Supabase password authentication. It restores an existing session, signs a user in, signs a user out, listens for authentication-state changes, and rejects accounts that are not authorised for the founder workspace.

Relevant implementation: `src/AuthGate.tsx`

### 3. Database integration

Authenticated application workflows read and write PostgreSQL-backed records through the Supabase client. The authentication gate loads the user's workspace state and structured learning records. Saving workspace state uses an upsert keyed by the authenticated user's ID, followed by synchronisation of structured records.

Relevant implementation: `src/AuthGate.tsx` and `src/lib/workspaceSync.ts`

### 4. Security boundaries

- Client-side configuration uses a publishable key, not a service-role secret.
- Database access is designed around Supabase Row Level Security (RLS).
- Public registration is disabled for the founder-only release.
- Secrets and local environment files must not be committed.
- Privileged operations must remain on a trusted server, never in browser code.

Security still requires ongoing verification; these design decisions should not be interpreted as a completed independent penetration test.

## Integration flow

1. The application reads its Supabase URL and publishable key from environment variables.
2. The Supabase client restores or establishes the user's authenticated session.
3. The application checks that the signed-in account is authorised.
4. It requests the user's workspace data from Supabase.
5. The user works in the application and changes are persisted through authenticated database operations.
6. Database policies determine which records the authenticated user may access.

## Technologies used

- TypeScript and JavaScript
- React and Vite
- Supabase JavaScript client
- Supabase Auth
- PostgreSQL
- Environment-based configuration
- Git and GitHub
- Vercel deployment

## What this project demonstrates

- Integrating a third-party backend service into a web application.
- Working with asynchronous authentication and database requests.
- Handling authenticated user identity in application workflows.
- Reading and writing structured JSON-backed application state.
- Separating public client configuration from privileged credentials.
- Organising integration logic into reusable application modules.

## Current learning gaps and next practical exercises

The following are learning targets, not completed project features:

- Build and document a small standalone REST API using Express or FastAPI.
- Practise HTTP methods, status codes, headers, query parameters, and request validation.
- Create a Postman collection with positive and negative test cases.
- Implement and test a webhook receiver with signature verification and replay protection.
- Study OAuth 2.0 flows and JWT validation in a controlled test application.
- Add structured logging, retry/backoff rules, timeouts, and actionable error handling.
- Practise a sandbox payment integration only after understanding provider security requirements.

## Verification checklist before presenting this project

- [ ] Run the production build and type checks.
- [ ] Verify sign-in, session restoration, and sign-out.
- [ ] Verify authorised access and denied unauthorised access.
- [ ] Verify database reads and writes under the intended RLS policies.
- [ ] Confirm no secrets are present in the repository or browser bundle.
- [ ] Add repeatable API/integration tests and a Postman collection.

## Honest scope statement

My current practical integration experience comes from building LWN-PU and connecting its frontend to Supabase Auth and PostgreSQL-backed data. I am continuing to develop my knowledge of REST API design, HTTP, API testing, OAuth/JWT, webhooks, and third-party service integrations. I am interested in contributing to a mentored volunteer or internship team while strengthening these skills through real tasks and code review.
