import { useTranslation } from "react-i18next";
import { IoLockClosed } from "react-icons/io5";

const ButtonProject = ({ children, url }) => {
    const { t } = useTranslation();
    const isPrivate = url === "private";

    if (isPrivate) {
        return (
            <div className="relative group">
                <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    aria-label={t("projects.private")}
                    className="flex justify-center items-center w-[1.5em] h-[1.5em] rounded-[0.15em] border border-red-300/25 dark:border-[#c04b4b]/35 text-cream opacity-40 cursor-not-allowed"
                >
                    {children}
                </button>
                <span className="pointer-events-none absolute -top-[0.25em] -right-[0.25em] flex items-center justify-center w-[0.875em] h-[0.875em] rounded-full bg-red-500 dark:bg-red-400 text-white">
                    <IoLockClosed size="0.5em" />
                </span>
                <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-[0.375em] whitespace-nowrap rounded-[0.2em] bg-charcoal dark:bg-brick px-[0.5em] py-[0.25em] text-[0.75em] text-cream shadow-[0_0.25em_0.75em_rgba(0,0,0,0.35)] opacity-0 scale-95 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100">
                    {t("projects.private")}
                </span>
            </div>
        );
    }

    return (
        <a href={url} target="_blank"
        rel="noopener noreferrer"  className="flex justify-center items-center w-[1.5em] h-[1.5em] rounded-[0.15em] border border-red-300/40 dark:border-[#c04b4b]/45 text-cream transition-all duration-200 hover:bg-red-300/15 hover:border-red-300/70 dark:hover:bg-[#c04b4b]/10 dark:hover:border-[#c04b4b]/70 hover:text-cream" >
            {children}
        </a>
    )
}

export default ButtonProject
