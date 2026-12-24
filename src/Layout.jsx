import { useEffect, useState } from 'react'
import EdgeHintPanel from '@/components/EdgeHintPanel'
import Footer from '@/components/Footer'
import Nav from '@/components/Nav'
import SideRays from '@/components/reactbits/SideRays/SideRays'
import SpotifyDock from '@/components/spotify/SpotifyDock'
import { SpotifyPlayerProvider } from '@/components/spotify/SpotifyPlayerContext'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'


export default function Layout() {
    const location = useLocation();
    const [edgeHintDir, setEdgeHintDir] = useState(null);

    // El panel bajo el footer crece el documento: al abrirse, desplazar al
    // fondo (tras la transicion de 300ms) para que quede entero en pantalla.
    useEffect(() => {
        if (edgeHintDir !== 'down') return;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const timer = setTimeout(() => {
            window.scrollTo({
                top: document.documentElement.scrollHeight,
                behavior: reduceMotion ? 'auto' : 'smooth',
            });
        }, reduceMotion ? 0 : 320);
        return () => clearTimeout(timer);
    }, [edgeHintDir]);

    return (
        <SpotifyPlayerProvider>
        <div className="flex flex-col min-h-screen surface-panel">

            <SideRays
                className="side-rays-bg"
                rayColor1="#ffc46b"
                rayColor2="#fff1cf"
                intensity={1.15}
                glow={1.3}
                opacity={0.55}
            />

            <div className="page-content flex flex-col flex-grow min-h-screen">
            <header>
                <Nav onEdgeHintChange={setEdgeHintDir} />
            </header>

            <EdgeHintPanel dir="up" open={edgeHintDir === 'up'} />

            <div key={location.pathname} className="flex flex-col flex-grow">
                <Outlet />
            </div>

            <footer className='mt-auto'>
                <Footer hintDir={edgeHintDir} />
            </footer>
            </div>

            <ScrollRestoration />

            <SpotifyDock />

        </div>
        </SpotifyPlayerProvider>

    )
}
