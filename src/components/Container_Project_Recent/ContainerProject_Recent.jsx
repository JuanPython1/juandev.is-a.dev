import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { IoGitBranchOutline } from "react-icons/io5";
import { MdOutlineArrowOutward, MdOutlineOpenInFull, MdClose, MdArrowBack, MdArrowForward } from "react-icons/md";
import { cn } from "@/lib/utils";
import ButtonProject from "@components/buttonProject/ButtonProject";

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

    const transitionTo = (nextIndex) => {
        if (nextIndex === selectedIndex) return;
        setFade(true);
        setPendingIndex(nextIndex);
        setTimeout(() => {
            setSelectedIndex(nextIndex);
        }, 220);
        setTimeout(() => {
            setFade(false);
            setPendingIndex(null);
        }, 520);
    };

    useEffect(() => {
        if (!autoPlay || isLightboxOpen || total <= 1) return;

        const timer = setTimeout(() => {
            const next = (selectedIndex + 1) % total;
            setFade(true);
            setPendingIndex(next);
            setTimeout(() => {
                setSelectedIndex(next);
            }, 220);
            setTimeout(() => {
                setFade(false);
                setPendingIndex(null);
            }, 520);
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
        transitionTo(next);
    };

    return (
        <>
            <div className="flex flex-col gap-[0.75em] w-full">
                <article
                    className={cn(
                        "surface-panel rounded-[0.15em] border border-cream/10 dark:border-[#9aa0b8]/20 shadow-[0_0.5em_1.5em_-0.5em_rgba(0,0,0,0.45)] dark:shadow-[0_0.25em_1em_rgba(31,35,53,0.08)] p-[1em] sm:p-[1.25em] flex flex-col sm:flex-row gap-[1em] sm:gap-[1.25em] w-full h-auto"
                    )}
                >
                    <button
                        type="button"
                        onClick={() => setIsLightboxOpen(true)}
                        aria-label={t("projects.viewFullscreen")}
                        title={t("projects.viewFullscreen")}
                        className="group relative block w-full sm:w-[20em] shrink-0 aspect-[1.62] sm:self-center overflow-hidden rounded-[0.15em] border border-cream/10 dark:border-[#9aa0b8]/20 bg-charcoal/40"
                    >
                        <img
                            src={imageSrc}
                            alt={t(`projects.items.${activeProject.id}.title`)}
                            className={cn(
                                "w-full h-full object-cover transition-[transform,opacity,filter] duration-500 ease-out group-hover:scale-[1.015]",
                                fade ? "opacity-0 scale-[1.01] blur-[1px]" : "opacity-100 scale-100 blur-0"
                            )}
                        />
                        <span
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none bg-scanlines opacity-60"
                        />
                        <span
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-charcoal/45 via-transparent to-transparent opacity-70"
                        />
                        <span
                            aria-hidden="true"
                            className={cn(
                                "absolute left-0 top-0 h-[2px] bg-red-300/80 dark:bg-[#c04b4b] transition-[width,opacity] duration-300 ease-out",
                                fade ? "w-full opacity-100" : "w-0 opacity-0"
                            )}
                        />
                    </button>

                    <div className="flex flex-col gap-[0.5em] min-w-0 flex-1">
                        <div className="relative flex flex-col gap-[0.6em]">
                            <div className={cn(
                                "flex flex-col gap-[0.6em] transition-[opacity,transform] duration-400 ease-out",
                                fade ? "opacity-0 translate-y-[0.2em]" : "opacity-100 translate-y-0"
                            )}>
                                <h3
                                    className="font_juan_title_projects text-[1.05em] leading-tight truncate pr-[0.25em]"
                                    title={t(`projects.items.${activeProject.id}.title`)}
                                >
                                    {t(`projects.items.${activeProject.id}.title`)}
                                </h3>
                                <div ref={descRef} className="h-[10.5em] sm:h-[9.5em] overflow-y-auto pr-[0.5em]">
                                    <p className="text-red-400/90 dark:text-[#c04b4b] text-[0.82em] leading-[1.75]">
                                        {t(`projects.items.${activeProject.id}.description`)}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-row items-center justify-between gap-[0.75em] mt-auto pt-[0.25em]">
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
                            <div className="flex flex-row gap-[0.5em]">
                                <button
                                    type="button"
                                    onClick={() => setIsLightboxOpen(true)}
                                    aria-label={t("projects.viewFullscreen")}
                                    title={t("projects.viewFullscreen")}
                                    className="flex items-center justify-center w-[1.5em] h-[1.5em] rounded-[0.15em] border border-red-300/40 dark:border-[#c04b4b]/45 text-cream transition-all duration-200 hover:bg-red-300/15 hover:border-red-300/70 dark:hover:bg-[#c04b4b]/10 dark:hover:border-[#c04b4b]/70 hover:text-cream"
                                >
                                    <MdOutlineOpenInFull size="1em" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => goTo(selectedIndex - 1)}
                                    aria-label={t("projects.prev")}
                                    title={t("projects.prev")}
                                    className="flex items-center justify-center w-[1.5em] h-[1.5em] rounded-[0.15em] border border-red-300/40 dark:border-[#c04b4b]/45 text-cream transition-all duration-200 hover:bg-red-300/15 hover:border-red-300/70 dark:hover:bg-[#c04b4b]/10 dark:hover:border-[#c04b4b]/70 hover:text-cream"
                                >
                                    <MdArrowBack size="1em" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => goTo(selectedIndex + 1)}
                                    aria-label={t("projects.next")}
                                    title={t("projects.next")}
                                    className="flex items-center justify-center w-[1.5em] h-[1.5em] rounded-[0.15em] border border-red-300/40 dark:border-[#c04b4b]/45 text-cream transition-all duration-200 hover:bg-red-300/15 hover:border-red-300/70 dark:hover:bg-[#c04b4b]/10 dark:hover:border-[#c04b4b]/70 hover:text-cream"
                                >
                                    <MdArrowForward size="1em" />
                                </button>
                            </div>
                        </div>
                    </div>
                </article>

                {total > 1 && (
                    <div className="flex flex-row flex-wrap justify-center gap-[0.5em]">
                        {Projects.map((project, index) => {
                            const isPending = index === pendingIndex;
                            return (
                                <button
                                    key={project.id}
                                    type="button"
                                    onClick={() => goTo(index)}
                                    aria-current={index === selectedIndex ? "true" : undefined}
                                    className={cn(
                                        "relative overflow-hidden flex items-center gap-[0.6em] px-[0.85em] h-[2.25em] rounded-[0.15em] border font_juan_title_projects leading-none transition-all duration-200",
                                        index === selectedIndex
                                            ? "bg-brick dark:bg-red-300 border-red-300/30 dark:border-[#c04b4b]/30"
                                            : "bg-charcoal dark:bg-brick hover:bg-red-300 dark:hover:bg-red-400 border-red-300/20 dark:border-[#c04b4b]/25"
                                    )}
                                >
                                    <span className="text-[0.65em] tracking-[0.2em] opacity-70">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <span className="text-[0.8em] tracking-[0.02em]">{t(`projects.items.${project.id}.title`)}</span>
                                    {index === selectedIndex && autoPlay && !isLightboxOpen && !isPending && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute left-0 bottom-0 h-[0.125em] bg-cream/80 dark:bg-white/80 animate-project-selector-progress"
                                            style={{ animationDuration: `${AUTO_ADVANCE_MS}ms` }}
                                        />
                                    )}
                                    {isPending && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-x-0 bottom-0 h-[0.125em] bg-red-300/25 dark:bg-[#c04b4b]/25"
                                        >
                                            <span className="block h-full w-1/3 bg-red-300/90 dark:bg-[#c04b4b] animate-project-tab-sweep" />
                                        </span>
                                    )}
                                </button>
                            );
                        })}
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
                        className="fixed top-[1.5em] right-[1.5em] flex items-center justify-center w-[2.5em] h-[2.5em] rounded-[0.15em] bg-charcoal/60 dark:bg-brick/70 backdrop-blur border border-cream/20 text-cream transition-all duration-200 hover:bg-red-300/15 hover:border-cream/40"
                    >
                        <MdClose size="1.25em" />
                    </button>

                    <div
                        className="flex flex-col items-center gap-[1.5em] w-full max-w-[min(90vw,81vh,90em)] my-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-full aspect-[1.62] rounded-[0.15em] overflow-hidden border border-cream/10 dark:border-[#9aa0b8]/20">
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
                            <p className="project-lightbox-desc text-red-400 dark:text-[#c04b4b] text-[1em] max-w-[35em] mx-auto">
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
