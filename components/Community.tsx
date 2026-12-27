const invite = "https://discord.gg/6vZZeJk6x";
const expires = Date.parse("2027-01-23T18:16:34Z");

export function Community({ compact = false }: { compact?: boolean }) {
  if (Date.now() >= expires) return null;
  if (compact) return <a href={invite} rel="noreferrer">Discord community</a>;
  return (
    <aside aria-labelledby="community-title" className="wrap pb-16">
      <div className="flex flex-wrap items-center justify-between gap-6 border-y border-[#A8842C] py-8">
        <div className="max-w-[38rem]">
          <p className="mono text-xs tracking-widest m-0">THE VANTAGE COMMUNITY</p>
          <h2 id="community-title" className="title text-[clamp(32px,4vw,46px)] leading-tight my-3">What are you practicing this week?</h2>
          <p className="text-xl m-0">Bring a question to Discord, share what you tried and hear how others approached the same challenge.</p>
        </div>
        <a className="btn-gold" href={invite} rel="noreferrer">Join us on Discord ↗</a>
      </div>
    </aside>
  );
}
