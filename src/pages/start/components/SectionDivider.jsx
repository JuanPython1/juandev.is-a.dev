import { Ascii } from "ascii.rest/react";
import { spinners } from "ascii.rest/pieces";

// Separadores entre secciones con aire de índice de revista: líneas
// finas en degradado + número + spinner ASCII (uno distinto por sección).
const SPINNERS_BY_SECTION = ["dots", "wave", "loop", "arc"];

export default function SectionDivider({ index = 0 }) {
    const num = String(index + 1).padStart(2, "0");
    const spinner = SPINNERS_BY_SECTION[index % SPINNERS_BY_SECTION.length];

    return (
        <div
            className="flex items-center gap-[1em] max-w-[40em] mx-auto px-[3em] my-[2em] md:my-[2.5em] zoom-scale-root select-none"
            aria-hidden="true"
        >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-red-300/80 dark:to-[#9aa0b8]" />
            <span className="flex items-center gap-[0.6em] text-red-300 dark:text-[#565a6e] leading-none">
                <span className="text-[0.7em] tracking-[0.3em]">{num}</span>
                <Ascii
                    piece={spinners}
                    options={{ names: [spinner], labels: false, speed: 0.5 }}
                    style={{ fontSize: "0.55em" }}
                />
            </span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-red-300/80 dark:to-[#9aa0b8]" />
        </div>
    );
}
