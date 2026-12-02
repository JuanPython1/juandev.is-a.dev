import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Music, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SPOTIFY_ANCHOR_OK, SPOTIFY_TRACK_SRC, useSpotifyPlayer } from "./SpotifyPlayerContext";

/**
 * ÚNICO iframe de Spotify en toda la app. Vive fijo aquí, en el Layout,
 * y jamás se desmonta ni se mueve en el DOM al cambiar de ruta:
 * en About se dibuja encima del hueco (anclaje nativo CSS o seguimiento
 * directo al DOM, por eso acompaña al scroll sin retraso) y fuera de About
 * vuela al dock abajo-derecha solo con CSS. La canción no se pausa
 * ni se reinicia en segundo plano.
 */
export default function SpotifyDock() {
    const { t } = useTranslation();
    const { active, expanded, inline, primed, session, initialRect, layerRef, minimize, expand, toggle, deactivate, markPlayed } =
        useSpotifyPlayer();
    const iframeRef = useRef(null);
    // El iframe nace en blanco hasta que Spotify pinta: se muestra un
    // skeleton oscuro y el embed entra con fundido al cargar.
    const [loaded, setLoaded] = useState(false);
    // Al cerrar (nueva sesión = iframe nuevo) vuelve el skeleton
    useEffect(() => {
        setLoaded(false);
    }, [session]);

    // El embed no expone su estado: si el usuario lo toca, el iframe toma
    // el foco (blur en la ventana) y lo damos por sonando para mostrar
    // el dock al cambiar de página.
    useEffect(() => {
        const onBlur = () => {
            if (iframeRef.current && document.activeElement === iframeRef.current) {
                markPlayed();
            }
        };
        window.addEventListener("blur", onBlur);
        return () => window.removeEventListener("blur", onBlur);
    }, [markPlayed]);

    // Al volver al dock, limpiar los left/top/width escritos durante inline
    // para que manden las clases de posición del dock.
    useEffect(() => {
        if (!inline && layerRef.current) {
            layerRef.current.style.left = "";
            layerRef.current.style.top = "";
            layerRef.current.style.width = "";
        }
    }, [inline, layerRef]);

    // El layer vive desde la primera visita a About y jamás se desmonta:
    // fuera de About y sin reproducir solo se oculta (el iframe no recarga
    // al volver). Antes de la primera visita no existe (sin coste de red).
    if (!primed) return null;

    const isInline = inline && (SPOTIFY_ANCHOR_OK || initialRect);
    // En modo inline el cuerpo siempre va abierto
    const open = expanded || isInline;
    // Oculto pero montado: ni inline (About) ni dock (sonando)
    const parked = !active && !inline;

    return (
        <div
            ref={layerRef}
            role="region"
            data-testid="spotify-layer"
            aria-label={t("player.title")}
            className={`fixed z-40 overflow-hidden [font-size:var(--zoom-scale)] ${
                parked ? "hidden" : ""
            } ${
                isInline
                    ? `rounded-[0.5em] spotify-inline-enter${SPOTIFY_ANCHOR_OK ? " spotify-layer-anchored" : ""}`
                    : `surface-panel nav-bar rounded-[0.75em] bottom-[4.75rem] left-0 right-0 mx-auto md:left-auto md:right-6 md:bottom-6 md:mx-0 motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out spotify-dock-enter ${
                          open ? "w-[min(22rem,calc(100vw-1.5rem))]" : "w-[5em]"
                      }`
            }`}
            style={
                isInline && !SPOTIFY_ANCHOR_OK && initialRect
                    ? { left: initialRect.left, top: initialRect.top, width: initialRect.width }
                    : undefined
            }
        >
            {/* Cabecera solo en modo dock; en About se ve solo el embed.
                Toda la barra es tocable para expandir/minimizar (en mobile
                es el gesto principal); los botones no propagan el toque.
                Minimizado solo quedan los iconos: píldora compacta. */}
            <div
                onClick={toggle}
                className={`${isInline ? "hidden" : "flex"} items-center gap-[0.5em] px-[0.875em] py-[0.5em] cursor-pointer select-none ${
                    !open ? "justify-center px-[0.5em]" : ""
                }`}
            >
                <Music size="1em" className="shrink-0 text-cream" aria-hidden="true" />
                {open && (
                    <p className="flex-1 truncate text-cream text-[0.75em] font-bold">
                        {t("player.title")}
                    </p>
                )}
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        (expanded ? minimize : expand)();
                    }}
                    aria-label={expanded ? t("player.minimize") : t("player.expand")}
                    title={expanded ? t("player.minimize") : t("player.expand")}
                    className="icon-brick-toggle rounded-[0.375em] p-[0.25em] transition-colors"
                >
                    {expanded ? <ChevronDown size="1.1em" /> : <ChevronUp size="1.1em" />}
                </button>
                {open && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            deactivate();
                        }}
                        aria-label={t("player.close")}
                        title={t("player.close")}
                        className="icon-brick-toggle rounded-[0.375em] p-[0.25em] transition-colors"
                    >
                        <X size="1.1em" />
                    </button>
                )}
            </div>

            {/* El iframe SIEMPRE queda montado: minimizar solo encoge el ancho
                del panel (el contenido va anclado a la derecha y se recorta
                de izq. a der., sin aplastarse en vertical). En About va a
                ancho completo del hueco. */}
            <div
                aria-hidden={!open}
                className={isInline ? "" : `w-full justify-end ${open ? "flex" : "hidden"}`}
            >
                <div className={isInline ? "" : "w-[min(22rem,calc(100vw-1.5rem))] shrink-0 px-[0.625em] pb-[0.625em]"}>
                    <div className="relative w-full" style={{ height: 152 }}>
                        <iframe
                            ref={iframeRef}
                            key={session}
                            title="Spotify"
                            src={SPOTIFY_TRACK_SRC}
                            width="100%"
                            height="152"
                            frameBorder="0"
                            loading="eager"
                            onLoad={() => setLoaded(true)}
                            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                            className="absolute inset-0 h-full w-full motion-safe:transition-opacity motion-safe:duration-300"
                            style={{
                                borderRadius: "0.5em",
                                opacity: loaded ? 1 : 0,
                                backgroundColor: "#171717",
                            }}
                        />
                        {!loaded && (
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 flex items-center justify-center rounded-[0.5em] bg-[#171717]"
                            >
                                <Music size="1.75em" className="animate-pulse text-cream/40" />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
