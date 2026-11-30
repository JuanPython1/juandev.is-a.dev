import { Ascii } from "ascii.rest/react";

export default function AsciiBackground() {
    return (
        <div className="ascii-bg" aria-hidden="true">
            <Ascii
                piece="night-coast"
                style={{ width: "100vw", height: "100vh", objectFit: "cover" }}
            />
        </div>
    );
}
