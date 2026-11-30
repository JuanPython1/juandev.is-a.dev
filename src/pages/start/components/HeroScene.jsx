import { Ascii } from "ascii.rest/react";
import { mistyForest } from "ascii.rest/pieces";

export default function HeroScene() {
    return (
        <div className="hero-scene w-full">
            <div className="frame-red surface-panel rounded-[0.5em] overflow-hidden w-full">
                <Ascii piece={mistyForest} style={{ width: "100%", display: "block" }} />
            </div>
        </div>
    );
}
