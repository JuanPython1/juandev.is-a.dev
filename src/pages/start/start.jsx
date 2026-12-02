import { useLayoutEffect, useRef } from "react";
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

            <section className="hero relative flex flex-col gap-[1em] min-w-3 max-w-[40em] pt-[1em] pb-[1.5em] px-[3em] md:px-[2em] mx-auto overflow-hidden zoom-scale-root">

                <div className="site-topbar">
                    <div className="site-head">
                        <h1 className="site-title">juandev site</h1>
                        <p className="site-sub">{t('start.tagline')}</p>
                    </div>
                    <div className="site-clock text-cream">
                        <Ascii piece={digitalClock} label={t('start.clockLabel')} className="ascii-art" style={{ fontSize: "0.32em" }} />
                    </div>
                </div>

                <HeroScene />

                <p className="site-intro">
                    {t('start.intro')}
                </p>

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
                <h2 className="w-full text-left font_juan_tittle">{t('start.trajectoryTitle')}</h2>
                <Trajectory />
            </section>

            <SectionDivider index={3} />

            <section className="reveal section-blur max-w-[40em] zoom-scale-root">
                <h2 className="w-full text-left font_juan_tittle">{t('contact.socialsTitle')}</h2>
                <ul className="socials-list">
                    <li>
                        <a className="site-link" href={`mailto:${t('contact.email.value')}`}>
                            {t('contact.email.label').toLowerCase()}: {t('contact.email.value')}
                        </a>
                    </li>
                    <li>
                        <a className="site-link" href={`https://github.com/${t('contact.github.value').replace('@', '')}`} target="_blank" rel="noreferrer">
                            {t('contact.github.label').toLowerCase()}: {t('contact.github.value')}
                        </a>
                    </li>
                    <li>
                        <a className="site-link" href={`https://www.linkedin.com/in/${t('contact.linkedin.value').replace('@', '')}`} target="_blank" rel="noreferrer">
                            {t('contact.linkedin.label').toLowerCase()}: {t('contact.linkedin.value')}
                        </a>
                    </li>
                </ul>
            </section>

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
