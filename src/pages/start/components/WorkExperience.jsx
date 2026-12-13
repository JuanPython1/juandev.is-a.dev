import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MdWork, MdSchool, MdClose } from "react-icons/md";
import { IoCalendarOutline, IoLocationOutline } from "react-icons/io5";
import experienceData from "@data/WorkExperience.json";

const TYPE_ICON = {
    work: MdWork,
    academic: MdSchool,
};

export default function WorkExperience() {
    const { t } = useTranslation();
    const experiences = experienceData.experiences;
    const dialogRef = useRef(null);
    const [selectedId, setSelectedId] = useState(null);
    const selected = experiences.find((exp) => exp.id === selectedId) ?? null;

    useEffect(() => {
        const dialog = dialogRef.current;
        if (dialog && selected && !dialog.open) dialog.showModal();
    }, [selected]);

    // Fallback de light-dismiss para navegadores sin `closedby` (Safari):
    // cierra solo si la presión y la suelta ocurren fuera del contenido.
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

        let pressedOutside = false;
        const outside = (e) => {
            const rect = dialog.getBoundingClientRect();
            return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
        };
        const onDown = (e) => {
            pressedOutside = outside(e);
        };
        const onUp = (e) => {
            if (pressedOutside && outside(e)) dialog.close();
        };

        dialog.addEventListener("pointerdown", onDown);
        dialog.addEventListener("pointerup", onUp);
        return () => {
            dialog.removeEventListener("pointerdown", onDown);
            dialog.removeEventListener("pointerup", onUp);
        };
    }, []);

    return (
        <>
            <div className="work-exp grid grid-cols-1 md:grid-cols-2 gap-[1.5em] w-full items-stretch">
                {experiences.map((exp) => {
                    const Icon = TYPE_ICON[exp.type] ?? MdWork;

                    return (
                        <article
                            key={exp.id}
                            className="relative flex flex-col surface-panel rounded-[0.15em] border border-cream/10 dark:border-[#9aa0b8]/20 shadow-[0_0.5em_1.5em_-0.5em_rgba(0,0,0,0.45)] dark:shadow-[0_0.25em_1em_rgba(31,35,53,0.08)] p-[1.25em] transition-all duration-300 hover:shadow-[0_1em_2em_-0.5em_rgba(0,0,0,0.55)] dark:hover:shadow-[0_0.5em_1.5em_rgba(31,35,53,0.14)]"
                        >
                            {exp.current && (
                                <span className="absolute -top-[0.75em] right-[1.5em] flex items-center gap-[0.375em] px-[0.75em] py-[0.25em] rounded-[0.15em] surface-panel shadow-[0_0.25em_0.75em_rgba(0,0,0,0.35)] dark:shadow-[0_0.125em_0.5em_rgba(31,35,53,0.1)] text-cream text-[0.7em] uppercase tracking-[0.15em]">
                                    <span className="w-[0.5em] h-[0.5em] rounded-full bg-red-400 animate-pulse" />
                                    {t("experience.current")}
                                </span>
                            )}

                            <div className="flex items-center justify-between gap-[0.75em]">
                                <span className="flex shrink-0 items-center justify-center w-[2em] h-[2em] rounded-[0.15em] border border-cream/10 dark:border-[#9aa0b8]/20 text-cream">
                                    <Icon size="1em" />
                                </span>
                                <p className="text-[0.68em] uppercase tracking-[0.14em] text-cream/60 dark:text-[#565a6e] truncate">
                                    {exp.period}
                                </p>
                            </div>

                            <div className="flex flex-col gap-[0.125em] mt-[0.85em] min-w-0">
                                <h3 className="font_juan_title_projects leading-snug text-balance line-clamp-2">
                                    {t(`experience.items.${exp.id}.role`)}
                                </h3>
                                <p className="text-red-400 dark:text-[#c04b4b] text-[0.875em] font-semibold truncate">
                                    {t(`experience.items.${exp.id}.company`)}
                                </p>
                            </div>

                            <p className="flex items-center gap-[0.5em] mt-[0.5em] text-cream/65 dark:text-[#565a6e] text-[0.8em]">
                                <IoLocationOutline size="1em" className="shrink-0" />
                                <span className="truncate">{t(`experience.items.${exp.id}.location`)}</span>
                            </p>

                            <div className="mt-auto pt-[1.25em]">
                                <button
                                    type="button"
                                    onClick={() => setSelectedId(exp.id)}
                                    aria-haspopup="dialog"
                                    className="flex w-full items-center justify-center gap-[0.375em] rounded-[0.2em] border border-red-300/40 dark:border-[#c04b4b]/45 px-[0.75em] py-[0.5em] text-cream text-[0.72em] uppercase tracking-[0.12em] transition-all duration-200 hover:bg-red-300/15 hover:border-red-300/70 dark:hover:bg-[#c04b4b]/10 dark:hover:border-[#c04b4b]/70 hover:text-cream"
                                >
                                    {t("experience.showMore")}
                                </button>
                            </div>
                        </article>
                    );
                })}
            </div>

            <dialog
                ref={dialogRef}
                closedby="any"
                aria-labelledby="exp-dialog-title"
                className="exp-dialog"
                onClose={() => setSelectedId(null)}
            >
                {selected && (
                    <div className="work-exp surface-panel rounded-[0.15em] border border-cream/10 dark:border-[#9aa0b8]/20 shadow-[0_0.75em_2em_-0.5em_rgba(0,0,0,0.55)] dark:shadow-[0_0.5em_1.5em_rgba(31,35,53,0.12)] p-[1.5em] flex flex-col gap-[1em] w-[min(94vw,46rem)] max-h-[min(96dvh,60rem)] overflow-y-auto">
                        <div className="flex items-start gap-[0.75em]">
                            <span className="flex shrink-0 items-center justify-center w-[2.5em] h-[2.5em] rounded-[0.15em] border border-cream/10 dark:border-[#9aa0b8]/20 text-cream">
                                {(() => {
                                    const SelectedIcon = TYPE_ICON[selected.type] ?? MdWork;
                                    return <SelectedIcon size="1.25em" />;
                                })()}
                            </span>
                            <div className="flex flex-col gap-[0.125em] min-w-0 flex-1">
                                <h2 id="exp-dialog-title" className="font_juan_title_projects leading-snug">
                                    {t(`experience.items.${selected.id}.role`)}
                                </h2>
                                <p className="text-red-400 dark:text-[#c04b4b] text-[0.875em] font-semibold">
                                    {t(`experience.items.${selected.id}.company`)}
                                </p>
                            </div>
                            <form method="dialog">
                                <button
                                    type="submit"
                                    autoFocus
                                    aria-label={t("experience.close")}
                                    title={t("experience.close")}
                                    className="flex items-center justify-center w-[2em] h-[2em] rounded-[0.15em] border border-cream/20 dark:border-[#c04b4b]/35 text-cream transition-all duration-200 hover:bg-red-300/15 hover:border-cream/40 dark:hover:bg-[#c04b4b]/10 dark:hover:border-[#c04b4b]/70 hover:text-cream"
                                >
                                    <MdClose size="1em" aria-hidden="true" />
                                </button>
                            </form>
                        </div>

                        <div className="flex flex-col gap-[0.25em] text-cream/65 dark:text-[#565a6e] text-[0.8em]">
                            <p className="flex items-center gap-[0.5em]">
                                <IoCalendarOutline size="1em" className="shrink-0" />
                                {selected.period}
                            </p>
                            <p className="flex items-center gap-[0.5em]">
                                <IoLocationOutline size="1em" className="shrink-0" />
                                {t(`experience.items.${selected.id}.location`)}
                            </p>
                        </div>

                        <ul className="flex flex-col gap-[0.5em] text-cream/85 dark:text-[#343b58] text-[0.875em] leading-relaxed text-left">
                            {t(`experience.items.${selected.id}.bullets`, { returnObjects: true }).map((bullet, index) => (
                                <li key={index} className="flex gap-[0.5em]">
                                    <span aria-hidden="true" className="mt-[0.65em] h-px w-[0.75em] shrink-0 bg-red-300/70 dark:bg-[#c04b4b]/70" />
                                    <span>{bullet}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="flex flex-wrap gap-[0.375em]">
                            {selected.tech.map((tech) => (
                                <span
                                    key={tech}
                                    className="px-[0.625em] py-[0.1875em] rounded-[0.15em] border border-red-300/40 dark:border-[#c04b4b]/45 text-cream/85 dark:text-[#c04b4b] text-[0.75em]"
                                >
                                    {tech}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </dialog>
        </>
    );
}
