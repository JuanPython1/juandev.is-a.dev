import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

export const SPOTIFY_TRACK_SRC =
    "https://open.spotify.com/embed/track/5Th66m2GLWVgsVb8pvcR3W?utm_source=generator&theme=0";

// Anclaje nativo por CSS (sin JS): el navegador pega el player al hueco
// al hacer scroll con cero desfase. Fallback: seguimiento por rAF.
export const SPOTIFY_ANCHOR_OK =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("position-anchor: --spotify-slot");

const SpotifyPlayerContext = createContext(null);

// En mobile (menos de 768px) el dock nace minimizado: solo la barra
// de título, para no tapar el contenido. En desktop nace expandido.
const isDesktopDock =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(min-width: 768px)").matches;

export function SpotifyPlayerProvider({ children }) {
    const [active, setActive] = useState(false);
    const [expanded, setExpanded] = useState(isDesktopDock);
    // true mientras el placeholder de About está visible
    const [inline, setInline] = useState(false);
    // true desde la primera visita a About: el layer ya no se desmonta
    // nunca (solo se oculta) para que el iframe no recargue al volver,
    // esté sonando o no.
    const [primed, setPrimed] = useState(false);
    // Clave del iframe: al cerrar se reinicia para detener la música
    // y que la próxima visita cargue un embed fresco.
    const [session, setSession] = useState(0);
    // Posición inicial del hueco: solo se usa en el primer render del layer.
    // El seguimiento del scroll se hace por mutación directa del DOM
    // (sin setState por frame) para que no vaya con retraso.
    const [initialRect, setInitialRect] = useState(null);
    // Ref al div fijo del player: el placeholder escribe left/top/width aquí
    const layerRef = useRef(null);
    // true desde que el usuario toca el player (el iframe toma el foco).
    // Es ref (no estado) para leerlo sin cierres obsoletos al desmontar.
    const playedRef = useRef(false);

    const markPlayed = useCallback(() => {
        playedRef.current = true;
    }, []);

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
        // Cerrar sí detiene la música: reinicia el iframe y oculta el layer
        playedRef.current = false;
        setActive(false);
        setExpanded(false);
        setSession((s) => s + 1);
    }, []);

    const enterInline = useCallback((rect) => {
        setActive(true);
        setPrimed(true);
        setInitialRect(rect);
        setInline(true);
    }, []);

    // Al salir de About el player vuela al dock solo con CSS.
    // El iframe NO se mueve en el DOM: no se pausa ni se reinicia.
    // El dock solo aparece si la canción está sonando; si no, el layer
    // se oculta (el embed de About se recrea al volver, en pausa).
    // El estado expandido/minimizado se persiste: si lo dejaste colapsado,
    // vuelve colapsado. El valor inicial (expandido en desktop, píldora en
    // mobile) solo aplica la primera vez.
    const exitInline = useCallback(() => {
        setInline(false);
        setInitialRect(null);
        if (playedRef.current) {
            setActive(true);
        } else {
            setActive(false);
            setExpanded(false);
        }
    }, []);

    const value = useMemo(
        () => ({
            active,
            expanded,
            inline,
            primed,
            session,
            initialRect,
            layerRef,
            activate,
            expand,
            minimize,
            toggle,
            deactivate,
            markPlayed,
            enterInline,
            exitInline,
        }),
        [active, expanded, inline, primed, session, initialRect, activate, expand, minimize, toggle, deactivate, markPlayed, enterInline, exitInline]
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
