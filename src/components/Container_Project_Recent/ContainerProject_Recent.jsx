import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { IoGitBranchOutline } from "react-icons/io5";
import { MdOutlineArrowOutward, MdOutlineOpenInFull, MdClose, MdArrowBack, MdArrowForward } from "react-icons/md";
import { cn } from "@/lib/utils";
import ButtonProject from "@components/buttonProject/ButtonProject";

const AUTO_ADVANCE_MS = 8000;
// Duración del fundido imagen/texto: el cambio de imagen ocurre justo
// al terminar de desvanecerse (antes duraba 700ms y el cambio a los
// 160ms se veía como un destello).
const FADE_MS = 300;

const ContainerProject_Recent = ({ Projects }) => {
    const { t, i18n } = useTranslation();
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [theme, setTheme] = useState(() => {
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
            }, FADE_MS);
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
        }, FADE_MS);
        setTimeout(() => {
            setFade(false);
            setPendingIndex(null);
        }, FADE_MS + 30);
    };

    useEffect(() => {
        if (!autoPlay || isLightboxOpen || total <= 1) return;

        const timer = setTimeout(() => {
            transitionTo((selectedIndex + 1) % total);
        }, AUTO_ADVANCE_MS);

        return () => clearTimeout(timer);
        // transitionTo se recrea en cada render; basta selectedIndex
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [autoPlay, isLightboxOpen, selectedIndex, total]);

    // Precarga de las demás capturas (ambos temas) para que el cambio
    // no se vea a medio cargar.
    useEffect(() => {
        Projects.forEach((project) => {
            const img = new Image();
            img.src = project.img;
            const imgLight = new Image();
            imgLight.src = project.imgLight;
        });
    }, [Projects]);

    // La descripción tiene alto fijo con scroll interno: al cambiar de
    // proyecto se reinicia para leerla desde arriba.
    useEffect(() => {
        if (descRef.current) descRef.current.scrollTop = 0;
    }, [selectedIndex]);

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
            <div className="flex flex-col gap-0 w-full">
                <article
                    className={cn(
                        "surface-panel rounded-[0.25em] border border-cream/10 dark:border-[#9aa0b8]/20 shadow-[0_0.5em_1.5em_-0.5em_rgba(0,0,0,0.45)] dark:shadow-[0_0.25em_1em_rgba(31,35,53,0.08)] overflow-hidden w-full flex flex-col md:flex-row"
                    )}
                >
                  <div className="flex flex-1 min-w-0 flex-col">
                    <button
                        type="button"
                        onClick={() => setIsLightboxOpen(true)}
                        aria-label={t("projects.viewFullscreen")}
                        title={t("projects.viewFullscreen")}
                        className="media-wipe group relative block w-full aspect-[16/9] overflow-hidden bg-charcoal/40"
                    >
                        <img
                            src={imageSrc}
                            alt={t(`projects.items.${activeProject.id}.title`)}
                            loading="eager"
                            decoding="async"
                            className={cn(
                                "w-full h-full object-contain bg-charcoal/40 dark:bg-brick/20 transition-opacity duration-300 ease-out",
                                fade ? "opacity-0" : "opacity-100"
                            )}
                        />
                        <span
                            aria-hidden="true"
                            className="absolute right-[0.625em] top-[0.625em] flex items-center justify-center w-[1.75em] h-[1.75em] rounded-[0.15em] bg-charcoal/70 backdrop-blur-sm border border-white/15 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        >
                            <MdOutlineOpenInFull size="0.9em" />
                        </span>
                    </button>

                    <div className="flex flex-col gap-[1.25em] p-[1.25em] sm:p-[1.5em]">
                        <div
                            className={cn(
                                "flex flex-col gap-[0.5em] transition-[opacity,transform] duration-300 ease-out",
                                fade ? "opacity-0 translate-y-[0.25em]" : "opacity-100 translate-y-0"
                            )}
                        >
                            <h3
                                className="font_juan_title_projects text-[1.25em] leading-snug"
                                title={t(`projects.items.${activeProject.id}.title`)}
                            >
                                {t(`projects.items.${activeProject.id}.title`)}
                            </h3>

                            <p
                                ref={descRef}
                                tabIndex={0}
                                className="text-red-100 text-[0.9em] leading-[1.7] h-[8.5em] overflow-y-auto pr-[0.5em]"
                            >
                                {t(`projects.items.${activeProject.id}.description`)}
                            </p>
                        </div>

                        {Array.isArray(activeProject.tech) && activeProject.tech.length > 0 && (
                            <div className="overflow-hidden motion-reduce:overflow-x-auto [-webkit-mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
                                <div className="flex w-max animate-[tags-marquee_20s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
                                    <div className="flex">
                                        {activeProject.tech.map((tech) => (
                                            <span
                                                key={tech}
                                                className="shrink-0 mr-[0.5em] px-[0.7em] py-[0.25em] rounded-[0.15em] border border-red-300/30 dark:border-[#c04b4b]/35 text-cream/85 dark:text-[#c04b4b] text-[0.75em] tracking-[0.05em]"
                                            >
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                    <div className="flex motion-reduce:hidden" aria-hidden="true">
                                        {activeProject.tech.map((tech) => (
                                            <span
                                                key={tech}
                                                className="shrink-0 mr-[0.5em] px-[0.7em] py-[0.25em] rounded-[0.15em] border border-red-300/30 dark:border-[#c04b4b]/35 text-cream/85 dark:text-[#c04b4b] text-[0.75em] tracking-[0.05em]"
                                            >
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-row items-center justify-between gap-[0.75em] border-t border-cream/10 dark:border-[#9aa0b8]/20 pt-[1.25em]">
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

                {total > 1 && (
                    <div className="flex items-center gap-[0.4em] px-[1em] -mt-[0.25em] md:hidden">
                        <div className="min-w-0 flex-1 overflow-x-auto py-[0.25em]">
                            <div className="flex w-max min-w-full items-stretch gap-[0.4em] px-[0.25em]">
                            {Projects.map((project, index) => {
                                const isPending = index === pendingIndex;
                                const isActive = index === selectedIndex;
                                return (
                                    <button
                                        key={project.id}
                                        type="button"
                                        onClick={() => goTo(index)}
                                        aria-label={t(`projects.items.${project.id}.title`)}
                                        aria-current={isActive ? "true" : undefined}
                                        className={cn(
                                            "relative flex flex-1 min-w-[5.5em] aspect-square overflow-hidden flex-col items-center justify-center gap-[0.25em] px-[0.4em] py-[0.4em] rounded-[0.15em] border leading-tight text-center transition-all duration-200",
                                            isActive
                                                ? "border-red-300/60 dark:border-[#c04b4b]/60 bg-red-300/10 dark:bg-[#c04b4b]/10 text-cream"
                                                : "border-cream/15 dark:border-[#9aa0b8]/25 text-cream/60 hover:text-cream"
                                        )}
                                    >
                                        <span className="text-[0.65em] tracking-[0.2em] opacity-60">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                        <span className="text-[0.8em] leading-[1.15] line-clamp-2">
                                            {t(`projects.items.${project.id}.title`)}
                                        </span>
                                        {index === selectedIndex && autoPlay && !isLightboxOpen && !isPending && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute left-[0.3em] right-[0.3em] bottom-[0.2em] h-[0.125em] rounded-full bg-cream/80 dark:bg-white/80 animate-project-selector-progress"
                                                style={{ animationDuration: `${AUTO_ADVANCE_MS}ms` }}
                                            />
                                        )}
                                        {isPending && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute left-[0.3em] right-[0.3em] bottom-[0.2em] h-[0.125em] rounded-full bg-cream/50 dark:bg-white/50 animate-pulse"
                                            />
                                        )}
                                    </button>
                                );
                            })}
                            </div>
                        </div>
                    </div>
                )}
                  </div>

                {total > 1 && (
                    <div className="hidden md:flex flex-col w-[11em] shrink-0 border-l border-cream/10 dark:border-[#9aa0b8]/20">
                        {Projects.map((project, index) => {
                            const isPending = index === pendingIndex;
                            const isActive = index === selectedIndex;
                            return (
                                <button
                                    key={project.id}
                                    type="button"
                                    onClick={() => goTo(index)}
                                    aria-current={isActive ? "true" : undefined}
                                    className={cn(
                                        "relative flex flex-1 flex-col overflow-hidden items-center justify-center gap-[0.35em] px-[0.75em] py-[0.75em] text-[0.8em] font_juan_title_projects leading-tight text-center transition-all duration-200 border-b border-cream/10 dark:border-[#9aa0b8]/20 last:border-b-0",
                                        isActive
                                            ? "bg-red-300/10 dark:bg-[#c04b4b]/10 text-cream"
                                            : "text-cream/60 hover:text-cream hover:bg-red-300/5 dark:hover:bg-[#c04b4b]/5"
                                    )}
                                >
                                    {isActive && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-y-0 left-0 w-[0.2em] bg-red-300 dark:bg-[#c04b4b]"
                                        />
                                    )}
                                    <span className="text-[0.75em] tracking-[0.2em] opacity-60">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <span>{t(`projects.items.${project.id}.title`)}</span>
                                    {index === selectedIndex && autoPlay && !isLightboxOpen && !isPending && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute left-[0.75em] right-[0.75em] bottom-[0.3em] h-[0.125em] rounded-full bg-cream/80 dark:bg-white/80 animate-project-selector-progress"
                                            style={{ animationDuration: `${AUTO_ADVANCE_MS}ms` }}
                                        />
                                    )}
                                    {isPending && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute left-[0.75em] right-[0.75em] bottom-[0.3em] h-[0.125em] rounded-full bg-cream/50 dark:bg-white/50 animate-pulse"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}

                </article>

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
                            <div className="w-full aspect-[16/9] rounded-[0.25em] overflow-hidden border border-cream/10 dark:border-[#9aa0b8]/20">
                                <img
                                    src={imageSrc}
                                    alt={t(`projects.items.${activeProject.id}.title`)}
                                    className="w-full h-full object-contain bg-charcoal/40 dark:bg-brick/20"
                                />
                            </div>
                            <div className="flex flex-col items-center text-center gap-[1.25em]">
                                <h2 className="project-lightbox-title font_juan_title_projects text-[1.25em]">
                                    {t(`projects.items.${activeProject.id}.title`)}
                                </h2>
                                {Array.isArray(activeProject.tech) && activeProject.tech.length > 0 && (
                                    <div className="flex flex-wrap justify-center gap-[0.375em]">
                                        {activeProject.tech.map((tech) => (
                                            <span
                                                key={tech}
                                                className="px-[0.625em] py-[0.1875em] rounded-[0.15em] border border-red-300/40 dark:border-[#c04b4b]/45 text-cream/85 dark:text-[#c04b4b] text-[0.75em]"
                                            >
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                )}
                                <p className="project-lightbox-desc text-red-400 dark:text-[#c04b4b] text-[1em] leading-[1.7] max-w-[35em] mx-auto">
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
            </div>
        </>
    );
};

export default ContainerProject_Recent;