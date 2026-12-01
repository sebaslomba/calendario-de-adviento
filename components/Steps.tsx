import { precioTxt } from "@/lib/site";

const STEPS = [
  ["Créalo", "gratis, con vista previa"],
  ["Paga", `${precioTxt}, una sola vez`],
  ["Compártelo", "un enlace por WhatsApp"],
];

/** Create → pay → share, as three stamps joined by an airmail line. `at` marks the current step. */
export default function Steps({ at, compact }: { at?: number; compact?: boolean }) {
  return (
    <ol className={`steps ${compact ? "steps-compact" : ""}`}>
      {STEPS.map(([t, d], i) => (
        <li key={t} className={at ? (i + 1 < at ? "done" : i + 1 === at ? "now" : "") : ""}>
          <span className="step-n">{at && i + 1 < at ? "✓" : i + 1}</span>
          <b>{t}</b>
          {!compact && <small>{d}</small>}
        </li>
      ))}
    </ol>
  );
}
