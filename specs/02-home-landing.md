# SPEC 02 — Home page (landing) de Arcade Vault

> **Status:** Aprobado
> **Depends on:** 01-pantallas-visuales-mvp
> **Date:** 2026-08-08
> **Objective:** Implementar la nueva página de Inicio (Home) de Arcade Vault en `/`, tal como está en `references/templates/home-about/home.jsx`, migrando la Biblioteca actual de `/` a `/biblioteca` y actualizando el Nav y los enlaces internos afectados por ese cambio de ruta.

## Alcance

**Dentro:**

- Nueva ruta `/` que renderiza el Home (landing de marketing) portado de `references/templates/home-about/home.jsx`: hero con silhouettes flotantes animadas, sección "¿Por qué Arcade Vault?" (4 feature cards), preview de 6 juegos (`GAMES.slice(0, 6)`), sección de stats, actividad en vivo (ticker de puntuaciones recientes + top jugadores del día, con datos mock estáticos igual que en el template), sección de precios (plan único gratis + FAQ), y CTA final.
- Migración de la Biblioteca (grid de juegos con buscador y filtro por categoría) de `/` a `/biblioteca`, reutilizando `components/Library.tsx` sin cambios internos.
- Nuevo componente `components/Home.tsx` (Client Component) con el hook `useReveal` (IntersectionObserver para animaciones al hacer scroll) portado de `home.jsx`.
- Nuevo componente `app/biblioteca/page.tsx` que renderiza `<Library />`.
- Actualización de `components/Nav.tsx`: agregar el link "Inicio" → `/`, cambiar el link "Biblioteca" → `/biblioteca` (desktop y panel móvil), logo sigue apuntando a `/`. El link "Acerca de" **no** se agrega todavía (queda para un spec futuro).
- Actualización de los enlaces "Volver al Vault" / "Volver a la Biblioteca" que hoy apuntan a `/` para que apunten a `/biblioteca`: `components/GameDetail.tsx`, `components/GamePlayer.tsx`, `components/HallOfFame.tsx`.
- `components/Auth.tsx` no cambia: el redirect tras login/crear cuenta/invitado sigue siendo `router.push("/")`, que ahora apunta al nuevo Home (decisión confirmada).
- Lógica de "activo" en el Nav: `/` resalta "Inicio"; `/biblioteca`, `/juego/[id]` y `/juego/[id]/jugar` resaltan "Biblioteca" (mismo comportamiento que hoy, solo que ahora sobre la nueva ruta).
- Port de las clases CSS necesarias de `references/templates/home-about/styles.css` a `app/globals.css` (secciones `.home-*`, `.feature-*`, `.mini-*`, `.ft-*`, `.stat-*`, `.activity-*`, `.tick-*`, `.top-*`, `.pricing-*`, `.price-*`, `.faq-*`, `.final-*`, `.reveal`/`.in`, silhouettes `.home-silos`/`.silo`), agregadas como sección nueva sin tocar tokens/clases ya existentes (los `:root` de ambos archivos son idénticos).
- Todo el copy en español, igual que en el template.

**Fuera de alcance (para futuros specs):**

- Página "Acerca de" / Contacto (`about.jsx`) y su formulario — spec aparte.
- Link "Acerca de" en el Nav (se agrega junto con la página About).
- Cualquier dato dinámico real para el ticker de actividad o el top de jugadores del día (siguen siendo arrays mock estáticos, igual que en el template).
- Cambios a la lógica interna de `Library.tsx` o `GameCard.tsx` más allá de su nueva ubicación de ruta.
- Sincronización de búsqueda/filtro de la Biblioteca con query params.
- SEO/metadata específica del Home más allá de lo ya definido en `app/layout.tsx`.

## Modelo de datos

Este spec no introduce estructuras de datos nuevas: el Home reutiliza `GAMES` de `lib/data.ts` (ya existente) para el preview de juegos, y los datos del ticker de actividad / top jugadores del día se quedan como arrays mock estáticos definidos inline en `components/Home.tsx`, igual que en `home.jsx` — no se agregan a `lib/data.ts` porque no representan datos reales del dominio (son decorativos, como ya se decidió en el spec 01 para otros elementos mock).

