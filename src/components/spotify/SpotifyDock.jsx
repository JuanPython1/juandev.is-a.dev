import { useEffect } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SPOTIFY_ANCHOR_OK, SPOTIFY_TRACK_SRC, useSpotifyPlayer } from "./SpotifyPlayerContext";

/**
 * ÚNICO iframe de Spotify en toda la app. Vive fijo aquí, en el Layout,
 * y jamás se desmonta ni se mueve en el DOM al cambiar de ruta:
 * en About se dibuja encima del hueco (posición escrita directo al DOM
 * en cada frame, por eso acompaña al scroll sin retraso) y fuera de About
 * vuela al dock abajo-derecha solo con CSS. La canción no se pausa
 * ni se reinicia en segundo plano.
 */
export default function SpotifyDock() {
    const { t } = useTranslation();
    const { active, expanded, inline, initialRect, layerRef, minimize, expand, deactivate } =
        useSpotifyPlayer();

    // Al volver al dock, limpiar los left/top/width escritos durante inline
    // para que manden las clases de posición del dock.
    useEffect(() => {
        if (!inline && layerRef.current) {
            layerRef.current.style.left = "";
            layerRef.current.style.top = "";
            layerRef.current.style.width = "";
        }
    }, [inline, layerRef]);

    if (!active) return null;

    const isInline = inline && (SPOTIFY_ANCHOR_OK || initialRect);
    // En modo inline el cuerpo siempre va abierto
    const open = expanded || isInline;

    return (
        <div
            ref={layerRef}
            role="region"
            data-testid="spotify-layer"
            aria-label={t("player.title")}
            className={`fixed z-40 overflow-hidden [font-size:var(--zoom-scale)] ${
                isInline
                    ? `rounded-[0.5em] transition-none${SPOTIFY_ANCHOR_OK ? " spotify-layer-anchored" : ""}`
                    : "surface-panel nav-bar rounded-[0.75em] w-[min(22rem,calc(100vw-1.5rem))] bottom-[4.75rem] right-3 md:bottom-6 md:right-6 transition-all duration-300"
            }`}
            style={
                isInline && !SPOTIFY_ANCHOR_OK && initialRect
                    ? { left: initialRect.left, top: initialRect.top, width: initialRect.width }
                    : undefined
            }
        >
            {/* Cabecera solo en modo dock; en About se ve solo el embed */}
            <div className={`${isInline ? "hidden" : "flex"} items-center gap-[0.5em] px-[0.875em] py-[0.5em]`}>
                <span className="relative flex h-[0.6em] w-[0.6em]" aria-hidden="true">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60" />
                    <span className="relative inline-flex rounded-full h-[0.6em] w-[0.6em] bg-green-400" />
                </span>
                <p className="flex-1 truncate text-cream text-[0.75em] font-bold">
                    {t("player.title")}
                </p>
                <button
                    type="button"
                    onClick={expanded ? minimize : expand}
                    aria-label={expanded ? t("player.minimize") : t("player.expand")}
                    title={expanded ? t("player.minimize") : t("player.expand")}
                    className="icon-brick-toggle rounded-[0.375em] p-[0.25em] transition-colors"
                >
                    {expanded ? <ChevronDown size="1.1em" /> : <ChevronUp size="1.1em" />}
                </button>
                <button
                    type="button"
                    onClick={deactivate}
                    aria-label={t("player.close")}
                    title={t("player.close")}
                    className="icon-brick-toggle rounded-[0.375em] p-[0.25em] transition-colors"
                >
                    <X size="1.1em" />
                </button>
            </div>

            {/* El iframe SIEMPRE queda montado: minimizar solo colapsa con CSS */}
            <div
                aria-hidden={!open}
                className={`transition-all duration-300 ease-out overflow-hidden ${
                    open ? "max-h-[12rem] opacity-100" : "max-h-0 opacity-0"
                }`}
            >
                <div className={isInline ? "" : "px-[0.625em] pb-[0.625em]"}>
                    <iframe
                        title="Spotify"
                        src={SPOTIFY_TRACK_SRC}
                        width="100%"
                        height="152"
                        frameBorder="0"
                        loading="lazy"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        style={{ borderRadius: "0.5em", display: "block" }}
                    />
                </div>
            </div>
        </div>
    );
}
