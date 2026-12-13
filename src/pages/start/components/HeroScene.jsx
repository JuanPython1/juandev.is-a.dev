import { useEffect, useState } from "react";
import { Ascii } from "ascii.rest/react";
import { mistyForest } from "ascii.rest/pieces";

// Paleta exacta de misty-forest (32 colores) para que el entorno
// comparte el mismo medio que la escena central.
const PALETTE = [
    "#fffbea", "#fff0c8", "#fbe2a6", "#f2c97e", "#e0a95e", "#b9834a",
    "#e4ebe6", "#cbe0dc", "#a8d2d0", "#86c0c2", "#68a7ac", "#4f8c93", "#3b7078",
    "#557570", "#456761", "#365952", "#2a4a44", "#1f3c37", "#172f2b", "#11231f",
    "#a4a35a", "#8a8f4c", "#6d7440", "#4d5530", "#7a5a3a", "#5b4532",
    "#a9c3cc", "#8eadb8", "#6f93a2", "#53798a", "#3d6172", "#2b4a5a",
];
const PINE = [0.12, 0.24, 0.22];
const PINELIGHT = [0.33, 0.49, 0.46];
const FOG = [0.8, 0.88, 0.86];
const BARK = [0.48, 0.35, 0.23];
const MOSS = [0.64, 0.64, 0.35];
const SUN = [0.95, 0.79, 0.49];
const DOTS = " ·•●";
const COVER = [0, 0.3, 0.6, 1];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a, b, k) => a + (b - a) * k;
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
const PRGB = PALETTE.map(hex);
const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const nearest = (r, g, b) => {
    let best = 0, bd = 1e9;
    for (let i = 0; i < PRGB.length; i++) {
        const dr = PRGB[i][0] - r, dg = PRGB[i][1] - g, db = PRGB[i][2] - b;
        const d = 0.3 * dr * dr + 0.5 * dg * dg + 0.2 * db * db;
        if (d < bd) (bd = d), (best = i);
    }
    return best;
};

// Halftone como misty-forest: nivel de brillo + dither Bayer -> punto,
// color -> entrada de paleta más cercana escalada para cubrir el punto.
function halftoneFrame(cols, rows, shade, lift, unscaled = false) {
    return (t, { color } = {}) => {
        const out = new Array(cols * rows);
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const k = y * cols + x;
                const [cr, cg, cb] = shade(x, y, t);
                const peak = Math.max(cr, cg, cb, 1e-4);
                const level = clamp(lift + (1 - lift) * Math.pow(peak, 0.9) * 0.95);
                const step = Math.max(0, Math.min(3, Math.round(level * 3 + BAYER[(y & 3) * 4 + (x & 3)])));
                out[k] = DOTS[step];
                if (color) {
                    if (unscaled) {
                        // Madera/pared oscura: el punto conserva su color
                        // real (oscuro), sin amplificar como en la niebla.
                        color[k] = nearest(cr, cg, cb);
                    } else {
                        const want = step ? Math.min(1, (level + 0.06) / COVER[step]) : 0;
                        const sc = (0.3 + 0.7 * want) / peak;
                        color[k] = nearest(clamp(cr * sc), clamp(cg * sc), clamp(cb * sc));
                    }
                }
            }
        }
        const lines = [];
        for (let y = 0; y < rows; y++) lines.push(out.slice(y * cols, (y + 1) * cols).join(""));
        return lines.join("\n");
    };
}

