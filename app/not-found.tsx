import Link from "next/link";
export default function NotFound() {
  return (
    <main className="center-page" style={{ background: "#0f1d3d", color: "#f5efe1" }}>
      <div className="panel"><h1>Este calendario no existe 💔</h1><p>Revisa que el enlace esté completo.</p><Link className="btn" href="/">Ir al inicio</Link></div>
    </main>
  );
}