## Plan de implementación

1. Crear `app/biblioteca/page.tsx` que renderiza `<Library />` (idéntico contenido al actual `app/page.tsx`). Test manual: `npm run dev`, `/biblioteca` muestra el mismo grid, buscador y filtros que hoy muestra `/`.

2. Portar a `app/globals.css` las clases necesarias de `references/templates/home-about/styles.css` para el Home: silhouettes (`.home-silos`, `.silo`, `.s1`–`.s8`), hero (`.home-hero`, `.home-hero-inner`, `.hero-eyebrow`, `.home-title`, `.line-1/2/3`, `.home-sub`, `.home-ctas`, `.hero-scroll`), secciones (`.home-section`, `.section-head`, `.kicker`, `.section-title`, `.section-rule`), features (`.feature-grid`, `.feature-card`, `.ft-icon`, `.ft-title`, `.ft-desc`), preview de juegos (`.mini-rail`, `.mini-card`, `.mini-cover`, `.mini-meta`, `.mini-title`, `.mini-cat`), stats (`.home-stats`, `.stats-inner`, `.stat-block`, `.stat-n`, `.stat-u`, `.stat-s`), actividad (`.activity-grid`, `.activity-card`, `.ac-head`, `.ac-title`, `.ticker`, `.tick-row`, `.tk-*`, `.lb-link`, `.top-list`, `.top-row`, `.top1/2/3`, `.tp-*`), pricing (`.pricing-grid`, `.price-card`, `.pc-*`, `.pricing-faq`, `.faq-item`, `.faq-q`, `.faq-a`), CTA final (`.home-final`, `.final-title`, `.final-cta`, `.final-tag`), y el patrón `.reveal`/`.in` con sus transiciones. Se agregan como bloque nuevo al final del archivo, sin modificar clases existentes. Test manual: el build de Tailwind/PostCSS sigue compilando sin errores (`npm run dev` no rompe estilos existentes en `/biblioteca`).

3. Crear `components/Home.tsx` (Client Component) portando `home.jsx`: hook `useReveal` local (IntersectionObserver sobre `.reveal`), `FloatingSilhouettes`, `MiniCard` (usa `GameCard`-style `cover-bg` + `game.cover`), `FeatureIcon`, y el cuerpo del componente `Home`. Reemplaza `navigate(...)` del template por `useRouter()`/`Link` de `next/navigation`: "EXPLORAR JUEGOS" y "VER TODOS LOS JUEGOS →" y "INSERTAR MONEDA →" → `/biblioteca`; "CREAR CUENTA" y "EMPEZAR GRATIS →" → `/auth`; click en `MiniCard` → `/juego/[id]`; "VER SALÓN →" → `/salon-de-la-fama`. Test manual: componente renderiza sin errores de tipos.

4. Reemplazar `app/page.tsx` para que renderice `<Home />` en vez de `<Library />`. Test manual: `/` muestra el hero "EL ARCADE CLÁSICO ESTÁ DE VUELTA", las animaciones de scroll (`reveal`) se activan al bajar, y los 6 juegos del preview coinciden con los primeros 6 de `GAMES`.

5. Actualizar `components/Nav.tsx`: agregar link "Inicio" → `/` (desktop y panel móvil) antes de "Biblioteca"; cambiar el `href` de "Biblioteca" de `/` a `/biblioteca`; el logo mantiene su `href="/"`; ajustar `isActive` para que `"inicio"` sea `pathname === "/"` y `"biblioteca"` cubra `/biblioteca`, `/juego/*` (igual lógica que hoy, solo el pathname base cambia). Test manual: en `/`, "Inicio" aparece resaltado; en `/biblioteca` y en `/juego/[id]`, "Biblioteca" aparece resaltado.

6. Actualizar los enlaces "Volver al Vault"/"Volver a la Biblioteca" de `/` a `/biblioteca` en `components/GameDetail.tsx` (línea ~51), `components/GamePlayer.tsx` (línea ~157) y `components/HallOfFame.tsx` (línea ~117). Test manual: desde el detalle de un juego, el reproductor y el salón de la fama, el botón correspondiente navega a `/biblioteca` y muestra el grid.

