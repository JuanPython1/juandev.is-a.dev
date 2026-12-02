import Footer from '@/components/Footer'
import Nav from '@/components/Nav'
import AsciiBackground from '@/components/asciiBackground/AsciiBackground'
import SideRays from '@/components/reactbits/SideRays/SideRays'
import SpotifyDock from '@/components/spotify/SpotifyDock'
import { SpotifyPlayerProvider } from '@/components/spotify/SpotifyPlayerContext'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'


export default function Layout() {
    const location = useLocation();
    const direction = location.state?.direction;
    const enterClass =
        direction === 'back'
            ? 'page-enter-back'
            : direction === 'forward'
                ? 'page-enter-forward'
                : 'page-enter';

    return (
        <SpotifyPlayerProvider>
        <div className="flex flex-col min-h-screen surface-panel">

            <AsciiBackground />
            <SideRays
                className="side-rays-bg"
                rayColor1="#fca5a5"
                rayColor2="#ffebcd"
                intensity={1.5}
                opacity={0.5}
            />

            <div className="page-content flex flex-col flex-grow min-h-screen">
            <header>
                <Nav />
            </header>

            <div key={location.pathname} className={`${enterClass} flex flex-col flex-grow`}>
                <Outlet />
            </div>

            <footer className='mt-auto'>
                <Footer />
            </footer>
            </div>

            <ScrollRestoration />

            <SpotifyDock />

        </div>
        </SpotifyPlayerProvider>

    )
}
