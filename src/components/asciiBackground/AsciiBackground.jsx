import { Ascii } from "ascii.rest/react";

export default function AsciiBackground() {
    return (
        <div className="ascii-bg" aria-hidden="true">
            <Ascii piece="fireflies" />
        </div>
    );
}
