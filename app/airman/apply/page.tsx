import Link from "next/link";
import { Form } from "@/components/airman/Form";
import { Footer } from "@/components/airman/Footer";

export const metadata = { title: "Apply for a core seat" };

/** Core-seat application (Operating Model v1.0). Open seats need no application: sign up at the end of any lineup. */
export default function Apply() {
  return (
    <>
      <main className="page" style={{ display: "grid", gap: 14 }}>
        <p className="k">APPLY · CORE SEAT</p>
        <h1 style={{ fontSize: 24, margin: 0 }}>Ten core seats per group. All eight lineups, measured.</h1>
        <p style={{ margin: 0 }}>A core seat means all eight lineups, a field set between each, and written feedback for two peers each time: about an hour and a half a week. Open seats need no application; sign up at the end of any lineup.</p>
        <p className="help" style={{ margin: 0 }}>Voluntary and off duty. Training, not counseling.</p>
        <div className="card">
          <Form endpoint="/api/airman/apply" submit="Send application" success="Application received. Nolan answers within a week." fields={[
            { name: "name", label: "Full name", required: true },
            { name: "email", label: "Email (not .mil if you can)", type: "email", required: true },
            { name: "service", label: "Service status", type: "select", required: true, options: [["", "Choose one"], ["active_duty", "Active duty"], ["guard_reserve", "Guard / Reserve"], ["civilian", "Civilian"]] },
            { name: "unit", label: "Unit (if serving)" },
            { name: "shift", label: "Shift pattern" },
            { name: "group_pref", label: "Group preference", type: "select", options: [["", "Either"], ["A", "Group A (Tuesday)"], ["B", "Group B (Thursday)"]] },
            { name: "goal", label: "One goal for the year", type: "textarea", rows: 2 },
            { name: "q1", label: "What's one situation in the last year you'd handle differently now, and why?", type: "textarea", rows: 3, required: true },
            { name: "q2", label: "Which of the eight lineups do you expect to be hardest for you, and why?", type: "textarea", rows: 3, required: true },
            { name: "q3", label: "What will you give up to make an hour and a half a week for this?", type: "textarea", rows: 3, required: true },
            { name: "supervisor_name", label: "Supervisor's name", required: true },
            { name: "supervisor_email", label: "Supervisor's email", type: "email", required: true },
            { name: "supervisor_consent", label: "I agree that my supervisor completes a 3-minute rating before Lineup 1 and after Lineups 1, 4 and 8. Reports show group averages only.", type: "checkbox", required: true },
          ]} />
        </div>
        <Link href="/airman" className="help">Already have a code? Sign in</Link>
      </main>
      <Footer />
    </>
  );
}
