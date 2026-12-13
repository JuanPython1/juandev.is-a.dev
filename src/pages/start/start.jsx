import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MdArrowForward } from "react-icons/md";
import { Ascii } from "ascii.rest/react";
import { digitalClock } from "ascii.rest/pieces";
import HeroScene from "@/pages/start/components/HeroScene.jsx";
import RecentProyectsContainer from "@/pages/start/components/RecentProjectsContainer";
import WorkExperience from "@/pages/start/components/WorkExperience.jsx";
import Trajectory from "@/pages/start/components/Trajectory.jsx";
import './styles/start.css';

gsap.registerPlugin(ScrollTrigger);

export default function Start() {
    const { t } = useTranslation();
    const pageRef = useRef(null);

    useLayoutEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const ctx = gsap.context(() => {
            // Entrada del hero al cargar: focus-pull cinematográfico
            // (borroso -> nítido) en cascada, como los créditos de cine.
            gsap.from(".hero-anim", {
                y: 16,
                opacity: 0,
                filter: "blur(8px)",
                duration: 1.2,
                ease: "power3.out",
                stagger: 0.15,
                clearProps: "filter",
            });

            gsap.utils.toArray("section.reveal").forEach((section) => {
                gsap.from(section, {
                    y: 90,
                    opacity: 0,
                    duration: 1.1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: section,
                        start: "top 85%",
                        once: true,
                    },
                });
            });


            // Títulos al entrar por scroll: desenfoque -> foco, sin
            // desplazamiento (la sección ya se desplaza; esto le suma
            // el acabado de \"título de película\").
            gsap.utils.toArray(".scroll-title").forEach((title) => {
                gsap.from(title, {
                    opacity: 0,
                    filter: "blur(10px)",
                    duration: 1.2,
                    ease: "power2.out",
                    clearProps: "filter,opacity",
                    scrollTrigger: {
                        trigger: title,
                        start: "top 88%",
                        once: true,
                    },
                });
            });

            // Imagen de proyectos: barrido vertical (clip-path) al entrar
            gsap.utils.toArray(".media-wipe").forEach((el) => {
                gsap.fromTo(
                    el,
                    { clipPath: "inset(0% 0% 100% 0%)" },
                    {
                        clipPath: "inset(0% 0% 0% 0%)",
                        duration: 1.2,
                        ease: "power3.inOut",
                        clearProps: "clipPath",
                        scrollTrigger: {
                            trigger: el,
                            start: "top 85%",
                            once: true,
                        },
                    }
                );
            });

            // Parallax del hero al salir: la escena se hunde y se aleja
            gsap.to(".hero-scene", {
                yPercent: -8,
                scale: 0.94,
                opacity: 0.35,
                ease: "none",
                scrollTrigger: {
                    trigger: ".hero",
                    start: "top top",
                    end: "bottom top",
                    scrub: true,
                },
            });

        }, pageRef);

        return () => ctx.revert();
    }, []);

    return (
        <main ref={pageRef} className="start-page flex-grow">

            {/* Contenedor editorial: reloj, hero y secciones con ritmo uniforme */}
            <div className="max-w-[40em] mx-auto zoom-scale-root">

            <section className="hero relative flex flex-col gap-[1.5em] min-w-3 max-w-[40em] mt-[2em] md:mt-[3em] pt-[2em] pb-[3.5em] px-[3em] md:px-[2em] mx-auto overflow-hidden">

                <div className="site-topbar hero-anim">
                    <div className="site-head">
                        <h1 className="site-title">juandev site</h1>
                        <p className="site-sub">{t('start.tagline')}</p>
                    </div>
                    <div className="site-clock text-cream">
                        <Ascii piece={digitalClock} label={t('start.clockLabel')} className="ascii-art" style={{ fontSize: "0.32em" }} />
                    </div>
                </div>

                {/* Sin hero-anim a proposito: el blur + desplazamiento de
                    la entrada obliga a re-rasterizar el canvas 3D cada
                    fotograma y los puntos del piso (textura densa y
                    comprimida por la perspectiva) se ven arrastrarse. */}
                <HeroScene />

                <p className="site-intro hero-anim">
                    {t('start.intro')}
                </p>
            </section>

            <div className="start-sections">
                <section id="proyectos" className="reveal start-section">
                    <RecentProyectsContainer />
                </section>

                <section className="reveal start-section">
                    <h2 className="scroll-title w-full text-left font_juan_tittle">{t('experience.sectionTitle')}</h2>
                    <WorkExperience />
                </section>

                <section className="reveal start-section">
                    <h2 className="scroll-title w-full text-left font_juan_tittle">{t('start.trajectoryTitle')}</h2>
                    <Trajectory />
                </section>
            </div>

            <div className="start-cta">
                <Link
                    to="/about"
                    className="group inline-flex items-center gap-[0.75em] px-[0.5em] py-[0.75em] text-cream text-[0.8em] tracking-[0.35em] uppercase underline underline-offset-[0.5em] decoration-red-300/60 dark:decoration-[#c04b4b]/80 opacity-85 transition-all duration-300 hover:opacity-100"
                >
                    {t('nav.about')}
                    <MdArrowForward size="1.125em" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-[0.375em]" />
                </Link>
            </div>

            </div>

        </main>
    );
}
