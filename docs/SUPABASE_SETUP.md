# Supabase and deployment environment setup

## Required external project
Create one Supabase project for LearnWithNura Personal University. Choose a region suitable for Nigeria/West Africa if available. Do not create a production database until the project owner has reviewed the plan and backup settings.

## Apply database migration
1. Open the Supabase project dashboard.
2. Open SQL Editor.
3. Review and run `supabase/migrations/0001_initial_schema.sql`.
4. Confirm all tables exist and Row Level Security is enabled.
5. Verify that anonymous users cannot read or write any application tables.

## Founder-only access
1. In Authentication settings, disable public sign-ups.
2. Use the dashboard to invite/create the founder account; do not enable open registration.
3. Set the production Site URL to the verified Vercel domain.
4. Add the production and preview callback URLs required by the selected authentication flow.
5. Enable email confirmation and configure a reliable recovery method before relying on password recovery.
6. Keep the initial founder account as the only authorised user.

The SQL migration creates a founder profile for each auth user. Because public sign-ups must be disabled, only the owner-provisioned account should exist. If future staff or learner accounts are introduced, review and extend the role model before enabling them.

## Vercel environment variables
Add these in Vercel Project → Settings → Environment Variables:

- `VITE_SUPABASE_URL`: Supabase project URL.
- `VITE_SUPABASE_ANON_KEY`: Supabase publishable/anon key.

The publishable/anon key is intended for browser use and is safe only when Row Level Security is correctly enabled. Never add the Supabase service-role key to any `VITE_*` variable, browser bundle, GitHub file, issue, or chat. Privileged operations must run on a trusted server.

After adding variables, redeploy the application.

## Local development
Create a local `.env.local` file (never commit it):

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

The actual URL and key must come from the Supabase project dashboard. Do not use the placeholders literally.

## Verification before production use
- Confirm no service-role secret is present in built JavaScript.
- Test unauthenticated access is rejected.
- Test authenticated owner can read/write their own rows.
- Test a second test account cannot read or modify the founder's records before any multi-user rollout.
- Test sign-out, expired session, refresh, and password recovery.
- Verify database backups and perform a restore rehearsal.
- Verify production and preview environments are separated.

## Current limitation
The migration is committed as the intended initial schema. It has not been applied to a live Supabase project, and authentication/cloud persistence are not yet active until the external project is provisioned and configured.
