import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
    SiHtml5,
    SiCss3,
    SiJavascript,
    SiTypescript,
    SiReact,
    SiMysql,
    SiFirebase,
    SiExpo,
    SiClaude,
    SiNextdotjs,
    SiSupabase,
    SiNuxtdotjs,
    SiExpress,
    SiMongodb,
} from "react-icons/si";
import IconsContainer from "@/components/IconsContainer";
import trayectoriaData from "@data/Trajectory.json";

const COMPONENT_ICONS = {
    html: SiHtml5,
    css: SiCss3,
    js: SiJavascript,
    ts: SiTypescript,
    react: SiReact,
    "react-native": SiReact,
    mysql: SiMysql,
    firebase: SiFirebase,
    expo: SiExpo,
    ai: SiClaude,
    nextjs: SiNextdotjs,
    supabase: SiSupabase,
    nuxt: SiNuxtdotjs,
    express: SiExpress,
    mongodb: SiMongodb,
};

const CREAM_RGB = [255, 235, 205];
const PAPER_RGB = [86, 90, 110];
const TOMATO_RGB = [255, 99, 71];

const lerpColor = (progress, from = CREAM_RGB) => {
    const [r, g, b] = from.map((c, i) => Math.round(c + (TOMATO_RGB[i] - c) * progress));
    return `rgb(${r}, ${g}, ${b})`;
};

// Punto de referencia del viewport que la flecha sigue mientras se hace
// scroll: un poco por encima de la mitad real, para no terminar tapada por
// el nav flotante que vive en la franja inferior de la pantalla.
const FOCUS_RATIO = 0.42;

// Timeline vertical: rail a la izquierda en móvil, línea central con
// tarjetas alternadas en desktop. Cada año es un nodo rojo sobre la línea
// y una flecha triangular la recorre siguiendo el scroll.
export default function Trajectory() {
    const { t } = useTranslation();
    const events = trayectoriaData.events;
    const containerRef = useRef(null);
    const markerRef = useRef(null);
    const polygonRef = useRef(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let frame = null;

        const update = () => {
            frame = null;
            const rect = container.getBoundingClientRect();
            const viewportHeight = window.innerHeight;
            const scrollY = window.scrollY;
            const containerTop = rect.top + scrollY;
            const focusOffset = viewportHeight * FOCUS_RATIO;

            const startScrollY = containerTop - focusOffset;
            const idealEndScrollY = containerTop + rect.height - focusOffset;
            const maxScrollY = document.documentElement.scrollHeight - viewportHeight;
            const endScrollY = Math.min(idealEndScrollY, maxScrollY);

            const range = endScrollY - startScrollY;
            const progress = range > 0
                ? Math.min(1, Math.max(0, (scrollY - startScrollY) / range))
                : (scrollY >= startScrollY ? 1 : 0);

            const markerEl = markerRef.current;
            const polygonEl = polygonRef.current;
            if (markerEl && polygonEl) {
                markerEl.style.top = `${progress * 100}%`;
                const isPaper = document.documentElement.classList.contains("dark");
                polygonEl.setAttribute("fill", lerpColor(progress, isPaper ? PAPER_RGB : CREAM_RGB));
            }
        };

        const onScroll = () => {
            if (frame) return;
            frame = requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);

        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <ol ref={containerRef} className="relative w-full flex flex-col gap-[2em] md:gap-[2.5em] py-[1.5em]">
            {/* Línea vertical: rail izquierdo en móvil, centrada en desktop */}
            <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-[1.375em] md:left-1/2 w-px -translate-x-1/2 rounded-full bg-zinc-500/60 dark:bg-[#9aa0b8]/80"
            />

            {/* Flecha original que recorre la línea con el scroll (crema → tomate) */}
            <svg
                ref={markerRef}
                aria-hidden="true"
                className="absolute left-[1.375em] md:left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 overflow-visible"
                viewBox="-6 -13 12 24"
                style={{ top: "0%", width: "0.8em", height: "1.6em" }}
            >
                <polygon ref={polygonRef} points="-6,-13 6,-13 0,11" fill="#ffebcd" />
            </svg>

            {events.map((event, index) => {
                const left = index % 2 === 0;

                return (
                    <li
                        key={event.year}
                        className={`reveal relative pl-[3.5em] md:w-1/2 ${
                            left
                                ? "md:self-start md:pl-0 md:pr-[2.75em]"
                                : "md:self-end md:pl-[2.75em]"
                        }`}
                    >
                        <article
                            className={`surface-panel rounded-[0.15em] border border-cream/10 dark:border-[#9aa0b8]/20 shadow-[0_0.5em_1.5em_-0.5em_rgba(0,0,0,0.45)] dark:shadow-[0_0.25em_1em_rgba(31,35,53,0.08)] p-[1.25em] flex flex-col gap-[1em] text-center ${
                                left ? "md:items-end md:text-right" : "md:items-start md:text-left"
                            }`}
                        >
                            <h3 className="font_juan_tittle_trajectory">{event.year}</h3>
                            <p className="font_juan_text_trajectory">
                                {t(`trajectory.${event.year}.description`)}
                            </p>
                            <p className="font_juan_framework_trajectory">
                                {t(`trajectory.${event.year}.toolTitle`)}
                            </p>
                            <div
                                className={`flex flex-row flex-wrap gap-[0.5em] w-full justify-center ${
                                    left ? "md:justify-end" : "md:justify-start"
                                }`}
                            >
                                {Object.keys(event.framework).map((key) => (
                                    <IconsContainer
                                        key={key}
                                        alt={event.framework[key].alt}
                                        Icon={COMPONENT_ICONS[key]}
                                    />
                                ))}
                            </div>
                        </article>
                    </li>
                );
            })}
        </ol>
    );
}
