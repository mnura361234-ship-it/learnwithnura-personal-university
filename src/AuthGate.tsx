import { createContext, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase, supabaseConfigured } from "./lib/supabase";
import { loadStructuredWorkspace, syncStructuredWorkspace, type WorkspaceState } from "./lib/workspaceSync";

const FOUNDER_EMAIL = "mnura361234@gmail.com";
type AuthValue = { user: User; signOut: () => Promise<void>; saveCloudState: (state: unknown) => Promise<void> };
const AuthContext = createContext<AuthValue | null>(null);

export function useLwnAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useLwnAuth must be used inside AuthGate");
  return value;
}

export default function AuthGate({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (!client) { setLoading(false); return; }
    let alive = true;
    client.auth.getSession().then(async ({ data, error: sessionError }) => {
      if (sessionError) throw sessionError;
      const current = data.session?.user ?? null;
      if (current && current.email?.toLowerCase() !== FOUNDER_EMAIL) {
        await client.auth.signOut();
        if (alive) setError("This account is not authorised for the founder workspace.");
      } else {
        if (current) await hydrateWorkspace(current.id);
        if (alive) setUser(current);
      }
    }).catch(() => {
      if (alive) setError("Your session could not be restored. Please sign in again.");
    }).finally(() => {
      if (alive) setLoading(false);
    });
    const { data: listener } = client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) setUser(null);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  async function hydrateWorkspace(userId: string) {
    if (!supabase) return;
    const { data, error: loadError } = await supabase
      .from("user_workspace_state").select("state").eq("user_id", userId).maybeSingle();
    if (loadError) throw loadError;
    let fallback: WorkspaceState = {};
    if (data?.state && typeof data.state === "object") fallback = data.state as WorkspaceState;
    const restored = await loadStructuredWorkspace(userId, fallback);
    localStorage.setItem(`lwnpu-state-${userId}`, JSON.stringify(restored));
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError("");
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) setError(signInError.message);
    else if (data.user?.email?.toLowerCase() !== FOUNDER_EMAIL) {
      await supabase.auth.signOut();
      setError("This account is not authorised for the founder workspace.");
    } else {
      try { await hydrateWorkspace(data.user.id); setUser(data.user); }
      catch { setError("Signed in, but cloud learning data could not be loaded. Please try again."); }
    }
    setBusy(false);
  }

  const value = useMemo<AuthValue | null>(() => user ? ({
    user,
    signOut: async () => { if (supabase) await supabase.auth.signOut(); setUser(null); },
    saveCloudState: async (state) => {
      if (!supabase) throw new Error("Supabase is not configured.");
      const { error: saveError } = await supabase.from("user_workspace_state")
        .upsert({ user_id: user.id, state, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (saveError) throw saveError;
      await syncStructuredWorkspace(user.id, state as WorkspaceState);
    },
  }) : null, [user]);

  if (loading) return <div className="auth-screen"><div className="auth-card"><b>LearnWithNura Personal University</b><p>Checking your secure session…</p></div></div>;
  if (!supabaseConfigured) return <div className="auth-screen"><div className="auth-card"><b>Supabase configuration required</b><p>Add the project URL and publishable key to the Vercel environment variables before signing in.</p></div></div>;
  if (!user || !value) return <div className="auth-screen"><form className="auth-card" onSubmit={signIn}>
    <div className="auth-mark">L</div><span className="auth-eyebrow">PRIVATE FOUNDER ACCESS</span>
    <h1>Welcome back.</h1><p>Sign in to continue your learning journey.</p>
    <label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Founder email"/></label>
    <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></label>
    {error&&<div className="auth-error" role="alert">{error}</div>}
    <button className="auth-submit" disabled={busy}>{busy?"Signing in…":"Sign in securely"}</button>
    <small>Access is restricted to the authorised founder account. Public registration is not provided here.</small>
  </form></div>;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
