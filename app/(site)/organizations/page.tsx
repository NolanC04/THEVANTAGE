import { Gap } from "@/components/Gap";
import type { Metadata } from "next";
import { ActionForm } from "@/components/ActionForm";
import { CLAIM_STAGES, CURRENT_STAGE } from "@/lib/claims";

export const metadata: Metadata = { title: "Organizations", description: "Proof first, then the license. Where the evidence for AAPEX stands, and how licensing will work." };

const mono = "mono text-[13px] tracking-[.12em] m-0";

export default function Organizations() {
  return (
    <div style={{ color: "#001F11" }}>
      <section className="mx-auto max-w-[1280px] px-5 md:px-10 pt-14 md:pt-[88px] pb-16 flex flex-col gap-6 max-w-[1280px]">
        <p className={mono} style={{ color: "#3A3A38" }}>FOR ORGANIZATIONS · UNITS · COMPANIES · SCHOOLS</p>
        <h1 className="m-0 font-medium text-[clamp(52px,7vw,88px)] leading-[.98] max-w-[16ch]">Proof first. Then the license.</h1>
        <p className="m-0 text-[22px] md:text-[24px] leading-[1.45] max-w-[40ch]" style={{ color: "#3A3A38" }}>
          We license AAPEX once the pilot cohort has outcome data against a comparison group. Until then, here is exactly where the evidence stands.
        </p>
      </section>

      <section aria-labelledby="proof-h" style={{ background: "#C8A97E" }}>
        <div className="mx-auto max-w-[1280px] px-5 md:px-10 py-20 flex flex-col gap-8">
          <div className="flex flex-col gap-2.5 max-w-[760px]">
            <p className={mono}>SHEET 01 · THE CLAIMS LADDER</p>
            <h2 id="proof-h" className="m-0 font-medium text-[clamp(40px,5vw,56px)] leading-[1.04]">Proof Over Promises.</h2>
            <p className="m-0 text-[21px] leading-[1.5]">We say only what the results ledger supports. Here is the ladder every public claim has to climb.</p>
          </div>
          <ol className="grid md:grid-cols-3 m-0 p-0 list-none" style={{ border: "1.5px solid #001F11", background: "#F2EEE3" }}>
            {CLAIM_STAGES.map((s) => {
              const here = s.n === CURRENT_STAGE;
              return (
                <li key={s.n} aria-current={here ? "step" : undefined} className="p-7 flex flex-col gap-2.5 min-h-[200px] [&:not(:last-child)]:border-b md:[&:not(:last-child)]:border-b-0 md:[&:not(:last-child)]:border-r" style={{ borderColor: "#001F11", background: here ? "#001F11" : undefined, color: here ? "#F2EEE3" : undefined }}>
                  <span className="mono text-[12px] tracking-[.1em]" style={{ color: here ? "#C8A97E" : "#3A3A38" }}>STAGE {s.n}{here ? " · WE ARE HERE" : ""}</span>
                  <span className="label font-bold text-[30px] leading-none">{s.name}</span>
                  <span className="text-[18px] leading-[1.45]">{s.line}</span>
                </li>
              );
            })}
          </ol>
          <p className="m-0 text-[18px]">The results ledger is public, aggregated and opt-in. Null results are published too.</p>
        </div>
      </section>

      <section id="licensing" aria-labelledby="lic-h" className="mx-auto max-w-[1280px] px-5 md:px-10 py-24 md:py-[104px]">
        <div className="grid md:grid-cols-[1.1fr_1fr] gap-12 md:gap-16 items-start">
          <div className="flex flex-col gap-5">
            <p className={mono} style={{ color: "#3A3A38" }}>SHEET 02 · LICENSING PREORDERS · DELIVERY AFTER THE PILOT</p>
            <h2 id="lic-h" className="m-0 font-medium text-[clamp(44px,5.5vw,64px)] leading-[1.02]">Run it under your own roof.</h2>
            <p className="m-0 text-[22px] leading-[1.5]" style={{ color: "#3A3A38" }}>We build new programs, Launchpad Cohorts and more for your organization, drawing on our models, frameworks and data. Your institution keeps its own name: [Your school], A Vantage Point.</p>
            <ol className="grid sm:grid-cols-3 m-0 p-0 list-none" style={{ border: "1px solid #001F11" }}>
              {[["Military & government", "Units and transition programs."], ["Corporate", "Leadership development for managers and teams."], ["Schools & families", "Schools, co-ops and homeschool families."]].map(([t, d], i) => (
                <li key={t} className="p-5 flex flex-col gap-1.5" style={{ borderLeft: i ? "1px solid #001F11" : undefined }}>
                  <span className="label text-[18px]">{t}</span>
                  <span className="text-[17px] leading-[1.4]" style={{ color: "#3A3A38" }}>{d}</span>
                </li>
              ))}
            </ol>
            <ul className="m-0 pl-5 text-[19px] leading-[1.6]" style={{ color: "#3A3A38" }}>
              <li>Custom builds: new programs, Launchpad Cohorts and tools shaped to your people and your language.</li>
              <li>Facilitator certification so your own staff run the lineups. <Gap fallback="(coming later)">[NOLAN: when available]</Gap></li>
              <li>Results reported on the same claims ladder as ours.</li>
            </ul>
          </div>
          <div className="plate">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/paintings/smith-forging-golden-figure.jpg" alt="Oil painting: a smith forging a golden figure at the fire" style={{ aspectRatio: "4 / 5" }} loading="lazy" />
            <div className="plate-caption"><span>THE FORGE</span><span>CUSTOM MODELS</span></div>
          </div>
        </div>
      </section>

      <section id="contact" aria-labelledby="contact-h" style={{ borderTop: "1px solid #001F11" }}>
        <div className="mx-auto max-w-[1280px] px-5 md:px-10 py-20 grid md:grid-cols-[1fr_1.3fr] gap-12 md:gap-16">
          <div className="flex flex-col gap-4">
            <p className={mono} style={{ color: "#3A3A38" }}>SHEET 03 · PREORDER</p>
            <h2 id="contact-h" className="m-0 font-medium text-[clamp(36px,4vw,48px)] leading-[1.05]">Preorder a license.</h2>
            <p className="m-0 text-[20px] leading-[1.5]" style={{ color: "#3A3A38" }}>Nolan reads every request. A preorder holds your place with no charge today. Nothing about any participant is licensed without their written consent.</p>
          </div>
          <ActionForm
            endpoint="/api/organizations/inquiry"
            columns={2}
            submit="Send preorder"
            success="Preorder received. No charge today; Nolan will reply."
            fields={[
              { name: "name", label: "Your name", autoComplete: "name" },
              { name: "organization", label: "Organization", autoComplete: "organization" },
              { name: "work_email", label: "Work email", type: "email", autoComplete: "email" },
              { name: "outcome", label: "The outcome that matters most", type: "textarea" },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
