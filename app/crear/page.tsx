"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import SettingsForm, { defaultSettings, type Settings } from "@/components/SettingsForm";
import Particles from "@/components/Particles";
import { getTheme, themeStyle } from "@/lib/themes";
import { remember } from "@/lib/client";

export default function Crear() {
  const router = useRouter();
  const [s, setS] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => setS(defaultSettings()), []);
  if (!s) return null;

  const create = async () => {
    setBusy(true); setErr(null);
    const r = await fetch("/api/calendarios", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(s) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(j.error || "No se pudo crear el calendario"); setBusy(false); return; }
    remember({ id: j.id, key: j.key, title: s.title, to: s.to, savedAt: new Date().toISOString() });
    router.push(`/editar/${j.id}#k=${j.key}`);
  };

  return (
    <main className="editor-page" style={themeStyle(s.theme, s.colors)}>
      <Particles kind={getTheme(s.theme).particles} density={0.6} />
      <header className="editor-top">
        <Link href="/" className="brand">💝 Adviento para dos</Link>
      </header>
      <motion.section className="panel narrow" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="panel-title">Empecemos vuestro calendario</h1>
        <p className="panel-sub">Elige el estilo. Después llenarás cada uno de los 24 días con lo que quieras (y podrás cambiar todo esto cuando quieras).</p>
        <SettingsForm value={s} onChange={setS} />
        {err && <p className="lock-err">{err}</p>}
        <button className="btn btn-lg full" onClick={create} disabled={busy}>{busy ? "Creando…" : "Crear y llenar los 24 días ✨"}</button>
      </motion.section>
    </main>
  );
}
