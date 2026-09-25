# Base de la semana 3 — Hilo Cliente

Este proyecto es **el punto de partida del taller del viernes 25**, para las parejas que no tengan
funcionando su proyecto de la semana 3. Es el caso docente (mesa de ayuda), no un producto propio:
el listado de tickets con el estado mostrado **solo con un punto de color**.

## Cómo arrancarlo

1. Descomprimir la carpeta dentro de su repositorio (el contenido, no la carpeta).
2. En la terminal, dentro del proyecto: `npm install`  (una sola vez, tarda un par de minutos).
3. Después: `npm run dev` y abrir la dirección que imprime.

## Qué trae

- `src/App.svelte` — el listado de tickets. El estado es un punto de color, sin palabra.
- `src/app.css` — todo el CSS del proyecto, importado desde `src/main.ts`.
- `index.html` — como lo deja Vite, con `lang="en"`: uno de los puntos del taller es corregirlo.
- `docs/decisiones.md` — vacío, para las decisiones del taller.

## Qué NO trae

`src/Formulario.svelte` no existe: eso es justamente lo que se construye en el taller.
