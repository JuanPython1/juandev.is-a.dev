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
        }, 160);
        setTimeout(() => {
            setFade(false);
            setPendingIndex(null);
        }, 320);
    };

    useEffect(() => {
        if (!autoPlay || isLightboxOpen || total <= 1) return;

        const timer = setTimeout(() => {
            const next = (selectedIndex + 1) % total;
            setFade(true);
            setPendingIndex(next);
            setTimeout(() => {
                setSelectedIndex(next);
            }, 160);
            setTimeout(() => {
                setFade(false);
                setPendingIndex(null);
            }, 320);
        }, AUTO_ADVANCE_MS);

        return () => clearTimeout(timer);
    }, [autoPlay, isLightboxOpen, selectedIndex, total]);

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
                        "surface-panel rounded-[0.25em] border border-cream/10 dark:border-[#9aa0b8]/20 shadow-[0_0.5em_1.5em_-0.5em_rgba(0,0,0,0.45)] dark:shadow-[0_0.25em_1em_rgba(31,35,53,0.08)] overflow-hidden w-full"
                    )}
                >
                    <button
                        type="button"
                        onClick={() => setIsLightboxOpen(true)}
                        aria-label={t("projects.viewFullscreen")}
                        title={t("projects.viewFullscreen")}
                        className="group relative block w-full aspect-[16/9] overflow-hidden bg-charcoal/40"
                    >
                        <img
                            src={imageSrc}
                            alt={t(`projects.items.${activeProject.id}.title`)}
                            loading="eager"
                            decoding="async"
                            className={cn(
                                "w-full h-full object-cover transition-[transform,opacity,filter] duration-700 ease-out group-hover:scale-[1.04]",
                                fade ? "opacity-0 scale-[1.02]" : "opacity-100 scale-100"
                            )}
                        />
                        <span
                            aria-hidden="true"
                            className={cn(
                                "absolute left-0 top-0 h-[2px] w-full bg-cream/80 dark:bg-[#c04b4b] transition-opacity duration-300 ease-out",
                                fade ? "opacity-100" : "opacity-0"
                            )}
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-charcoal/95 via-charcoal/70 to-transparent"
                        />
                        <div
                            className={cn(
                                "absolute inset-x-0 bottom-0 p-[1em] sm:p-[1.25em] flex flex-col gap-[0.5em] transition-[opacity,transform] duration-400 ease-out",
                                fade ? "opacity-0 translate-y-[0.25em]" : "opacity-100 translate-y-0"
                            )}
                        >
                            <h3
                                className="font_juan_title_projects text-[1.1em] leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] !text-white"
                                title={t(`projects.items.${activeProject.id}.title`)}
                            >
                                {t(`projects.items.${activeProject.id}.title`)}
                            </h3>

                            <p className="text-white/85 text-[0.8em] leading-[1.6] line-clamp-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                                {t(`projects.items.${activeProject.id}.description`)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="absolute right-[0.625em] top-[0.625em] flex items-center justify-center w-[1.75em] h-[1.75em] rounded-[0.15em] bg-charcoal/70 backdrop-blur-sm border border-white/15 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        >
                            <MdOutlineOpenInFull size="0.9em" />
                        </span>
                    </button>

                    <div className="flex flex-row items-center justify-between gap-[0.75em] p-[1em] sm:p-[1.25em]">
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
                        {Array.isArray(activeProject.tech) && activeProject.tech.length > 0 && (
                            <div className="flex flex-wrap justify-center gap-[0.375em] flex-1">
                                {activeProject.tech.map((tech) => (
                                    <span
                                        key={tech}
                                        className="px-[0.625em] py-[0.1875em] rounded-[0.15em] border border-red-300/30 dark:border-[#c04b4b]/35 text-cream/85 dark:text-[#c04b4b] text-[0.7em] tracking-[0.05em]"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        )}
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

                {total > 1 && (
                    <div className="flex flex-row flex-wrap justify-center gap-[0.25em] bg-transparent -mt-[0.25em]">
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
                                        "relative flex items-center gap-[0.3em] px-[0.5em] h-[1.5em] text-[0.62em] font_juan_title_projects leading-none transition-all duration-200 border-t border-x border-cream/10 dark:border-[#9aa0b8]/20 rounded-b-[0.15em]",
                                        isActive
                                            ? "surface-panel text-cream -mt-px z-10 border-t-0 shadow-[0_-0.25em_0.5em_-0.25em_rgba(0,0,0,0.35)]"
                                            : "bg-transparent hover:bg-charcoal/30 dark:hover:bg-brick/30 text-cream/70 border-t"
                                    )}
                                >
                                    <span className="text-[0.65em] tracking-[0.2em] opacity-70">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <span className="text-[0.8em] tracking-[0.02em]">{t(`projects.items.${project.id}.title`)}</span>
                                    {index === selectedIndex && autoPlay && !isLightboxOpen && !isPending && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute left-0 bottom-0 h-[0.09375em] bg-cream/80 dark:bg-white/80 animate-project-selector-progress"
                                            style={{ animationDuration: `${AUTO_ADVANCE_MS}ms` }}
                                        />
                                    )}
                                    {isPending && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-x-0 bottom-0 h-[0.09375em] bg-cream/50 dark:bg-white/50 animate-pulse"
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
                            <div className="flex flex-col items-center text-center gap-[1em]">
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
            </div>
        </>
    );
};

export default ContainerProject_Recent;