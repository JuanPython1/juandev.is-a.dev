import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { IoGitBranchOutline } from "react-icons/io5";
import { MdOutlineArrowOutward, MdOutlineOpenInFull, MdClose, MdArrowBack, MdArrowForward } from "react-icons/md";
import { Ascii } from "ascii.rest/react";
import { cn } from "@/lib/utils";
import ButtonProject from "@components/buttonProject/ButtonProject";

// Un solo spinner de terminal (|/-\), grande y legible sobre la imagen.
const SPINNER_FRAMES = ["|", "/", "-", "\\"];
const miniSpinner = {
    meta: {
        name: "mini spinner",
        category: "ui",
        note: "a single loading spinner",
        cols: 1,
        rows: 1,
        fps: 8,
    },
    default: () => (t) => SPINNER_FRAMES[Math.floor(t * 8) % SPINNER_FRAMES.length],
};

const AUTO_ADVANCE_MS = 8000;

const ContainerProject_Recent = ({ Projects }) => {
    const { t, i18n } = useTranslation();
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [theme, setTheme] = useState(() => {
        // La clase ya viene puesta por el script de index.html; si aún no
        // está, se deduce con la misma regla de ButtonThemeMode para no
        // mostrar las imágenes del tema contrario al primer pintado.
        if (document.documentElement.classList.contains("dark")) return "dark";
        try {
            const t = localStorage.getItem("theme") || "light";
            if (t === "dark" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches)) return "dark";
        } catch (e) { /* sin localStorage: se usa el tema por defecto */ }
        return "light";
    });
    const [fade, setFade] = useState(false);
    const [pendingIndex, setPendingIndex] = useState(null);
    const [autoPlay, setAutoPlay] = useState(true);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    const [restartTick, setRestartTick] = useState(0);
    const descRef = useRef(null);

    const total = Projects.length;
    const activeProject = Projects[selectedIndex];
    const imageSrc = theme === "dark" ? activeProject.imgLight : activeProject.img;

    useEffect(() => {
        const observer = new MutationObserver(() => {
            setFade(true);
            setTimeout(() => {
                setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
                setFade(false);
            }, 70);
        });

        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!autoPlay || isLightboxOpen || total <= 1) return;

        const timer = setTimeout(() => {
            setFade(true);
            setPendingIndex((selectedIndex + 1) % total);
            setTimeout(() => {
                setSelectedIndex((prev) => (prev + 1) % total);
            }, 600);
            setTimeout(() => {
                setFade(false);
                setPendingIndex(null);
            }, 1000);
        }, AUTO_ADVANCE_MS);

        return () => clearTimeout(timer);
    }, [autoPlay, isLightboxOpen, selectedIndex, total]);

    // Si la descripción desborda su recuadro: espera, baja lento, espera
    // abajo, vuelve arriba y repite. Solo corre con el proyecto ya visible
    // (después del fade de cambio) y solo se detiene si haces scroll en ella.
    useEffect(() => {
        const el = descRef.current;
        if (!el || isLightboxOpen || fade) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        el.scrollTop = 0;

        const WAIT_TOP_MS = 3000;
        const WAIT_BOTTOM_MS = 2500;
        const SPEED_PX_S = 14;

        let raf = 0;
        let stopped = false;
        let cancelled = false;
        let pos = 0;
        let inView = true;
        let last = performance.now();
        let phase = "wait-top";
        let phaseStart = last;

        const maxScroll = () => el.scrollHeight - el.clientHeight;

        // El usuario hizo scroll en la descripción: frena la rotación
        // de proyectos y apaga el auto-scroll de la descripción.
        const stopOnInteract = () => {
            if (maxScroll() <= 1 || stopped) return;
            stopped = true;
            cancelAnimationFrame(raf);
            raf = 0;
            setAutoPlay(false);
        };

        el.addEventListener("wheel", stopOnInteract, { passive: true });
        el.addEventListener("touchmove", stopOnInteract, { passive: true });

        const io = new IntersectionObserver(
            ([entry]) => {
                inView = entry.isIntersecting;
            },
            { threshold: 0 }
        );
        io.observe(el);

        const step = (now) => {
            if (inView) {
                const dt = Math.min(now - last, 100);
                if (phase === "wait-top") {
                    if (now - phaseStart >= WAIT_TOP_MS && maxScroll() > 1) {
                        phase = "scroll";
                        phaseStart = now;
                    }
                } else if (phase === "scroll") {
                    const max = maxScroll();
                    if (max <= 1) {
                        pos = 0;
                        el.scrollTop = 0;
                        phase = "wait-top";
                        phaseStart = now;
                    } else {
                        pos = Math.min(max, pos + (SPEED_PX_S * dt) / 1000);
                        el.scrollTop = pos;
                        if (pos >= max) {
                            phase = "wait-bottom";
                            phaseStart = now;
                        }
                    }
                } else if (phase === "wait-bottom") {
                    if (now - phaseStart >= WAIT_BOTTOM_MS) {
                        phase = "done";
                    }
                }
            }
            last = now;
            if (phase === "done") {
                raf = 0;
                return;
            }
            raf = requestAnimationFrame(step);
        };

        const ensureRunning = () => {
            if (cancelled || stopped) return;
            pos = 0;
            el.scrollTop = 0;
            phase = "wait-top";
            phaseStart = performance.now();
            last = phaseStart;
            if (maxScroll() > 1 && !raf) {
                raf = requestAnimationFrame(step);
            }
        };

        ensureRunning();

        const onResize = () => {
            if (stopped) return;
            if (maxScroll() <= 1 && raf) {
                cancelAnimationFrame(raf);
                raf = 0;
            } else {
                ensureRunning();
            }
        };
        window.addEventListener("resize", onResize);

        // Las fuentes cargan tarde y cambian la altura del texto:
        // revalida el desborde cuando estén listas.
        if (document.fonts?.ready) {
            document.fonts.ready.then(() => {
                if (!cancelled && !stopped && maxScroll() > 1 && !raf) {
                    ensureRunning();
                }
            });
        }

        return () => {
            cancelled = true;
            cancelAnimationFrame(raf);
            io.disconnect();
            window.removeEventListener("resize", onResize);
            el.removeEventListener("wheel", stopOnInteract);
            el.removeEventListener("touchmove", stopOnInteract);
        };
    }, [selectedIndex, isLightboxOpen, fade, restartTick, i18n.resolvedLanguage]);

    useEffect(() => {
        if (!isLightboxOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") setIsLightboxOpen(false);
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isLightboxOpen]);

    useEffect(() => {
        if (!isLightboxOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isLightboxOpen]);

    const goTo = (index) => {
        setAutoPlay(false);
        setRestartTick((tick) => tick + 1);
        const next = (index + total) % total;
        if (next === selectedIndex) return;
        setFade(true);
        setPendingIndex(next);
        setTimeout(() => {
            setSelectedIndex(next);
        }, 600);
        setTimeout(() => {
            setFade(false);
            setPendingIndex(null);
        }, 1000);
    };

    return (
        <>
            <div className="flex flex-col gap-[0.75em] w-full">
                <article
                    className={cn(
                        "surface-panel rounded-[0.375em] border border-red-300/25 dark:border-red-200/40 p-[1em] sm:p-[1.25em] flex flex-col sm:flex-row gap-[1em] sm:gap-[1.25em] w-full h-auto"
                    )}
                >
                    <button
                        type="button"
                        onClick={() => setIsLightboxOpen(true)}
                        aria-label={t("projects.viewFullscreen")}
                        title={t("projects.viewFullscreen")}
                        className="group relative block w-full sm:w-[20em] shrink-0 aspect-[1.62] sm:self-center overflow-hidden rounded-[0.25em] border border-red-300/30 dark:border-red-200/40"
                    >
                        <img
                            src={imageSrc}
                            alt={t(`projects.items.${activeProject.id}.title`)}
                            className={cn(
                                "w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]",
                                fade && "opacity-0"
                            )}
                        />
                        <span
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none bg-scanlines"
                        />
                        <span className="absolute left-[0.375em] bottom-[0.375em] bg-zinc-800/80 dark:bg-zinc-500/70 text-zinc-100 text-[0.6em] tracking-[0.2em] px-[0.4em] py-[0.1em] rounded-[0.25em]">
                            {String(selectedIndex + 1).padStart(2, "0")}
                            <span className="opacity-60">/{String(total).padStart(2, "0")}</span>
                        </span>
                        {fade && (
                            <span className="absolute inset-0 flex items-center justify-center text-cream drop-shadow-[0_0_0.5em_rgb(0_0_0/0.6)]">
                                <Ascii
                                    piece={miniSpinner}
                                    style={{
                                        fontSize: "2.5em",
                                        margin: 0,
                                        lineHeight: 1,
                                        fontFamily: "ui-monospace, monospace",
                                    }}
                                />
                            </span>
                        )}
                    </button>

                    <div className="flex flex-col gap-[0.5em] min-w-0 flex-1">
                        <div className="relative flex flex-col gap-[0.5em]">
                            <div className={cn(
                                "flex flex-col gap-[0.5em] transition-opacity duration-300",
                                fade && "opacity-0"
                            )}>
                                <p className="text-[0.65em] uppercase tracking-[0.25em] text-red-300 dark:text-red-200">
                                    {String(selectedIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                                </p>
                                <h3
                                    className="font_juan_title_projects text-[1em] truncate"
                                    title={t(`projects.items.${activeProject.id}.title`)}
                                >
                                    {t(`projects.items.${activeProject.id}.title`)}
                                </h3>
                                <div ref={descRef} className="h-[10em] sm:h-[9em] overflow-y-auto pr-[0.5em]">
                                    <p className="text-red-400 dark:text-red-200 text-[0.8em] leading-relaxed">
                                        {t(`projects.items.${activeProject.id}.description`)}
                                    </p>
                                </div>
                            </div>
                            {fade && (
                                <span className="absolute inset-0 flex items-center justify-center text-cream">
                                    <Ascii
                                        piece={miniSpinner}
                                        style={{
                                            fontSize: "2em",
                                            margin: 0,
                                            lineHeight: 1,
                                            fontFamily: "ui-monospace, monospace",
                                        }}
                                    />
                                </span>
                            )}
                        </div>
                        <div className="flex flex-row items-center justify-between gap-[0.5em] mt-auto">
                            <div className="flex flex-row gap-[0.5em]">
                                <ButtonProject url={activeProject.github}>
                                    <IoGitBranchOutline size="1.125em" />
                                </ButtonProject>
                                {activeProject.deploy && (
                                    <ButtonProject url={activeProject.deploy}>
                                        <MdOutlineArrowOutward size="1.125em" />
                                    </ButtonProject>
                                )}
                            </div>
                            <div className="flex flex-row gap-[0.375em]">
                                <button
                                    type="button"
                                    onClick={() => setIsLightboxOpen(true)}
                                    aria-label={t("projects.viewFullscreen")}
                                    title={t("projects.viewFullscreen")}
                                    className="flex items-center justify-center w-[1.75em] h-[1.75em] rounded-full border-[0.0625em] border-red-300 dark:border-red-200 text-cream transition-colors duration-300 hover:bg-red-300 hover:text-zinc-900 dark:hover:bg-red-400 dark:hover:text-zinc-900"
                                >
                                    <MdOutlineOpenInFull size="1em" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => goTo(selectedIndex - 1)}
                                    aria-label={t("projects.prev")}
                                    title={t("projects.prev")}
                                    className="flex items-center justify-center w-[1.75em] h-[1.75em] rounded-full border-[0.0625em] border-red-300 dark:border-red-200 text-cream transition-colors duration-300 hover:bg-red-300 hover:text-zinc-900 dark:hover:bg-red-400 dark:hover:text-zinc-900"
                                >
                                    <MdArrowBack size="1em" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => goTo(selectedIndex + 1)}
                                    aria-label={t("projects.next")}
                                    title={t("projects.next")}
                                    className="flex items-center justify-center w-[1.75em] h-[1.75em] rounded-full border-[0.0625em] border-red-300 dark:border-red-200 text-cream transition-colors duration-300 hover:bg-red-300 hover:text-zinc-900 dark:hover:bg-red-400 dark:hover:text-zinc-900"
                                >
                                    <MdArrowForward size="1em" />
                                </button>
                            </div>
                        </div>
                    </div>
                </article>

                {total > 1 && (
                    <div className="flex flex-row flex-wrap justify-center gap-[0.5em]">
                        {Projects.map((project, index) => (
                            <button
                                key={project.id}
                                type="button"
                                onClick={() => goTo(index)}
                                aria-current={index === selectedIndex ? "true" : undefined}
                                className={cn(
                                    "relative overflow-hidden flex items-center gap-[0.5em] px-[0.75em] py-[0.375em] min-h-[2em] rounded-[0.375em] border border-red-300/30 dark:border-red-200/40 font_juan_title_projects leading-snug transition-colors duration-300",
                                    index === selectedIndex
                                        ? "bg-brick dark:bg-red-300"
                                        : "bg-charcoal dark:bg-brick hover:bg-red-300 dark:hover:bg-red-400"
                                )}
                            >
                                <span className="text-[0.65em] tracking-[0.2em] opacity-70">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                <span className="text-[0.8em] tracking-[0.02em]">{t(`projects.items.${project.id}.title`)}</span>
                                {index === selectedIndex && autoPlay && !isLightboxOpen && pendingIndex === null && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute left-0 bottom-0 h-[0.125em] bg-cream/80 dark:bg-white/80 animate-project-selector-progress"
                                        style={{ animationDuration: `${AUTO_ADVANCE_MS}ms` }}
                                    />
                                )}
                                {index === pendingIndex && (
                                    <Ascii
                                        piece={miniSpinner}
                                        style={{
                                            fontSize: "1em",
                                            margin: 0,
                                            lineHeight: 1,
                                            fontFamily: "ui-monospace, monospace",
                                        }}
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {isLightboxOpen && createPortal(
                <div
                    className="project-lightbox fixed inset-0 z-50 flex items-center justify-center bg-charcoal/90 backdrop-blur-sm p-[1.5em] overflow-y-auto"
                    onClick={() => setIsLightboxOpen(false)}
                >
                    <button
                        type="button"
                        onClick={() => setIsLightboxOpen(false)}
                        aria-label={t("projects.closeFullscreen")}
                        title={t("projects.closeFullscreen")}
                        className="fixed top-[1.5em] right-[1.5em] flex items-center justify-center w-[2.5em] h-[2.5em] rounded-[0.375em] bg-charcoal/60 dark:bg-brick/70 backdrop-blur border border-cream/25 text-cream transition-colors hover:bg-brick dark:hover:bg-red-400"
                    >
                        <MdClose size="1.25em" />
                    </button>

                    <div
                        className="flex flex-col items-center gap-[1.5em] w-full max-w-[min(90vw,81vh,90em)] my-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-full aspect-[1.62] rounded-[0.375em] overflow-hidden border border-red-300/25 dark:border-red-200/30">
                            <img
                                src={imageSrc}
                                alt={t(`projects.items.${activeProject.id}.title`)}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className="flex flex-col items-center text-center gap-[1em]">
                            <p className="text-[0.65em] uppercase tracking-[0.25em] text-red-300 dark:text-red-200">
                                {String(selectedIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                            </p>
                            <h2 className="project-lightbox-title font_juan_title_projects text-[1.25em]">
                                {t(`projects.items.${activeProject.id}.title`)}
                            </h2>
                            <p className="project-lightbox-desc text-red-400 dark:text-red-200 text-[1em] max-w-[35em] mx-auto">
                                {t(`projects.items.${activeProject.id}.description`)}
                            </p>
                            <div className="flex flex-row gap-[0.5em]">
                                <ButtonProject url={activeProject.github}>
                                    <IoGitBranchOutline size="1.125em" />
                                </ButtonProject>
                                {activeProject.deploy && (
                                    <ButtonProject url={activeProject.deploy}>
                                        <MdOutlineArrowOutward size="1.125em" />
                                    </ButtonProject>
                                )}
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </>
    );
};

export default ContainerProject_Recent;
