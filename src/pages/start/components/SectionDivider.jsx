import { Ascii } from "ascii.rest/react";

// Una sola fila rescatada del catálogo `dividers`: regla fina con adorno
// centrado. Pieza estática (fps: 0), sin costo de animación.
const RULE = "  ────────────────────────── · ° · ──────────────────────────  ";

const sectionRule = {
    meta: {
        name: "section rule",
        category: "ui",
        note: "a thin rule with a centered ornament",
        cols: 63,
        rows: 1,
        fps: 0,
    },
    default: () => () => RULE,
};

export default function SectionDivider() {
    return (
        <div
            className="flex justify-center max-w-[40em] mx-auto px-[3em] my-[4em] md:my-[5em] zoom-scale-root opacity-70 select-none text-cream"
            aria-hidden="true"
        >
            <Ascii piece={sectionRule} className="ascii-art" style={{ fontSize: "0.5em" }} />
        </div>
    );
}
