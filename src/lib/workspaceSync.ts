import { supabase } from "./supabase";

type DiagnosticAnswer = { questionId: string; selected: number; correct: boolean };
export type WorkspaceState = {
  diagnostic?: DiagnosticAnswer[];
  assessmentAttemptKey?: string;
  assessmentAttemptSubmittedAt?: string;
  assessmentAttempts?: Array<{ assessment_key: string; score: number | null; max_score: number | null; passed: boolean | null; submitted_at: string | null }>;
  competencyRecords?: Array<{ domainId: string; competencyKey: string; level: number; evidenceSummary: string; evidenceRefs: unknown[]; lastDemonstratedAt: string }>;
  completedLessons?: string[];
  practiceNotes?: string[];
  projectNotes?: string[];
  reflections?: { priority?: string; obstacles?: string; evidence?: string };
  studySessions?: Array<{id:string;domain_id:string|null;lesson_id:string|null;started_at:string;ended_at:string;minutes:number;session_note:string}>;
  reviewItems?: Array<{id:string;source_type:"lesson"|"assessment"|"practice"|"competency";source_id:string;due_at:string;interval_days:number;ease_factor:number;completed_at:string|null}>;
  studyNotes?: Array<{id:string;title:string;body:string;tags:string[];lesson_id:string|null;created_at:string;updated_at:string}>;
  deletedStudyNoteIds?: string[];
  projects?: Array<{id:string;title:string;description:string;status:"planned"|"active"|"paused"|"completed"|"archived";milestones:Array<{id:string;title:string;completed:boolean}>;artefacts:Array<{id:string;label:string;url:string}>;created_at:string;updated_at:string}>;
  deletedProjectIds?: string[];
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

  if (state.projects?.length) tasks.push(supabase.from("projects").upsert(state.projects.map((x)=>({...x,user_id:userId})),{onConflict:"id"}));
  if (state.deletedProjectIds?.length) tasks.push(supabase.from("projects").delete().eq("user_id",userId).in("id",state.deletedProjectIds));

  if (state.diagnostic?.length) {
    const answers = Object.fromEntries(state.diagnostic.map((answer) => [answer.questionId, {
      selected: answer.selected,
      correct: answer.correct,
    }]));
    if (state.assessmentAttemptKey) {
      const score = state.diagnostic.filter((answer) => answer.correct).length;
      const submittedAt = state.assessmentAttemptSubmittedAt ?? new Date().toISOString();
      tasks.push(supabase.from("assessment_attempts").upsert({
        user_id: userId,
        assessment_key: state.assessmentAttemptKey,
        answers,
        score,
        max_score: state.diagnostic.length,
        passed: score / state.diagnostic.length >= 0.7,
        feedback: {
          questionCount: state.diagnostic.length,
          correctCount: score,
          percentage: Math.round((score / state.diagnostic.length) * 100),
        },
        started_at: submittedAt,
        submitted_at: submittedAt,
      }, { onConflict: "user_id,assessment_key" }));
    }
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

  if (state.competencyRecords?.length) {
    tasks.push(supabase.from("competency_records").upsert(
      state.competencyRecords.map((record) => ({
        user_id: userId,
        domain_id: record.domainId,
        competency_key: record.competencyKey,
        level: record.level,
        evidence_summary: record.evidenceSummary,
        evidence_refs: record.evidenceRefs,
        last_demonstrated_at: record.lastDemonstratedAt,
      })),
      { onConflict: "user_id,competency_key" },
    ));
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

  if (state.studySessions?.length) tasks.push(supabase.from("study_sessions").upsert(state.studySessions.map((x)=>({...x,user_id:userId})),{onConflict:"id"}));
  if (state.reviewItems?.length) tasks.push(supabase.from("review_items").upsert(state.reviewItems.map((x)=>({...x,user_id:userId})),{onConflict:"id"}));
  if (state.studyNotes?.length) tasks.push(supabase.from("study_notes").upsert(state.studyNotes.map((x)=>({...x,user_id:userId})),{onConflict:"id"}));
  if (state.deletedStudyNoteIds?.length) tasks.push(supabase.from("study_notes").delete().eq("user_id",userId).in("id",state.deletedStudyNoteIds));

  const results = await Promise.all(tasks);
  const failed = results.find((result) => result && typeof result === "object" && "error" in result && result.error);
  if (failed && typeof failed === "object" && "error" in failed) {
    throw (failed as { error: Error }).error;
  }
}


export async function loadStructuredWorkspace(userId: string, fallback: WorkspaceState): Promise<WorkspaceState> {
  if (!supabase) throw new Error("Supabase is not configured.");

  const [practice, projects, diagnostic, lessons, reflections, attempts, competencies, sessions, reviews, notes, projectRecords] = await Promise.all([
    supabase.from("practice_submissions").select("response,submitted_at").eq("user_id", userId).order("submitted_at", { ascending: false }).limit(500),
    supabase.from("projects").select("description,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(500),
    supabase.from("user_diagnostics").select("answers,submitted_at").eq("user_id", userId).eq("client_key", "foundation-baseline-v1").maybeSingle(),
    supabase.from("lesson_progress").select("lesson_id,status").eq("user_id", userId).eq("status", "completed").limit(1000),
    supabase.from("reflections").select("wins,challenges,next_actions,reflection_date").eq("user_id", userId).order("reflection_date", { ascending: false }).limit(1),
    supabase.from("assessment_attempts").select("assessment_key,answers,score,max_score,passed,feedback,submitted_at").eq("user_id", userId).order("submitted_at", { ascending: false }).limit(100),
    supabase.from("competency_records").select("domain_id,competency_key,level,evidence_summary,evidence_refs,last_demonstrated_at").eq("user_id", userId).order("updated_at", { ascending: false }).limit(500),
    supabase.from("study_sessions").select("id,domain_id,lesson_id,started_at,ended_at,minutes,session_note").eq("user_id", userId).order("ended_at", { ascending: false }).limit(500),
    supabase.from("review_items").select("id,source_type,source_id,due_at,interval_days,ease_factor,completed_at").eq("user_id", userId).order("due_at", { ascending: true }).limit(500),
    supabase.from("study_notes").select("id,title,body,tags,lesson_id,created_at,updated_at").eq("user_id", userId).order("updated_at", { ascending: false }).limit(500),
    supabase.from("projects").select("id,title,description,status,milestones,artefacts,created_at,updated_at").eq("user_id", userId).order("updated_at", { ascending: false }).limit(500),
  ]);

  const failed = [practice, projects, diagnostic, lessons, reflections, attempts, competencies, sessions, reviews, notes, projectRecords].find((result) => result.error);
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
    assessmentAttemptKey: fallback.assessmentAttemptKey ?? "",
    assessmentAttempts: attempts.data ?? [],
    competencyRecords: (competencies.data ?? []).map((row) => ({
      domainId: row.domain_id,
      competencyKey: row.competency_key,
      level: row.level,
      evidenceSummary: row.evidence_summary,
      evidenceRefs: Array.isArray(row.evidence_refs) ? row.evidence_refs : [],
      lastDemonstratedAt: row.last_demonstrated_at ?? "",
    })),
    completedLessons,
    practiceNotes,
    projectNotes,
    reflections: reflection,
    studySessions: sessions.data ?? [],
    reviewItems: reviews.data ?? [],
    studyNotes: notes.data ?? [],
    projects: projectRecords.data ?? [],
  };
}
