"use client";
import { useEffect, useState } from "react";

interface Row { id: string; title: string; from: string; to: string; createdAt: string; filled: number; paid: boolean; paidAt: string | null }

export default function Admin() {
  const [clave, setClave] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const load = async (c = clave) => {
    setErr(null);
    const r = await fetch("/api/admin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ clave: c }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(j.error || "Error"); setRows(null); return; }
    try { sessionStorage.setItem("adviento:admin", c); } catch {}
    setRows(j);
  };

  useEffect(() => {
    try { const c = sessionStorage.getItem("adviento:admin"); if (c) { setClave(c); load(c); } } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = async (row: Row) => {
    if (!row.paid && !confirm(`¿Activar "${row.title}" para ${row.to || "su pareja"}?`)) return;
    const r = await fetch("/api/admin", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ clave, id: row.id, activar: !row.paid }) });
    if (r.ok) load();
    else setErr((await r.json().catch(() => ({}))).error || "Error");
  };

  if (!rows) {
    return (
      <main className="center-page">
        <form className="panel" onSubmit={(e) => { e.preventDefault(); load(); }}>
          <h1>Panel de administración</h1>
          <input type="password" placeholder="Clave" value={clave} onChange={(e) => setClave(e.target.value)} autoFocus />
          <p><button className="btn">Entrar</button></p>
          {err && <p className="field-help">{err}</p>}
        </form>
      </main>
    );
  }

  const term = q.trim().toLowerCase();
  const shown = rows.filter((r) => !term || [r.id, r.title, r.from, r.to].join(" ").toLowerCase().includes(term));
  const pending = rows.filter((r) => !r.paid).length;

  return (
    <main className="center-page admin-page">
      <div className="panel">
        <h1>Calendarios</h1>
        <p className="field-help">{rows.length} en total · {pending} sin activar</p>
        <input placeholder="Buscar por código, título o nombres" value={q} onChange={(e) => setQ(e.target.value)} />
        {err && <p className="field-help">{err}</p>}
        <ul className="admin-list">
          {shown.map((r) => (
            <li key={r.id}>
              <div>
                <b>{r.title}</b> <small>({r.id})</small>
                <br /><small>{r.from || "?"} → {r.to || "?"} · {r.filled}/24 días · {new Date(r.createdAt).toLocaleDateString("es-PY")}</small>
              </div>
              <a className="btn btn-sm btn-ghost" href={`/c/${r.id}#k=${encodeURIComponent(clave)}`} target="_blank" rel="noopener noreferrer">Ver</a>
              <button className={`btn btn-sm ${r.paid ? "btn-ghost" : ""}`} onClick={() => toggle(r)}>{r.paid ? "Activo ✓" : "Activar"}</button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
