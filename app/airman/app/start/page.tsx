import { currentProfile } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import { ShiftForm } from "@/components/feedback/ShiftForm";
import type { Intake } from "@/lib/feedback";

/** Onboarding baseline: who you are, where you're from, what you want, and where you stand before Module 01. */
export default async function Start() {
  const p = (await currentProfile())!;
  const prev = await store().get<Intake>("intake", { user_id: p.id });
  const init = prev ? { age: prev.age, city: prev.city, state: prev.state, supervisor_name: prev.supervisor_name, supervisor_email: prev.supervisor_email, motivations: prev.motivations, goals: prev.goals, skills: prev.skills, passions: prev.passions, experiences: prev.experiences, personality: prev.personality } : undefined;
  return (
    <main className="page" style={{ display: "grid", gap: 14, ["--fb-on" as string]: "var(--color-bg, #f4efe4)", ["--fb-inset" as string]: "rgba(31,58,44,.07)" }}>
      <p className="k" style={{ margin: "8px 0 0" }}>START HERE · YOUR BASELINE</p>
      <h1 style={{ fontSize: 24, margin: 0 }}>Where you stand before Module 01</h1>
      <p className="help" style={{ margin: 0 }}>
        About five minutes. After every module you&apos;ll answer the same five statements, so you and your facilitator can see what moved. Reports show group numbers only; nobody reads your answers with your name on them. Everything but the five statements is optional.
      </p>
      {prev && <p className="help" style={{ margin: 0 }}>Baseline saved {new Date(prev.at).toLocaleDateString()}. You can update your profile; your baseline stays as first recorded.</p>}
      <div className="card"><ShiftForm endpoint="/api/airman/intake" mode="intake" initial={init} /></div>
    </main>
  );
}
