# 04 — Módulo: Componentes reutilizables

Carpeta: [`src/components/`](../src/components/)

## `Nav.jsx`

Barra de navegación **fija en la parte inferior** de la pantalla (`fixed bottom-[5%]`), centrada horizontalmente. Contiene:
- 3 links (Home / About / Contact) definidos en un array `links` con icono de `lucide-react`.
- Un indicador visual (`div` con fondo) que se desplaza con `translateX` según el índice de la ruta activa (`activeIndex`), calculado comparando `useLocation().pathname` contra el array `links`.
- El nombre de la sección activa (`links[activeIndex]?.label`), con fallback `'???'` si no hay match (por ejemplo, en la ruta 404).
- Integra [`ButtonLanguage`](#buttonlanguagejsx) y [`ButtonThemeMode`](#buttonthememodejsx).

El desplazamiento del indicador está **hardcodeado en píxeles** (`activeIndex * 63`), acoplado al ancho fijo de cada link — si se agrega/quita un link o cambia el padding, hay que ajustar ese número a mano.

## `Footer.jsx`

Componente estático sin lógica: muestra el copyright (`©2025 SrJuan.dev - Developer Web & Mobile. All rights reserved.`). El año está hardcodeado como texto, no calculado dinámicamente.

## `IconsContainer.jsx`

Contenedor circular reutilizable para un ícono (`<img>`), con una animación de "salto" (`animate-jump`, definida en `cssComponents/iconsContainerCss.css`) que se dispara por 1.1s al hacer `onMouseEnter`. Recibe `url` y `alt` por props. Usado dentro de [`Trajectory`](05-paginas.md#trajectoryjsx) para los íconos de tecnologías en cada evento de la línea de tiempo.

## `buttonLanguage/ButtonLanguage.jsx`

Selector de idioma. Usa `useTranslation` de `react-i18next` para leer `i18n.resolvedLanguage` y cambiar de idioma con `i18n.changeLanguage()`. Al hacer hover (o foco por teclado, vía `group-focus-within`) sobre el ícono `IoLanguageOutline` aparece un tooltip (mismo estilo/animación `animate-tooltip` que el placeholder original) con dos botones, `EN`/`ES`, resaltando el idioma activo. Ver [`src/i18n/`](01-arquitectura.md#i18n) para la configuración completa.

## `buttonThemeMode/ButtonThemeMode.jsx`

Toggle de tema claro/oscuro. Documentado en detalle en [03-layout-y-tema.md](03-layout-y-tema.md). Usa el ícono `MdOutlineLightMode` de `react-icons` con una animación de giro (`animate-spin`) de 1s al hacer click.

## `buttonProject/ButtonProject.jsx`

Botón genérico de tipo link (`<a target="_blank">`), recibe `url` y `children` (normalmente un ícono). Usado dentro de [`ContainerProject_Recent`](#container_project_recentcontainerproject_recentjsx) para los botones de "ver repo" y "ver deploy" de cada proyecto.

## `Container_Project_Recent/ContainerProject_Recent.jsx`

Consola compacta estilo retro para la sección "Proyectos recientes" del Home: una sola cajita que va pasando por los proyectos como el carrusel original, ajustada al ancho de la sección. Recibe `Projects` (de [`Projects.json`](06-datos.md#projectsjson)). Mini-pantalla lateral con la imagen (marco oscuro, scanlines vía `bg-scanlines`, zoom al hover, contador `01/03`), título truncado, descripción con scroll (y auto-scroll si desborda, como el original) y botones de GitHub/deploy ([`ButtonProject`](#buttonprojectbuttonprojectjsx)) más flechas anterior/siguiente. Pestañas compactas numeradas debajo, con barra de progreso y avance automático cada 8s (se apaga al elegir manual). El cambio trae deslizamiento direccional con fundido (clase `project-switch` en `index.css`, porque el `transition` de `.spotlight` pisa al de Tailwind) más una ráfaga de estática ASCII (`tv-static`) sobre la pantalla. Click en la mini-pantalla abre un lightbox (portal a `body`, cierra con backdrop, `Escape` o botón, y bloquea el scroll).

Comportamiento notable: usa un `MutationObserver` sobre `document.documentElement` para detectar cambios de tema en tiempo real y swapear la imagen (`img` en claro, `imgLight` en oscuro — **los nombres en el JSON están invertidos**). Confirmar intención en [08-pendientes-roadmap.md](08-pendientes-roadmap.md).

## `icons/Expo.jsx`

Ícono SVG de Expo dibujado a mano (componente `SvgExpo`), porque `react-icons` no incluye un logo de Expo. Recibe `fill` y demás props SVG estándar vía spread. Actualmente sin uso (el cubo 3D que lo usaba se reemplazó por la escena ASCII de [`HeroScene`](05-paginas.md#heroscenejsx)).

## Componentes CSS-only

- `cssComponents/iconsContainerCss.css`: animación `animate-jump` para `IconsContainer`.
- `buttonLanguage/buttonlanguage.css` y `buttonThemeMode/iconThemeMode.css`: estilos/tooltips puntuales de esos botones.

## Qué falta

- No hay componentes reutilizables de UI genérica (botón primario, input, modal, etc.) — cada botón (`ButtonLanguage`, `ButtonThemeMode`, `ButtonProject`) es un componente ad-hoc sin abstracción común.
- `components.json` (shadcn/ui) está configurado pero no existe la carpeta `src/components/ui/` ni `src/hooks/` — el kit de componentes de shadcn nunca se instaló realmente. Decidir si se usa o se limpia la config.
- Naming inconsistente en props (`Tittle` en vez de `Title`, mezcla de mayúscula inicial en props de React que normalmente van en camelCase).