7. Pase de verificación manual end-to-end: recorrer `/` → scroll completo verificando animaciones y CTAs → `/biblioteca` → `/juego/[id]` → "Volver al Vault" → `/salon-de-la-fama` → "Volver a la Biblioteca" → `/auth` (login/invitado) → confirmar redirect a `/` con sesión iniciada visible en Nav. Confirmar que no hay errores en consola y que el resultado visual coincide con `references/templates/home-about/`.

## Criterios de aceptación

- [ ] `npm run build` compila sin errores.
- [ ] `npm run lint` pasa sin errores.
- [ ] La ruta `/` muestra el nuevo Home: hero "EL ARCADE CLÁSICO ESTÁ DE VUELTA" con silhouettes flotantes, sección "¿Por qué Arcade Vault?" con 4 feature cards, preview de 6 juegos, stats, actividad en vivo (ticker + top jugadores), pricing con FAQ, y CTA final.
- [ ] Las secciones marcadas `reveal` en el Home aparecen animadas (clase `.in`) al hacer scroll hasta ellas.
- [ ] El botón "▶ EXPLORAR JUEGOS" del hero navega a `/biblioteca`.
- [ ] El botón "✦ CREAR CUENTA" del hero navega a `/auth`.
- [ ] Hacer click en una tarjeta del preview de juegos navega a `/juego/[id]` con el `id` correcto.
- [ ] El botón "VER TODOS LOS JUEGOS →" navega a `/biblioteca`.
- [ ] El botón "VER SALÓN →" navega a `/salon-de-la-fama`.
- [ ] El botón "EMPEZAR GRATIS →" del pricing navega a `/auth`.
- [ ] El botón final "INSERTAR MONEDA →" navega a `/biblioteca`.
- [ ] La ruta `/biblioteca` muestra el grid de juegos con buscador y filtro por categoría, con el mismo comportamiento que tenía antes en `/`.
- [ ] El Nav muestra los links "Inicio", "Biblioteca" y "Salón de la Fama" (sin "Acerca de" todavía), en desktop y en el panel móvil.
- [ ] En `/`, el link "Inicio" del Nav aparece resaltado como activo.
- [ ] En `/biblioteca`, `/juego/[id]` y `/juego/[id]/jugar`, el link "Biblioteca" del Nav aparece resaltado como activo.
- [ ] El logo del Nav navega a `/`.
- [ ] En `/juego/[id]`, el botón "Volver al Vault" navega a `/biblioteca`.
- [ ] En `/juego/[id]/jugar`, el botón "Volver al Vault" del modal de fin de partida navega a `/biblioteca`.
- [ ] En `/salon-de-la-fama`, el botón "VOLVER A LA BIBLIOTECA" navega a `/biblioteca`.
- [ ] Tras iniciar sesión, crear cuenta o entrar como invitado en `/auth`, la app redirige a `/` (el nuevo Home) y el Nav muestra el nombre de usuario.
- [ ] El resultado visual de `/` coincide con `references/templates/home-about/home.jsx` (mismo copy, layout y animaciones).

## Decisiones

