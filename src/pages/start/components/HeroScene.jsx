import { Ascii } from "ascii.rest/react";

export default function HeroScene() {
    return (
        <div className="hero-scene w-full">
            <div className="frame-red surface-panel rounded-[0.5em] overflow-hidden w-full">
                <Ascii piece="desert-night" style={{ width: "100%", display: "block" }} />
            </div>
        </div>
    );
}
