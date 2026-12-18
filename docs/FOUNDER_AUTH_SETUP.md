# Founder authentication setup

LWN-PU uses Supabase password authentication and a founder-only identity check.

## Supabase dashboard actions still required

1. Open the project: https://supabase.com/dashboard/project/beocolawpfymlyxmdnnj
2. Go to **Authentication → Settings** (the exact menu label may vary).
3. Turn **Allow new users to sign up** OFF. Save the setting.
4. Go to **Authentication → Users → Add user**.
5. Create or invite the founder account using the approved founder email address. Set a strong password privately; never put it in GitHub or this repository.
6. Confirm the user is listed and can sign in. The database trigger creates the founder profile for the allowlisted email.

The application intentionally has no public sign-up form. Its UI also rejects any account other than the founder email, and database row-level security independently checks the authenticated JWT email.

## Vercel environment

The following public client settings have been configured for Production, Preview, and Development:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

The publishable key is intended for browser use. Never add a Supabase secret/service-role key to a `VITE_*` variable or client-side code.

## Current scope

The current workspace state (diagnostic answers, completed lesson IDs, practice notes, and project notes) is saved as one founder-owned JSON record in `user_workspace_state`. Detailed learning records in the other tables remain available for later module-level persistence.
