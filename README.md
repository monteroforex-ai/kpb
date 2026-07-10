# Kurbani Pre Baxt

> **Sacrificios por Bendiciones** — CRM personal de captación inmobiliaria: gestión de leads por zona, priorización asistida y calculadora de inversión.

Aplicación web full-stack construida desde cero. Un agente registra los leads que genera "haciendo zona", los clasifica por temperatura, recibe recordatorios de seguimiento y evalúa operaciones de inversión — todo bajo su propia cuenta, con los datos aislados por usuario.

![Pantalla de inicio de sesión](docs/login.png)

## Qué hace

| Sección | Descripción |
|---|---|
| **Radar de Zona** | Los leads propios con teléfono (llamada y WhatsApp directos), temperatura editable (caliente / templado / frío), y recordatorios de próximo contacto que avisan cuando toca llamar. |
| **Priorizador IA** | Pega notas o un CSV de CRM; el sistema puntúa cada lead por urgencia (herencia, divorcio, embargo, prisa…) y lo pasa al Radar ya con su temperatura. Usa OpenAI si hay clave, y si no una heurística de respaldo. |
| **Ficha de Inversor** | Calculadora en tiempo real: inversión total, rentabilidad bruta y neta, PER inmobiliario, y generación de un informe PDF. |

![Radar de Zona](docs/radar.png)

## Stack

- **Frontend:** React 19 · Vite · Tailwind CSS v4 · React Router
- **Backend:** Node.js · Express · API REST
- **Base de datos:** SQLite (módulo nativo `node:sqlite`, sin dependencias compiladas)
- **Autenticación:** contraseñas con hash `scrypt` + sesiones por cookie `httpOnly`
- **IA:** SDK oficial de OpenAI (con proveedor local Ollama y heurística de respaldo)

## Decisiones de diseño destacadas

- **Aislamiento de datos por usuario.** Cada consulta va acotada al usuario de la sesión; un usuario nunca ve ni puede tocar los leads de otro. Verificado con pruebas entre dos cuentas.
- **Sin dependencias nativas para la base de datos.** Se usa `node:sqlite` (integrado en Node) en vez de `better-sqlite3`: nada que compilar, despliegue más simple.
- **Seguridad de contraseñas.** Hash `scrypt` con sal por usuario y comparación en tiempo constante; las contraseñas nunca se guardan en claro.
- **Accesibilidad de color.** La paleta se validó con un comprobador de contraste y visión cromática; el color nunca transmite información solo (siempre acompañado de etiqueta o icono).
- **Degradación elegante.** Si el modelo de IA falla, el lead cae en la heurística y se marca como tal; la app sigue siendo usable sin ninguna clave configurada.

## Ejecutar en local

Requisitos: Node.js 22+.

```bash
npm install
npm run db:init      # crea la base de datos (vacía)

# En dos terminales:
npm run server       # API en http://localhost:3001
npm run dev          # frontend en http://localhost:5173
```

Copia `.env.example` a `.env` para configurar la clave de OpenAI (opcional; sin ella funciona la heurística).

## Despliegue en producción

En producción, el propio servidor Express sirve el frontend compilado, así que **todo vive en un único dominio** (sin CORS entre partes, cookies de sesión sin fricción).

**Opción recomendada — un servicio en [Render](https://render.com) o [Railway](https://railway.app):**

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Variables de entorno: `NODE_ENV=production` (y `OPENAI_API_KEY` si se usa IA)

> Nota sobre la persistencia: en planes gratuitos el disco suele ser efímero, por lo que la base SQLite se reinicia en cada redeploy. Para persistencia real, añade un disco/volumen o migra la base a un servicio alojado (p. ej. Turso, compatible con SQLite).

**Sobre Vercel:** Vercel es ideal para el frontend estático, pero su modelo _serverless_ (sin disco persistente) no encaja con un backend Express + SQLite. Para desplegar aquí, lo natural es alojar el frontend en Vercel y la API en Render/Railway, o migrar la base a Turso.

## Estructura

```
src/            Frontend React (páginas, componentes, contexto de auth)
server/         API Express
  auth/         hash de contraseñas, sesiones, middleware
  routes/       auth · leads · priorizar · admin
  ai/           proveedores (OpenAI, Ollama, heurística) y parseo de notas
  db.js         esquema SQLite
public/         estáticos (coloca aquí logo.png)
```

## El logo

Coloca tu logotipo como `public/logo.png` (cuadrado, se recorta a círculo). Si el archivo no existe, la app usa un emblema SVG de respaldo, así que nunca se ve rota.

---

_Proyecto personal. Las cifras de la calculadora son estimaciones orientativas y no constituyen asesoramiento financiero._
