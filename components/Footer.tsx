import { precioTxt, WHATSAPP } from "@/lib/site";

const POLICIES: [string, React.ReactNode][] = [
  ["Cuánto cuesta", <>Armarlo y verlo en vista previa es gratis. Para que tu pareja pueda abrirlo pagas <b>{precioTxt} por calendario</b>, una sola vez. Sin suscripciones.</>],
  ["Cómo se paga y activa", <>Por transferencia bancaria. Nos envías el comprobante por WhatsApp con el código de tu calendario y lo activamos a mano, normalmente en el día. Al activarse, el botón Compartir te da el enlace.</>],
  ["Qué incluye", <>Los 24 días con fotos, videos, audios, cartas, vales y preguntas secretas. Puedes seguir editándolo aunque ya esté activo.</>],
  ["Devoluciones", <>Si por algún motivo no podemos activar tu calendario, te devolvemos el 100%. Una vez activado no hay reembolsos, pero te ayudamos con cualquier problema.</>],
  ["Privacidad", <>No pedimos cuenta ni vendemos datos. Solo ven tu calendario tú (con tu enlace secreto de edición) y la persona a quien le mandas el enlace. Si quieres borrarlo, escríbenos.</>],
];

export default function Footer() {
  return (
    <footer className="foot">
      <div className="policies">
        {POLICIES.map(([t, body]) => (
          <details key={t}><summary>{t}</summary><p>{body}</p></details>
        ))}
      </div>
      {WHATSAPP && <a className="foot-wa" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">¿Dudas? Escríbenos por WhatsApp</a>}
      <p>Adviento para dos · Hecho en Paraguay, para abrir en diciembre de a una por día.</p>
    </footer>
  );
}
