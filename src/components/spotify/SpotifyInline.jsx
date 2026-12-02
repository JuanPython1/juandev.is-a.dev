import { useEffect, useRef } from "react";
import { useSpotifyPlayer } from "./SpotifyPlayerContext";

/**
 * Hueco vacío donde estaba el embed original, debajo de "En repeat".
 * El player fijo del Layout se dibuja encima siguiéndolo por mutación
 * directa del DOM (sin setState por frame): así no tiembla ni se retrasa
 * al hacer scroll. En el DOM el iframe nunca se mueve: no se recarga.
 */
export default function SpotifyInline() {
    const slotRef = useRef(null);
    const { enterInline, exitInline, layerRef } = useSpotifyPlayer();

    useEffect(() => {
        const measure = () => {
            if (!slotRef.current) return null;
            const r = slotRef.current.getBoundingClientRect();
            return { left: r.left, top: r.top, width: r.width };
        };

        // Posición inicial síncrona: el layer nace ya colocado, sin salto
        enterInline(measure());

        // Seguimiento del scroll: escritura directa al DOM, sin re-renders
        let raf = 0;
        const update = () => {
            const el = layerRef.current;
            const r = slotRef.current?.getBoundingClientRect();
            if (el && r) {
                el.style.left = `${r.left}px`;
                el.style.top = `${r.top}px`;
                el.style.width = `${r.width}px`;
            }
            raf = requestAnimationFrame(update);
        };
        raf = requestAnimationFrame(update);

        return () => {
            cancelAnimationFrame(raf);
            exitInline();
        };
        // Solo al montar/desmontar About
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <div ref={slotRef} data-testid="spotify-slot" className="w-full" style={{ height: 152 }} aria-hidden="true" />;
}
