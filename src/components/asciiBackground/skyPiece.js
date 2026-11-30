import { stars } from "ascii.rest/kit";

// Cielo propio: pocas estrellas pequeñas a pantalla completa.
// Se crea una sola vez fuera del componente para no reiniciar la pieza.
// stars() pinta las más brillantes con ✦ (no está en todas las mono),
// así que se sustituye por * para no descuadrar las filas.
const base = stars({
    density: "sparse",
    cols: 180,
    rows: 90,
    speed: "slow",
    palette: "mono",
}).named("sparse sky", "a few small stars twinkling");

export const sparseSky = {
    meta: base.meta,
    default: (options) => {
        const draw = base.default(options);
        return (t, env) => draw(t, env).replaceAll("✦", "*");
    },
};
