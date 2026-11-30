import { Fragment, useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { IoChevronDown } from "react-icons/io5";
import { MdArrowForward } from "react-icons/md";
import { Ascii } from "ascii.rest/react";
import { digitalClock } from "ascii.rest/pieces";
import HeroScene from "@/pages/start/components/HeroScene.jsx";
import SectionDivider from "@/pages/start/components/SectionDivider.jsx";
import RecentProyectsContainer from "@/pages/start/components/RecentProjectsContainer";
import WorkExperience from "@/pages/start/components/WorkExperience.jsx";
import Trajectory from "@/pages/start/components/Trajectory.jsx";
import './styles/start.css';

gsap.registerPlugin(ScrollTrigger);

export default function Start() {
    const { t } = useTranslation();
    const greetingWords = t('start.greeting').split(' ');
    const pageRef = useRef(null);

    useLayoutEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const ctx = gsap.context(() => {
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

            gsap.to(".scroll-hint", {
                y: 10,
                duration: 0.9,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
            });

            gsap.to(".hero-scene", {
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

    const scrollToProjects = () => {
        document.getElementById("proyectos")?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <main ref={pageRef} className="start-page flex-grow">

            {/* Contenedor editorial: reloj, hero, divisores y secciones unidos */}
            <div className="max-w-[40em] mx-auto zoom-scale-root">

            <div className="flex justify-start max-w-[40em] mx-auto px-[3em] md:px-[2em] pt-[0.75em] zoom-scale-root text-cream">
                <Ascii piece={digitalClock} label={t('start.clockLabel')} className="ascii-art" style={{ fontSize: "0.45em" }} />
            </div>

            <section className="hero relative flex flex-col gap-[1.5em] min-w-3 max-w-[40em] pt-[0.5em] pb-[2em] px-[3em] md:px-[2em] mx-auto overflow-hidden zoom-scale-root">

                <div className="absolute flex justify-center items-center w-full h-full top-0 left-0">
                    <h1 className="font_juan_tittle_IngJuan title-animation">
                        {greetingWords.map((word, index) => (
                            <Fragment key={index}>
                                {index > 0 && ' '}
                                <span className="title-word" style={{ '--i': index }}>{word}</span>
                            </Fragment>
                        ))}
                    </h1>
                </div>

                <div className="flex flex-col gap-[3em] mt-[1.5em] items-center justify-center content-animation">
                    <p className="font_juan_intro philosophy-block py-[1.25em] px-[0.5em]">
                        {`"${t('start.intro')}"`}
                    </p>
                    <HeroScene />
                </div>

                <button
                    type="button"
                    onClick={scrollToProjects}
                    aria-label={t('start.scrollHint')}
                    className="scroll-hint self-center flex flex-col items-center gap-[0.25em] mt-[1.5em] text-red-300 dark:text-red-200 hover:text-cream transition-colors text-[0.75em] tracking-[0.2em] uppercase"
                >
                    {t('start.scrollHint')}
                    <IoChevronDown size="1.5em" aria-hidden="true" />
                </button>
            </section>

            <SectionDivider index={0} />

            <section id="proyectos" className="reveal section-blur max-w-[40em] zoom-scale-root">
                <RecentProyectsContainer />
            </section>

            <SectionDivider index={1} />

            <section className="reveal section-blur max-w-[40em] zoom-scale-root">
                <h2 className="text-center font_juan_tittle">{t('experience.sectionTitle')}</h2>
                <WorkExperience />
            </section>

            <SectionDivider index={2} />

            <section className="reveal section-blur max-w-[40em] zoom-scale-root">
                <h2 className="text-center font_juan_tittle">{t('start.trajectoryTitle')}</h2>
                <Trajectory />
            </section>

            <SectionDivider index={3} />

            <div className="flex justify-center pt-[3em] pb-[3em]">
                <Link
                    to="/about"
                    className="group flex items-center gap-[0.75em] px-[0.5em] py-[1em] text-cream text-[0.8em] tracking-[0.35em] uppercase underline underline-offset-[0.5em] decoration-1 opacity-80 transition-all duration-300 hover:opacity-100"
                >
                    {t('nav.about')}
                    <MdArrowForward size="1.125em" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-[0.375em]" />
                </Link>
            </div>

            </div>

        </main>
    );
}
