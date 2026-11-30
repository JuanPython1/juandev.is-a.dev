# 05 — Módulo: Páginas

Carpeta: [`src/pages/`](../src/pages/)

## `start/start.jsx` — Home (`/`)

**Estado: ✅ Completa.** Es la página principal y la única con contenido real. Se compone de 4 secciones con revelado al hacer scroll (GSAP + ScrollTrigger, `gsap.from` con `once: true`; con `prefers-reduced-motion` no se anima):

### 1. Hero
Reloj digital ASCII (`digital-clock` de `ascii.rest`) arriba del todo, título animado (`title-animation`) con el texto de `start.greeting`, superpuesto sobre un párrafo de introducción (`content-animation`) con el perfil de Juan. Debajo, la escena ASCII animada [`HeroScene`](#heroscenejsx) con parallax de salida al hacer scroll, y un botón-hint (`start.scrollHint`) que lleva suave a `#proyectos`.

Entre secciones hay un separador ASCII ([`SectionDivider`](#sectiondividerjsx)).

### 2. Proyectos recientes
Carrusel manual con pestañas ([`ContainerProject_Recent`](04-componentes.md#container_project_recentcontainerproject_recentjsx), con avance automático, fundido y lightbox) renderizado por [`RecentProjectsContainer`](#recentprojectscontainerjsx).

### 3. Experiencia laboral
Título `experience.sectionTitle` + componente [`WorkExperience`](#workexperiencejsx), que muestra cada experiencia en tarjeta con modal de detalle (`<dialog>`).

### 4. Trayectoria de aprendizaje
Título `start.trajectoryTitle` + componente [`Trajectory`](#trajectoryjsx).

---

### `HeroScene.jsx`

Escena ASCII animada `misty-forest` de `ascii.rest` (importada del paquete: `import { mistyForest } from "ascii.rest/pieces"`), a ancho completo dentro de un panel `surface-panel` con `frame-red`. Reemplaza al antiguo cubo 3D CSS (`FrameworksCube.jsx` + `Tooltip3D.jsx`, eliminados).

### `SectionDivider.jsx`

Separador entre secciones: una sola fila ASCII (`────────────────────────── · ° · ──────────────────────────`, rescatada del catálogo `dividers`) como pieza estática (`fps: 0`, sin costo), en el color del tema y sin `aria` por ser decorativa.


### `RecentProjectsContainer.jsx`

Lee [`Projects.json`](06-datos.md#projectsjson) y renderiza un [`ContainerProject_Recent`](04-componentes.md#container_project_recentcontainerproject_recentjsx) por cada proyecto listado. Contiene un `console.log(projectsRecents)` de debug que no se ha limpiado (ver [08-pendientes-roadmap.md](08-pendientes-roadmap.md)).

### `Trajectory.jsx`

Línea de tiempo vertical en una sola columna (`styles/Trayectory.css`) que lee [`Trajectory.json`](06-datos.md#trajectoryjson) y por cada evento (año) muestra una tarjeta centrada, con año, descripción, título de la herramienta, e íconos de tecnologías vía [`IconsContainer`](04-componentes.md#iconscontainerjsx). La línea serpenteante con cursor triangular sigue el scroll (ver `FOCUS_RATIO` en el componente).

## `about/about.jsx` — About (`/about`)

**Estado: 🚧 Placeholder.** Solo renderiza el texto `About Coming Soon....`. Sin biografía, skills, CV ni ningún contenido real.

## `contact/contact.jsx` — Contact (`/contact`)

**Estado: ✅ Completa.** Sigue el lenguaje visual de `about` (panel `surface-panel` con `frame-red`, texto `font_juan_intro`/`font_juan_tittle`, iconos sobre `bg-brick` y animación `animationBlurIn`). Es una **única sección**: título grande (`about-name` style) con `Let's Talk` / `Hablemos`, párrafo de introducción (`font_juan_intro`) y una grilla de tarjetas de contacto.

### Grilla de medios de contacto

- **WhatsApp** (destacado): tarjeta full-width (`sm:col-span-2`, disposición horizontal) con enlace `https://wa.me/573185731148` y punto pulsante de disponibilidad.
- **Correo**: `mailto:rodriguezjuanwork1@gmail.com`.
- **LinkedIn** y **GitHub**: enlaces externos que abren en pestaña nueva con `rel="noopener noreferrer"`.
- **Ubicación**: tarjeta estática (Cali, Colombia).

El `id` de cada tarjeta es clave i18n: `contact.email`, `contact.linkedin`, `contact.whatsapp`, etc. (datos tomados del `README.md` de la raíz, salvo WhatsApp/ubicación que estaban ausentes).

## Qué falta

- Contenido real de `About` ahora sí completo.
- Quitar el `console.log` de `RecentProjectsContainer.jsx`.
- Ver más detalle priorizado en [08-pendientes-roadmap.md](08-pendientes-roadmap.md).
