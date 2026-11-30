import { stars } from "ascii.rest/kit";

// Cielo propio: pocas estrellas pequeñas a pantalla completa.
// Se crea una sola vez fuera del componente para no reiniciar la pieza.
export const sparseSky = stars({
    density: "sparse",
    cols: 180,
    rows: 90,
    speed: "slow",
    palette: "mono",
    ramp: " .·+*",
}).named("sparse sky", "a few small stars twinkling");
