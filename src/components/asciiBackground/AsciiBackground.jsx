import { Ascii } from "ascii.rest/react";
import { sparseSky } from "./skyPiece";

export default function AsciiBackground() {
    return (
        <div className="ascii-bg" aria-hidden="true">
            <Ascii piece={sparseSky} options={{ fps: 15 }} />
        </div>
    );
}
