import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

export const SPOTIFY_TRACK_SRC =
    "https://open.spotify.com/embed/track/5Th66m2GLWVgsVb8pvcR3W?utm_source=generator&theme=0";

const SpotifyPlayerContext = createContext(null);

export function SpotifyPlayerProvider({ children }) {
    const [active, setActive] = useState(false);
    const [expanded, setExpanded] = useState(true);
    // true mientras el placeholder de About está visible
    const [inline, setInline] = useState(false);
    // Posición inicial del hueco: solo se usa en el primer render del layer.
    // El seguimiento del scroll se hace por mutación directa del DOM
    // (sin setState por frame) para que no vaya con retraso.
    const [initialRect, setInitialRect] = useState(null);
    // Ref al div fijo del player: el placeholder escribe left/top/width aquí
    const layerRef = useRef(null);

    const activate = useCallback(() => {
        setActive(true);
        setExpanded(true);
    }, []);

    const expand = useCallback(() => setExpanded(true), []);
    const minimize = useCallback(() => setExpanded(false), []);
    const toggle = useCallback(() => {
        setActive(true);
        setExpanded((v) => !v);
    }, []);
    const deactivate = useCallback(() => {
        // Cerrar sí detiene la música: desmonta el iframe
        setActive(false);
        setExpanded(false);
    }, []);

    const enterInline = useCallback((rect) => {
        setActive(true);
        setInitialRect(rect);
        setInline(true);
    }, []);

    // Al salir de About el player vuela al dock solo con CSS.
    // El iframe NO se mueve en el DOM: no se pausa ni se reinicia.
    const exitInline = useCallback(() => {
        setInline(false);
        setInitialRect(null);
        setActive(true);
        setExpanded(true);
    }, []);

    const value = useMemo(
        () => ({
            active,
            expanded,
            inline,
            initialRect,
            layerRef,
            activate,
            expand,
            minimize,
            toggle,
            deactivate,
            enterInline,
            exitInline,
        }),
        [active, expanded, inline, initialRect, activate, expand, minimize, toggle, deactivate, enterInline, exitInline]
    );

    return (
        <SpotifyPlayerContext.Provider value={value}>
            {children}
        </SpotifyPlayerContext.Provider>
    );
}

export function useSpotifyPlayer() {
    const ctx = useContext(SpotifyPlayerContext);
    if (!ctx) throw new Error("useSpotifyPlayer must be used inside SpotifyPlayerProvider");
    return ctx;
}
