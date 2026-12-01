# Adviento para dos 💝

Web para crear **calendarios de adviento románticos para parejas**. Quien lo crea llena los 24 días con lo que quiera (mensajes, fotos, audios, videos, vales canjeables, canciones de Spotify/YouTube) y comparte un enlace. Su pareja abre una puertita nueva cada día.

## Qué incluye

- **Editor día por día** con bloques combinables: mensaje (carta, nota adhesiva o poema), foto, audio, video, vale y enlace. Autoguardado.
- **7 formas de abrir cada día**: caja de regalo, sobre lacrado, rasca y gana, carta mágica, bola de nieve (se agita, también con el movimiento del móvil), latido (mantener pulsado) y candado secreto (pregunta y respuesta validadas en el servidor).
- **5 diseños** (Noche nevada, Rojo pasión, Cabaña acogedora, Bosque mágico, Rosa invierno) y **3 formas** (clásico, árbol con el 24 como estrella, corazón).
- **Desbloqueo por fecha** a la medianoche de la zona horaria de quien lo crea. El contenido de los días bloqueados nunca llega al navegador antes de tiempo.
- **Vales canjeables**: la pareja pulsa «Canjear» y queda sellado.
- Vista previa para quien crea, enlace para WhatsApp y enlace secreto de edición.

## Desarrollo

```bash
npm install
npm run dev   # http://localhost:3000
```

Sin variables de entorno, todo se guarda en `./.data` (solo para desarrollo).

## Producción (Vercel)

1. Importa el repositorio en Vercel.
2. En el proyecto, en **Storage**, crea un **Blob store** (acceso público) y conéctalo: eso añade `BLOB_READ_WRITE_TOKEN`.
3. (Opcional) Añade `APP_SECRET` con un valor aleatorio largo.

Los calendarios se guardan como JSON en Blob bajo una ruta firmada con HMAC (no adivinable) y las fotos/audios/videos se suben directamente desde el navegador a Blob (hasta 200 MB por archivo).

## Cobro (opcional)

Armar el calendario y verlo en vista previa es gratis; el enlace para la pareja se activa tras pagar por transferencia. Variables en Vercel:

- `PAGOS_BANCO`, `PAGOS_ALIAS`, `PAGOS_TITULAR`: datos de la transferencia, mostrados como tarjeta. Sin `PAGOS_ALIAS` no se cobra nada.
- `PAGOS_WHATSAPP`: número para recibir comprobantes (ej. `595981123456`).
- `PAGOS_PRECIO` / `PAGOS_MONEDA`: por defecto `35000` / `PYG`.
- `PAGOS_DESDE`: fecha ISO; los calendarios creados antes siguen gratis.
- `ADMIN_CLAVE`: clave de `/admin`, donde se ven todos los calendarios, se abren en vista previa y se activan.

## Estructura

- `app/` páginas (`/`, `/crear`, `/editar/[id]`, `/c/[id]`) y API (`/api/calendarios…`, `/api/subir`)
- `components/` editor, vista del calendario, animaciones de apertura (`Reveals.tsx`), bloques de contenido
- `lib/` tipos, temas, lógica de fechas y almacenamiento
