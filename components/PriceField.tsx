"use client";
import { useState } from "react";
import { postJSON } from "@/lib/client-fetch";

/** One editable price, prefilled with the amount in force. "Reset" returns it to the starting amount. */
export function PriceField({ priceKey, label, value, saved }: { priceKey: string; label: string; value: number | null; saved: boolean }) {
  const [amount, setAmount] = useState(value == null ? "" : String(value));
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function send(dollars: number | null) {
    setBusy(true);
    setErr(null);
    try {
      await postJSON("/api/admin/prices", { key: priceKey, dollars });
      window.location.reload();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }
  const id = `price-${priceKey}`;
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="field w-[280px]">
        <label htmlFor={id}>{label} ($)</label>
        <input id={id} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))} />
      </div>
      <button className="btn-line" disabled={busy || !amount || amount === String(value)} onClick={() => send(Number(amount))}>{err ? "Retry" : "Save"}</button>
      {saved && <button className="btn-line" disabled={busy} onClick={() => send(null)}>Reset</button>}
      {err && <p role="alert" className="error m-0 w-full">{err}</p>}
    </div>
  );
}

export function FoundingSwitch({ open }: { open: boolean }) {
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function toggle(next: boolean) {
    setBusy(true);
    setErr(null);
    try {
      await postJSON("/api/admin/prices", { key: "founding_open", dollars: next ? 1 : 0 });
      window.location.reload();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }
  return (
    <div>
      <label className="flex gap-2 items-center text-[14px]">
        <input type="checkbox" checked={open} disabled={busy} onChange={(e) => toggle(e.target.checked)} /> Sell founding seats at checkout (anyone signed in can pick one)
      </label>
      {err && <p role="alert" className="error m-0">{err}</p>}
    </div>
  );
}