// Paredes en ASCII con el mismo estilo de madera de los postes:
// tablones verticales vetados oscuros. El sol apunta hacia la izquierda:
// su amarillo va en una banda a media pared, cargado a la izquierda y
// apenas un poco a la derecha (sunStrength), y no llega a los bordes
// porque la pared frontal tapa esa luz junto a ella.
// backAtRight orienta la banda según el lado de la pared.
const makeShojiWall = (backAtRight, sunStrength) => ({
    meta: {
        name: "ascii wood wall", category: "scenes",
        note: "dark wood board wall shaded in the misty forest palette",
        cols: 40, rows: 80, cell: 1, fps: 12, ground: "#090f0e", palette: PALETTE,
    },
    default: () => halftoneFrame(40, 80, (x, y, t) => {
        const v = y / 79;
        const board = Math.floor(x / 10);
        let b = 0.08 + (hash2(board, 7) - 0.5) * 0.07 + (hash2(x, 3) - 0.5) * 0.05;
        const u = backAtRight ? x / 39 : 1 - x / 39;
        // Banda del sol a media pared (u≈0.62), lejos de ambos bordes;
        // la fuerza la pone sunStrength: izquierda plena, derecha apenas.
        const sunBand = Math.exp(-(((u - 0.62) / 0.25) ** 2)) * sunStrength;
        // Una sola fuente de luz (la abertura): resplandor en la banda
        // y una banda de niebla que deriva lento, como en la pieza.
        const mist = Math.exp(-(((v - (0.52 + 0.08 * Math.sin(t * 0.45))) / 0.1) ** 2));
        b += sunBand * 0.3 + mist * 0.22 + Math.sin(x * 0.35 + y * 0.18 - t * 1.2) * 0.045;
        if (x % 10 === 0) b *= 0.3;
        let c = PINE.map((p, i) => mix(p, PINELIGHT[i], clamp(b * 2.0)));
        // El sol y el warmth se apagan hacia el piso: si el tinte dorado
        // llegara claro hasta abajo, el punto quedaría chico y disperso
        // (motas claras sobre el fondo), no madera sólida como el frente.
        const lowFade = 1 - clamp((v - 0.7) / 0.3) * 0.85;
        c = c.map((v2, i) => mix(v2, SUN[i], sunBand * 0.45 * lowFade));
        if (v > 0.78) c = c.map((v2) => v2 * 0.75);
        // Respiro cálido: el tinte oscila lento como luz entre niebla,
        // solo dentro de la banda del sol (nada de amarillo en los bordes).
        const warmth = 0.5 + 0.5 * Math.sin(t * 0.5 + v * 2);
        c = c.map((v2, i) => mix(v2, [0.62, 0.55, 0.38][i], warmth * 0.18 * lowFade * sunBand));
        return c;
    }, 0.25, true),
});
const shojiWallLeft = makeShojiWall(false, 1);
const shojiWallRight = makeShojiWall(true, 0.3);

// Piso en ASCII: tablones front-to-back con veta y un claro de sol cálido.
const floorBoards = {
    meta: {
        name: "ascii floor boards", category: "scenes",
        note: "floor boards shaded in the misty forest palette",
        // 58 filas: el canvas debe superar los 7em de profundidad del
        // piso tambien en pantallas angostas; las filas visibles no
        // cambian (la veta usa coordenadas absolutas).
        cols: 128, rows: 58, cell: 1, fps: 12, ground: "#090f0e", palette: PALETTE,
    },
    default: () => halftoneFrame(128, 58, (x, y, t) => {
        // tablones como los de la pared frontal: tono por pieza, veta a
        // lo largo, juntas de testero y luz derramada desde el fondo,
        // con el claro de sol alineado bajo el sol de la escena (73%)
        const board = Math.floor(x / 26);
        let b = 0.09 + Math.exp(-y / 14) * 0.08 + (hash2(board, 7) - 0.5) * 0.06 + (hash2(x, 3) - 0.5) * 0.05;
        if (x % 26 === 0) b *= 0.3;
        if ((y + board * 6) % 15 === 14) b *= 0.5;
        let c = PINE.map((p, i) => mix(p, MOSS[i], clamp(b * 1.7)));
        const glow = Math.exp(-Math.hypot(x - (93 + 6 * Math.sin(t * 0.3)), (y - 32) * 2.2) / 36) * 0.62 * (0.8 + 0.35 * Math.sin(t * 0.7));
        c = c.map((v, i) => mix(v, SUN[i], glow));
        return c;
    }, 0.25, true),
};

