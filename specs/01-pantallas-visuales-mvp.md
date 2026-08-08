# SPEC 01 — Pantallas visuales del MVP de Arcade Vault

> **Status:** Implementado 
> **Depends on:** —
> **Date:** 2026-08-06
> **Objective:** Implementar como rutas reales de Next.js todas las pantallas visuales de Arcade Vault (biblioteca, detalle de juego, reproductor simulado, autenticación y salón de la fama) descritas en `references/templates/`, sin lógica de juego real ni backend.

## Alcance

**Dentro:**

- Rutas reales de Next.js App Router para las 5 pantallas: `/` (biblioteca), `/juego/[id]` (detalle), `/juego/[id]/jugar` (reproductor), `/auth`, `/salon-de-la-fama`.
- `components/Nav.tsx` integrado en `app/layout.tsx` (visible en todas las rutas), incluyendo el menú hamburguesa móvil con panel deslizante.
- Footer (el mismo texto/estilo que en `app.jsx`) integrado en `app/layout.tsx`.
- `lib/data.ts` con los datos mock tipados en TypeScript: `GAMES`, `CATS`, `PLAYERS` y la función `seededScores`.
- Componentes de pantalla en `components/`: `GameCard`, `Library`, `GameDetail`, `GamePlayer`, `Auth`, `HallOfFame`, consumidos por sus respectivas `page.tsx`.
- Sesión falsa vía `localStorage` (`av_user`) leída por `Nav` y escrita por `Auth`; puntuaciones guardadas vía `localStorage` (`av_scores`) escritas por `GamePlayer`.
- Búsqueda por texto y filtro por categoría en la biblioteca, con estado local de React (sin query params).
- Efecto de tilt 3D en las tarjetas de juego al mover el mouse.
- Reproductor con simulación visual: HUD (jugador/puntuación/vidas/nivel), pantalla CRT con arena decorativa animada en CSS, auto-incremento de puntuación por temporizador, pausa, fin de partida y modal de guardado de puntuación.
- Pantalla de auth con tabs de iniciar sesión / crear cuenta, modo invitado, y botones sociales (Google/GitHub) decorativos y no funcionales.
- Salón de la fama con tabs por juego, podio top 3, tabla de puntuaciones con datos mock deterministas, y fila "tu mejor marca" cuando hay sesión iniciada.
- Todo el copy en español, tal como en los templates.
- Comportamiento responsive ya definido en `app/globals.css` (los breakpoints del `styles.css` original ya están portados).

**Fuera de alcance (para futuros specs):**

- Lógica de juego real para cualquiera de los 8 juegos (Bloque Buster, Caída, Serpentina, Glotón, Invasores, Rocas, Ranaria, Duelo Pixel) — solo hay placeholders decorativos.
- Autenticación real / backend (sin validación real de credenciales, sin OAuth funcional para los botones de Google/GitHub).
- Sistema de créditos real ligado a economía de juego.
- Leaderboard con backend o persistencia más allá de `localStorage`.
- Sincronización de búsqueda/filtro con query params en la URL.
- Juegos adicionales a los 8 ya definidos en los templates.
- Efectos de sonido/audio.
- Suite de pruebas automatizadas.
- Metadata SEO por ruta (títulos específicos por página) más allá de lo ya definido en `app/layout.tsx`.

## Modelo de datos

Todo vive en `lib/data.ts`, tipado en TypeScript:

```ts
export interface Game {
  id: string;          // slug, p.ej. "bloque-buster"
  title: string;
  short: string;        // descripción corta (card)
  long: string;         // descripción larga (detalle)
  cat: "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
  cover: string;         // clase CSS del cover art, p.ej. "cover-bricks"
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string;         // p.ej. "12.4K"
}

export const GAMES: Game[];
export const CATS: readonly ["TODOS", "ARCADE", "PUZZLE", "SHOOTER", "VERSUS"];
export const PLAYERS: string[];   // nombres ficticios para el leaderboard

export interface ScoreRow {
  rank: number;
  name: string;
  score: number;
  date: string;    // "DD/MM/YYYY"
}

export function seededScores(seed: number, count?: number): ScoreRow[];
```

Estructuras adicionales, definidas donde se usan (no en `lib/data.ts`):