- **Sí:** el nuevo Home vive en `/` y la Biblioteca se muda a `/biblioteca`. Es lo idiomático (el landing de marketing pertenece a la raíz del sitio) y así lo confirmó el usuario.
- **No:** poner el Home en una ruta como `/inicio` dejando la Biblioteca en `/`. Sería menos idiomático y no aporta ninguna ventaja sobre mover la Biblioteca.
- **Sí:** implementar solo `home.jsx` en este spec; `about.jsx` (página "Acerca de" + contacto) queda para un spec futuro, y el link "Acerca de" no se agrega al Nav todavía. Evita implementar una página no pedida explícitamente y mantiene el spec enfocado en una sola pantalla.
- **No:** agregar el link "Acerca de" al Nav apuntando a una página inexistente. Generaría un 404 visible para el usuario final.
- **Sí:** los botones "Volver al Vault"/"Volver a la Biblioteca" (en detalle, reproductor y salón de la fama) apuntan a `/biblioteca`. Su intención original siempre fue volver al grid de juegos, no al landing.
- **No:** apuntar esos botones a `/` (Home). Rompería la intención del botón y forzaría un clic extra para llegar al grid.
- **Sí:** el redirect de `/auth` tras login/crear cuenta/invitado sigue siendo `/` (ahora el Home). Así lo confirmó el usuario; no requiere cambios en `Auth.tsx`.
- **No:** cambiar el redirect de auth a `/biblioteca`. Se descartó explícitamente por el usuario.
- **Sí:** mantener la lógica actual de "activo" en el Nav, donde `/juego/[id]` y `/juego/[id]/jugar` resaltan "Biblioteca" (no "Inicio"). Esas pantallas son parte del flujo de jugar, no del landing.
- **No:** dejar esas rutas sin ningún link resaltado en el Nav. Confirmado como innecesario por el usuario.
- **Sí:** los datos del ticker de actividad y el top de jugadores del día quedan como arrays mock estáticos inline en `Home.tsx`, igual que en el template, sin tocar `lib/data.ts`. Son puramente decorativos y no representan datos reales del dominio (mismo criterio aplicado en el spec 01 a otros elementos mock).
- **No:** generar esos datos dinámicamente con `seededScores`/`PLAYERS`. Trabajo adicional no solicitado y ausente en el template original.
- **Sí:** portar el CSS del Home como un bloque nuevo al final de `app/globals.css`, sin tocar clases ni tokens existentes. Los `:root` de `styles.css` y `globals.css` son idénticos, así que no hay conflicto; append es más seguro que intercalar.
- **No:** reorganizar o fusionar `globals.css` por secciones temáticas. Fuera de alcance y con riesgo de romper estilos ya implementados en otras pantallas.
- **Sí:** reutilizar `components/Library.tsx` y `components/GameCard.tsx` sin cambios internos en `/biblioteca`. Ya están implementados y probados en el spec 01; solo cambia su ruta de montaje.
- **No:** reescribir `Library`/`GameCard` como parte de este spec. No hay necesidad funcional, solo un cambio de ruta.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| El hook `useReveal` (IntersectionObserver) se ejecuta durante el render en servidor o antes de montar el DOM | Se ejecuta únicamente dentro de un `useEffect` en `components/Home.tsx` (Client Component), igual que en `home.jsx`; nunca durante el render inicial. |
| Quedan enlaces residuales apuntando a `/` con la intención de llegar a la Biblioteca (rotos semánticamente tras el cambio de ruta) | Se localizaron con `grep` todos los `href="/"` / `router.push("/")` existentes (`Nav.tsx`, `GameDetail.tsx`, `GamePlayer.tsx`, `HallOfFame.tsx`, `Auth.tsx`) antes de escribir este spec; el plan de implementación cubre cada uno explícitamente según la decisión tomada (Biblioteca vs. Home). |
| `next@16.2.10`/`react@19.2.4` con convenciones de App Router distintas a las conocidas por defecto (advertencia de `AGENTS.md`) | Antes de crear `app/biblioteca/page.tsx` o modificar el layout de rutas, consultar `node_modules/next/dist/docs/01-app/` para confirmar la convención vigente de rutas y layouts. |
| Las clases CSS nuevas (`.home-*`, `.feature-*`, etc.) colisionan por nombre con clases ya existentes en `app/globals.css` | Se verificó previamente que ninguna de esas clases existe hoy en `globals.css` (búsqueda sin coincidencias) y que los `:root` de ambos archivos son idénticos; el port se hace como bloque nuevo al final del archivo. |
| Desajuste visual entre el Home portado y `references/templates/home-about/` por diferencias sutiles de CSS/markup | El paso 7 (verificación manual end-to-end) incluye comparación visual directa contra el template antes de dar el spec por terminado. |

## Lo que **no** está en este spec

- Página "Acerca de" / Contacto (`about.jsx`).
- Link "Acerca de" en el Nav.
- Datos dinámicos reales para el ticker de actividad o el top de jugadores del día.
- Cambios internos a `Library.tsx` o `GameCard.tsx`.
- Query params para búsqueda/filtro de la Biblioteca.
- SEO/metadata específica del Home.

Cada uno de estos, si se implementa, va en su propio spec.
