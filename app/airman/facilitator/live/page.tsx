import { Console } from "./Console";

export default async function LivePage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <Console id={id} />
    </main>
  );
}
