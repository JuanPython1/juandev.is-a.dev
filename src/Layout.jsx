import Footer from '@/components/Footer'
import Nav from '@/components/Nav'
import SideRays from '@/components/reactbits/SideRays/SideRays'
import SpotifyDock from '@/components/spotify/SpotifyDock'
import { SpotifyPlayerProvider } from '@/components/spotify/SpotifyPlayerContext'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'


export default function Layout() {
    const location = useLocation();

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
                <Nav />
            </header>

            <div key={location.pathname} className="flex flex-col flex-grow">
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
