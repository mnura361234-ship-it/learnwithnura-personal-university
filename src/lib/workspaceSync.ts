import { supabase } from "./supabase";

type DiagnosticAnswer = { questionId: string; selected: number; correct: boolean };
export type WorkspaceState = {
  diagnostic?: DiagnosticAnswer[];
  completedLessons?: string[];
  practiceNotes?: string[];
  projectNotes?: string[];
  reflections?: { priority?: string; obstacles?: string; evidence?: string };
};

function stableKey(prefix: string, value: string) {
  let a = 0x811c9dc5;
  let b = 0x9e3779b9;
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    a = Math.imul(a ^ code, 0x01000193);
    b = Math.imul(b ^ code, 0x85ebca6b);
  }
  return `${prefix}:${(a >>> 0).toString(16)}${(b >>> 0).toString(16)}`;
}

const domainForQuestion: Record<string, string> = {
  m1: "mathematics", m2: "mathematics",
  r1: "reasoning", r2: "reasoning",
  c1: "computational-thinking", c2: "computational-thinking",
  p1: "programming", p2: "programming",
  f1: "computer-fundamentals", f2: "computer-fundamentals",
};

export async function syncStructuredWorkspace(userId: string, state: WorkspaceState) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const tasks: PromiseLike<unknown>[] = [];

  if (state.practiceNotes?.length) {
    tasks.push(supabase.from("practice_submissions").upsert(
      state.practiceNotes.map((response) => ({
        user_id: userId,
        client_key: stableKey("practice", response),
        prompt: "Practice Lab entry",
        response,
      })),
      { onConflict: "user_id,client_key" },
    ));
  }

  if (state.projectNotes?.length) {
    tasks.push(supabase.from("projects").upsert(
      state.projectNotes.map((description) => ({
        user_id: userId,
        client_key: stableKey("project", description),
        title: description.split("\n")[0].trim().slice(0, 100) || "Learning project",
        description,
        status: "planned",
      })),
      { onConflict: "user_id,client_key" },
    ));
  }

  if (state.diagnostic?.length) {
    const answers = Object.fromEntries(state.diagnostic.map((answer) => [answer.questionId, {
      selected: answer.selected,
      correct: answer.correct,
    }]));
    const domainResults: Record<string, { correct: number; total: number }> = {};
    for (const answer of state.diagnostic) {
      const domain = domainForQuestion[answer.questionId];
      if (!domain) continue;
      domainResults[domain] ??= { correct: 0, total: 0 };
      domainResults[domain].total += 1;
      if (answer.correct) domainResults[domain].correct += 1;
    }
    const score = Math.round((state.diagnostic.filter((answer) => answer.correct).length / state.diagnostic.length) * 100);
    tasks.push(supabase.from("user_diagnostics").upsert({
      user_id: userId,
      client_key: "foundation-baseline-v1",
      status: "submitted",
      answers,
      score,
      domain_results: domainResults,
      submitted_at: new Date().toISOString(),
    }, { onConflict: "user_id,client_key" }));
  }

  if (state.completedLessons?.length) {
    const now = new Date().toISOString();
    tasks.push(supabase.from("lesson_progress").upsert(
      state.completedLessons.map((lesson_id) => ({
        user_id: userId,
        lesson_id,
        status: "completed",
        started_at: now,
        completed_at: now,
      })),
      { onConflict: "user_id,lesson_id" },
    ));
  }

  const reflection = state.reflections;
  if (reflection && [reflection.priority, reflection.obstacles, reflection.evidence].some((value) => value?.trim())) {
    tasks.push(supabase.from("reflections").upsert({
      user_id: userId,
      reflection_date: new Date().toISOString().slice(0, 10),
      wins: reflection.priority ?? "",
      challenges: reflection.obstacles ?? "",
      next_actions: reflection.evidence ?? "",
    }, { onConflict: "user_id,reflection_date" }));
  }

  const results = await Promise.all(tasks);
  const failed = results.find((result) => result && typeof result === "object" && "error" in result && result.error);
  if (failed && typeof failed === "object" && "error" in failed) {
    throw (failed as { error: Error }).error;
  }
}


export async function loadStructuredWorkspace(userId: string, fallback: WorkspaceState): Promise<WorkspaceState> {
  if (!supabase) throw new Error("Supabase is not configured.");

  const [practice, projects, diagnostic, lessons, reflections] = await Promise.all([
    supabase.from("practice_submissions").select("response,submitted_at").eq("user_id", userId).order("submitted_at", { ascending: false }).limit(500),
    supabase.from("projects").select("description,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(500),
    supabase.from("user_diagnostics").select("answers,submitted_at").eq("user_id", userId).eq("client_key", "foundation-baseline-v1").maybeSingle(),
    supabase.from("lesson_progress").select("lesson_id,status").eq("user_id", userId).eq("status", "completed").limit(1000),
    supabase.from("reflections").select("wins,challenges,next_actions,reflection_date").eq("user_id", userId).order("reflection_date", { ascending: false }).limit(1),
  ]);

  const failed = [practice, projects, diagnostic, lessons, reflections].find((result) => result.error);
  if (failed?.error) throw failed.error;

  const unique = (values: string[]) => [...new Set(values.filter((value) => typeof value === "string" && value.trim()))];
  const practiceNotes = unique([
    ...(practice.data ?? []).map((row) => row.response ?? ""),
    ...(fallback.practiceNotes ?? []),
  ]);
  const projectNotes = unique([
    ...(projects.data ?? []).map((row) => row.description ?? ""),
    ...(fallback.projectNotes ?? []),
  ]);

  let diagnosticAnswers = fallback.diagnostic ?? [];
  const storedAnswers = diagnostic.data?.answers;
  if (storedAnswers && typeof storedAnswers === "object" && !Array.isArray(storedAnswers)) {
    const restored = Object.entries(storedAnswers as Record<string, { selected?: number; correct?: boolean }>)
      .filter(([questionId, answer]) => typeof questionId === "string" && typeof answer?.selected === "number")
      .map(([questionId, answer]) => ({
        questionId,
        selected: answer.selected as number,
        correct: Boolean(answer.correct),
      }));
    if (restored.length) diagnosticAnswers = restored;
  }

  const completedLessons = unique([
    ...(lessons.data ?? []).map((row) => row.lesson_id ?? ""),
    ...(fallback.completedLessons ?? []),
  ]);

  const latestReflection = reflections.data?.[0];
  const reflection = latestReflection ? {
    priority: latestReflection.wins ?? "",
    obstacles: latestReflection.challenges ?? "",
    evidence: latestReflection.next_actions ?? "",
  } : fallback.reflections;

  return {
    ...fallback,
    diagnostic: diagnosticAnswers,
    completedLessons,
    practiceNotes,
    projectNotes,
    reflections: reflection,
  };
}
