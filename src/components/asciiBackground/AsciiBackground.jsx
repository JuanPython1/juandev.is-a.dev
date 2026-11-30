import { Ascii } from "ascii.rest/react";

export default function AsciiBackground() {
    return (
        <div className="ascii-bg" aria-hidden="true">
            <Ascii piece="starfield" options={{ fps: 12 }} />
        </div>
    );
}
