import { LiveView } from "./LiveView";

export default function LivePage() {
  return (
    <main className="page" style={{ display: "grid", gap: 14 }}>
      <LiveView />
    </main>
  );
}