```ts
// localStorage "av_user" — leído/escrito en components/Nav.tsx y components/Auth.tsx
interface AuthUser {
  name: string;
}

// localStorage "av_scores" — escrito en components/GamePlayer.tsx
interface SavedScore {
  game: string;   // Game.id
  score: number;
  name: string;
  at: number;      // Date.now()
}
```

Convenciones:

- `Game.id` es el único identificador usado en las rutas dinámicas (`/juego/[id]`).
- `seededScores` es determinista: mismo `seed` siempre produce el mismo orden de filas (algoritmo LCG, igual que en `data.jsx`).
- Las claves de `localStorage` (`av_user`, `av_scores`) se mantienen idénticas a las del template para no romper compatibilidad si se reusa código existente.

## Plan de implementación

1. Crear `lib/data.ts` con los tipos y datos (`GAMES`, `CATS`, `PLAYERS`, `seededScores`) portados de `references/templates/data.jsx`. Test manual: `import { GAMES } from "@/lib/data"` en `app/page.tsx` y renderizar `GAMES.length` sin errores de tipos.

2. Crear `components/Nav.tsx` (Client Component): logo, links "Biblioteca"/"Salón de la Fama" con `next/link`, contador de créditos estático, botón de auth (lee `av_user` de `localStorage` en un `useEffect`; muestra "Iniciar Sesión" o el nombre de usuario), menú hamburguesa móvil con panel deslizante. Integrarlo en `app/layout.tsx` junto con el footer (mismo texto que en `app.jsx`). Test manual: `npm run dev`, la nav y el footer aparecen en `/` con el link activo resaltado.

3. Crear `components/GameCard.tsx` (tilt 3D en hover) y `components/Library.tsx` (hero, buscador, chips de categoría, grid de tarjetas con estado local `q`/`cat`). Reemplazar el contenido de `app/page.tsx` para usar `Library`. Test manual: en `/`, buscar por nombre y filtrar por categoría filtra el grid en vivo; hacer click en una tarjeta navega a `/juego/[id]`.

4. Crear `components/GameDetail.tsx` y `app/juego/[id]/page.tsx` (ruta dinámica que resuelve el `Game` por `id` con `notFound()` si no existe). Incluye cover, tags, descripción, stat-strip, botones "Jugar Ahora" / "Volver al Vault", y leaderboard lateral con `seededScores`. Test manual: navegar a `/juego/bloque-buster` muestra el detalle correcto; un id inexistente muestra 404.

5. Crear `components/GamePlayer.tsx` y `app/juego/[id]/jugar/page.tsx`. Incluye HUD (jugador/puntuación/vidas/nivel), pantalla CRT con arena decorativa animada, temporizador de auto-incremento de puntuación, pausa, botón "Fin", modal de fin de partida que guarda en `av_scores` de `localStorage`, y "Jugar de Nuevo"/"Volver al Vault". Test manual: entrar a jugar, pausar/reanudar, terminar la partida, guardar puntuación y verificar que aparece en `localStorage.av_scores`.

6. Crear `components/Auth.tsx` y `app/auth/page.tsx`. Tabs "Iniciar Sesión"/"Crear Cuenta", campos de formulario, botón "Jugar como Invitado", botones sociales decorativos. Al enviar, escribe `av_user` en `localStorage` y redirige a `/` con `useRouter().push`. Test manual: iniciar sesión con un nombre de usuario, verificar que `Nav` lo muestra en todas las rutas tras navegar.

7. Crear `components/HallOfFame.tsx` y `app/salon-de-la-fama/page.tsx`. Tabs por juego, podio top 3, tabla completa con `seededScores`, y fila "tu mejor marca" cuando hay `av_user` en `localStorage`. Test manual: cambiar de tab por juego actualiza podio y tabla; con sesión iniciada aparece la fila del usuario.

8. Pase de verificación manual end-to-end: recorrer el flujo completo (biblioteca → detalle → jugar → guardar puntuación → salón de la fama → auth → cerrar sesión) confirmando que coincide visualmente con `references/templates/` y que no hay errores en consola.

## Criterios de aceptación