// Madera en ASCII para postes, viga y alféizar: veta a lo largo de la
// pieza, luz en un canto pulido y sombra en el opuesto.
const woodPiece = (cols, rows, vertical, name, litEnd = false) => ({
    meta: {
        name, category: "scenes",
        note: "ascii wood grain shaded in the misty forest palette",
        cols, rows, cell: 1, fps: 12, ground: "#090f0e", palette: PALETTE,
    },
    default: () => halftoneFrame(cols, rows, (x, y, t) => {
        const along = vertical ? x : y;
        const last = vertical ? cols - 1 : rows - 1;
        const litEdge = litEnd ? last : 0;
        const darkEdge = litEnd ? 0 : last;
        let b = 0.1 + (hash2(along, vertical ? 3 : 9) - 0.5) * 0.12 + (hash2(x, y) - 0.5) * 0.03;
        if (along === litEdge) b += 0.3 + Math.sin(t * 0.7 + along * 0.2) * 0.08;
        if (along === darkEdge) b *= 0.35;
        let c = PINE.map((p, i) => mix(p, BARK[i], clamp(b * 2.2)));
        if (along === litEdge) {
            const warm = 0.35 * (0.5 + 0.5 * Math.sin(t * 0.7 + along * 0.2));
            c = c.map((v2, i) => mix(v2, SUN[i], warm));
        }
        return c;
    }, 0.05, true),
});
// 150 filas: el canvas del poste de borde (0.9em) mide 13.5em y cubre
// el alto de la habitacion (13em); con menos dejaba la franja de abajo
// sin pixeles de madera.
const woodPostLeft = woodPiece(10, 150, true, "ascii wood post", true);
const woodPostRight = woodPiece(10, 150, true, "ascii wood post", false);
const woodBeam = woodPiece(160, 6, false, "ascii wood beam");
// 72 filas: el canvas debe cubrir los 7em de profundidad del techo aun
// en el frente mas angosto; con 20 se quedaba corto y se veia el fondo.
const woodCeiling = woodPiece(160, 72, false, "ascii wood ceiling");