- [ ] `npm run build` compila sin errores.
- [ ] `npm run lint` pasa sin errores.
- [ ] La ruta `/` muestra el hero "ARCADE VAULT", el buscador, los chips de categoría y el grid de tarjetas de los 8 juegos de `GAMES`.
- [ ] Escribir en el buscador de `/` filtra el grid por título en tiempo real.
- [ ] Hacer click en un chip de categoría distinto de "TODOS" muestra solo los juegos de esa categoría.
- [ ] Si la búsqueda/filtro no arroja resultados, se muestra el mensaje "NO HAY RESULTADOS".
- [ ] Hacer click en una tarjeta o en su botón "JUGAR" navega a `/juego/[id]` con el `id` correcto.
- [ ] `/juego/[id]` muestra portada, tags, descripción larga, stat-strip y leaderboard con 10 filas generadas por `seededScores`.
- [ ] `/juego/un-id-inexistente` devuelve 404.
- [ ] El botón "JUGAR AHORA" en `/juego/[id]` navega a `/juego/[id]/jugar`.
- [ ] En `/juego/[id]/jugar`, la puntuación del HUD se incrementa automáticamente mientras el juego no está en pausa ni terminado.
- [ ] El botón "PAUSA"/"REANUDAR" detiene y reanuda el incremento de puntuación, y muestra el overlay "EN PAUSA" cuando está pausado.
- [ ] El botón "FIN" abre el modal de fin de partida mostrando la puntuación final.
- [ ] Guardar la puntuación en el modal la persiste en `localStorage` bajo la clave `av_scores` y muestra el mensaje de confirmación.
- [ ] "JUGAR DE NUEVO" reinicia el HUD (puntuación, vidas, nivel) sin salir de la pantalla.
- [ ] "VOLVER AL VAULT" desde el modal navega a `/`.
- [ ] `/auth` muestra los tabs "INICIAR SESIÓN"/"CREAR CUENTA" y alterna los campos del formulario correctamente.
- [ ] Enviar el formulario de auth (o "JUGAR COMO INVITADO") guarda `av_user` en `localStorage` y redirige a `/`.
- [ ] Tras iniciar sesión, el botón de auth en el `Nav` muestra el nombre de usuario en cualquier ruta.
- [ ] Hacer click en el nombre de usuario en el `Nav` cierra sesión (elimina `av_user` de `localStorage`) y el `Nav` vuelve a mostrar "Iniciar Sesión".
- [ ] `/salon-de-la-fama` muestra tabs por cada juego, un podio con los 3 primeros lugares y una tabla con el resto de posiciones.
- [ ] Cambiar de tab en `/salon-de-la-fama` actualiza el podio y la tabla para ese juego.
- [ ] Con sesión iniciada, `/salon-de-la-fama` muestra la fila "TU MEJOR MARCA"; sin sesión, no aparece.
- [ ] El menú hamburguesa aparece en viewport móvil (<840px) y el menú de escritorio se oculta, y viceversa.
- [ ] Abrir el menú hamburguesa muestra el panel deslizante con los mismos links que la nav de escritorio.
- [ ] El `Nav` y el footer están presentes y son idénticos (mismo copy y estilo) en las 5 rutas.

## Decisiones