export default function HeroScene() {
    // La escena central se monta al instante; el resto de la madera se
    // difiere a tiempo idle. Cada canvas dibuja su primer fotograma
    // completo de forma sincrona (~57k celdas entre los 10): si montan
    // todos en el mismo flush, el primer pintado espera a todos y el
    // ASCII "tarda en cargar" (se ven solo los fondos planos). Sin
    // cargando: los paneles ya llevan su fondo oscuro.
    const [warm, setWarm] = useState(false);
    useEffect(() => {
        if (window.requestIdleCallback) {
            const id = window.requestIdleCallback(() => setWarm(true), { timeout: 250 });
            return () => window.cancelIdleCallback(id);
        }
        const id = setTimeout(() => setWarm(true), 60);
        return () => clearTimeout(id);
    }, []);

    return (
        <div className="hero-scene w-full">
            {/* Habitación japonesa en 3D (CSS preserve-3d): paredes shoji a los
                lados, piso de madera y la escena ASCII como vista exterior
                al fondo, sin marco de cuadro. La habitación va centrada en
                su contenedor con aire arriba y abajo: el borde que viene
                hacia el espectador se proyecta mas alla del plano frontal,
                y ese margen evita que roce el titulo o el intro. */}
            <div className="relative h-[17em] [perspective:1200px]">
                <div className="hero-tilt relative mx-auto mt-[2em] h-[13em] w-[84%] [transform-style:preserve-3d]">
                    <div aria-hidden="true" className="absolute inset-y-0 -inset-x-[1%] bg-[linear-gradient(#3a2a1c,#241a10)]" />

                    <div className="absolute inset-y-0 -inset-x-[1%] overflow-hidden">
                        <Ascii piece={mistyForest} style={{ width: "100%", display: "block" }} />
                    </div>

                    <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[0.9em] overflow-hidden bg-[#090f0e] shadow-[0.2em_0_0.4em_rgba(0,0,0,0.35)]">
                        {warm && <Ascii piece={woodPostLeft} label="" style={{ width: "100%", display: "block" }} />}
                    </div>
                    <div aria-hidden="true" className="absolute inset-y-0 right-0 w-[0.9em] overflow-hidden bg-[#090f0e] shadow-[-0.2em_0_0.4em_rgba(0,0,0,0.35)]">
                        {warm && <Ascii piece={woodPostRight} label="" style={{ width: "100%", display: "block" }} />}
                    </div>

                    <div aria-hidden="true" className="absolute inset-y-0 left-[15%] w-[1.4em] overflow-hidden bg-[#090f0e] shadow-[0.2em_0_0.4em_rgba(0,0,0,0.35)]">
                        {warm && <Ascii piece={woodPostLeft} label="" style={{ width: "100%", display: "block" }} />}
                    </div>
                    <div aria-hidden="true" className="absolute inset-y-0 right-[15%] w-[1.4em] overflow-hidden bg-[#090f0e] shadow-[-0.2em_0_0.4em_rgba(0,0,0,0.35)]">
                        {warm && <Ascii piece={woodPostRight} label="" style={{ width: "100%", display: "block" }} />}
                    </div>
                    <div aria-hidden="true" className="absolute inset-x-0 top-[9%] h-[0.9em] overflow-hidden bg-[#090f0e] shadow-[0_0.35em_0.5em_rgba(0,0,0,0.4)]">
                        {warm && <Ascii piece={woodBeam} label="" style={{ width: "100%", display: "block" }} />}
                    </div>
                    <div aria-hidden="true" className="absolute inset-x-[15%] bottom-[15%] h-[0.8em] overflow-hidden bg-[#090f0e] shadow-[0_0.2em_0.4em_rgba(0,0,0,0.4)]">
                        {warm && <Ascii piece={woodBeam} label="" style={{ width: "100%", display: "block" }} />}
                    </div>

                    <div
                        aria-hidden="true"
                        className="shoji-side absolute left-0 top-0 h-full w-[7em] origin-left overflow-hidden bg-[#090f0e] [transform:rotateY(-90deg)]"
                    >
                        {warm && <Ascii piece={shojiWallLeft} label="" style={{ width: "100%", display: "block" }} />}
                        <div className="absolute inset-0 [background:linear-gradient(to_right,transparent_8%,rgba(255,214,150,0.2)_38%,transparent_72%,rgba(0,0,0,0.35))]" />
                    </div>
                    <div
                        aria-hidden="true"
                        className="shoji-side absolute right-0 top-0 h-full w-[7em] origin-right overflow-hidden bg-[#090f0e] [transform:rotateY(90deg)]"
                    >
                        {warm && <Ascii piece={shojiWallRight} label="" style={{ width: "100%", display: "block" }} />}
                        <div className="absolute inset-0 [background:linear-gradient(to_right,rgba(0,0,0,0.35),transparent_28%,rgba(255,214,150,0.07)_62%,transparent_92%)]" />
                    </div>

                    <div
                        aria-hidden="true"
                        className="absolute left-0 top-0 h-[7em] w-full origin-top overflow-hidden bg-[#171310] [transform:rotateX(90deg)]"
                    >
                        {warm && <Ascii piece={woodCeiling} label="" style={{ width: "100%", display: "block" }} />}
                        <div className="absolute inset-0 bg-black/30" />
                    </div>

                    <div
                        aria-hidden="true"
                        className="room-floor absolute bottom-0 left-0 h-[7em] w-full origin-bottom overflow-hidden [transform:rotateX(-90deg)]"
                    >
                        {warm && <Ascii piece={floorBoards} label="" style={{ width: "100%", display: "block" }} />}
                    </div>

                    {/* Chaflanes de union: tiras en diagonal de 45° que
                        encajan el techo y el piso con las paredes laterales
                        a lo largo de los 7em de profundidad. Sin sobresalir
                        de la silueta: unen un borde con el otro por dentro
                        y la linea de union queda tapada. */}
                    <div aria-hidden="true" className="absolute left-[0.35em] top-0 h-[0.5em] w-[7em] origin-top-left bg-[#0e1512] shadow-[inset_0_0_0.25em_rgba(0,0,0,0.55)] [transform:rotateZ(45deg)_rotateY(-90deg)]" />
                    <div aria-hidden="true" className="absolute left-[calc(100%-0.35em)] top-0 h-[0.5em] w-[7em] origin-top-left bg-[#0e1512] shadow-[inset_0_0_0.25em_rgba(0,0,0,0.55)] [transform:rotateZ(-45deg)_rotateY(-90deg)]" />
                    <div aria-hidden="true" className="absolute left-[0.35em] top-full h-[0.5em] w-[7em] origin-top-left bg-[#0e1512] shadow-[inset_0_0_0.25em_rgba(0,0,0,0.55)] [transform:rotateZ(135deg)_rotateY(-90deg)]" />
                    <div aria-hidden="true" className="absolute left-[calc(100%-0.35em)] top-full h-[0.5em] w-[7em] origin-top-left bg-[#0e1512] shadow-[inset_0_0_0.25em_rgba(0,0,0,0.55)] [transform:rotateZ(-135deg)_rotateY(-90deg)]" />
                </div>
            </div>
        </div>
    );
}