- **Sí:** rutas reales de Next.js App Router (`/`, `/juego/[id]`, `/juego/[id]/jugar`, `/auth`, `/salon-de-la-fama`) en vez de un hash-router tipo SPA. Es lo idiomático en App Router y da URLs reales y navegables.
- **No:** portar tal cual el patrón de `app.jsx` con `location.hash`. Desaprovecharía el enrutamiento de archivos de Next.js sin ninguna ventaja a cambio.
- **Sí:** portar la simulación de puntaje automático y la arena decorativa animada del reproductor tal como está en `reproductor.jsx`. No hay input real del jugador ni lógica jugable — es decoración visual del HUD/CRT, compatible con "no implementar ningún juego".
- **No:** reemplazar el reproductor por un placeholder estático sin animación. Perdería fidelidad visual frente al template sin necesidad, dado que no hay lógica de juego real de por medio.
- **Sí:** `localStorage` para sesión (`av_user`) y puntuaciones guardadas (`av_scores`), igual que el template. Es la solución más simple para un MVP sin backend y ya está validada en `app.jsx`.
- **No:** estado solo en memoria de React. Se perdería la persistencia entre recargas que el template ya demuestra, y contradice el comportamiento esperado del Nav (mostrar sesión iniciada al volver a entrar).
- **Sí:** mismo generador determinista `seededScores` (algoritmo con seed numérico) para los leaderboards. Da reproducibilidad sin backend y ya está implementado y probado en `data.jsx`.
- **No:** datos de leaderboard estáticos escritos a mano. Menos variedad entre juegos y reimplementación manual sin ninguna ganancia sobre el generador existente.
- **Sí:** slugs de ruta en español (`/juego/[id]`, `/salon-de-la-fama`). Mantiene consistencia con el copy en español de toda la aplicación.
- **No:** slugs en inglés (`/game/[id]`, `/hall-of-fame`). Rompería la coherencia de idioma del resto del proyecto.
- **Sí:** `Nav` lee `av_user` de `localStorage` directamente en un `useEffect`, sin Context global. Es suficiente para el alcance actual y evita estructura extra innecesaria.
- **No:** `SessionProvider` con React Context en el layout. Sería sobre-ingeniería para un MVP donde solo `Nav` necesita leer la sesión.
- **Sí:** contador de créditos estático "03" en el `Nav`. Es puramente decorativo en el template — no existe lógica de créditos en este MVP.
- **No:** quitar el contador de créditos. Mantiene fidelidad visual con el template sin ningún coste de implementación.
- **Sí:** convención `components/` + `lib/` para componentes y datos compartidos. Es el patrón estándar en proyectos Next.js App Router y separa claramente UI de datos.
- **No:** colocar cada componente junto a su ruta. Generaría duplicación innecesaria, ya que `Nav` y los datos de `lib/data.ts` se comparten entre todas las rutas.
- **Sí:** búsqueda y filtro de categoría como estado local de React, sin query params. Coincide con el comportamiento del template y el MVP no requiere URLs compartibles con filtros aplicados.
- **No:** sincronizar búsqueda/filtro con query params en la URL. Trabajo adicional no solicitado y ausente en el template original.
- **Sí:** mantener el efecto de tilt 3D en las tarjetas de juego (`GameCard`). Es un detalle visual distintivo de la biblioteca, implementable sin dependencias extra.
- **No:** omitir el tilt 3D. Perdería un detalle de marca sin ninguna necesidad real de simplificación.

## Riesgos

| Riesgo                                                                                     | Mitigación                                                                                                                                                     |
| -------------------------------------------------------------------------------------------| ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `localStorage` no disponible (modo privado, o acceso durante el render en servidor)         | Todo acceso a `localStorage` se hace dentro de `useEffect`/handlers de evento (nunca durante el render inicial), envuelto en `try/catch`, igual que en `app.jsx`. |
| Desajuste de hidratación en `Nav`: el servidor renderiza sin sesión, el cliente la lee tras montar | Estado inicial de `Nav` siempre es "sin sesión" en el primer render; se actualiza a la sesión real en `useEffect` tras montar, aceptando el breve parpadeo. |
| Ruta dinámica `/juego/[id]` con un `id` que no coincide con ningún `Game` en `lib/data.ts`  | Resolución del juego llama a `notFound()` de Next.js si no se encuentra el `id`, y todos los links internos usan siempre `Game.id` como fuente única de verdad. |
| Deriva entre las clases CSS usadas en los nuevos componentes y las ya portadas en `app/globals.css` | Los componentes reutilizan exactamente los mismos nombres de clase que `references/templates/*.jsx`; el paso de verificación manual (paso 8) incluye comparación visual contra `Arcade Vault.html`. |
| `next@16.2.10`/`react@19.2.4` con APIs de App Router distintas a las conocidas por defecto (advertencia de `AGENTS.md`) | Antes de implementar rutas dinámicas, `notFound()`, o cualquier data fetching, consultar `node_modules/next/dist/docs/01-app/` para confirmar la convención vigente. |
| Simulación de puntuación en `GamePlayer` (`setInterval` + `Math.random`) ejecutándose durante el render de servidor | El estado de puntuación siempre inicia en `0` en el render; el `setInterval` que la incrementa solo se crea dentro de `useEffect`, nunca durante el render en sí. |

## Lo que **no** está en este spec

- Lógica de juego real para ninguno de los 8 juegos.
- Autenticación real / backend, incluyendo OAuth funcional.
- Sistema de créditos real.
- Leaderboard con backend o persistencia más allá de `localStorage`.
- Búsqueda/filtro sincronizado con query params.
- Juegos adicionales a los 8 ya definidos.
- Efectos de sonido/audio.
- Suite de pruebas automatizadas.
- Metadata SEO por ruta.

Cada uno de estos, si se implementa, va en su propio spec.
