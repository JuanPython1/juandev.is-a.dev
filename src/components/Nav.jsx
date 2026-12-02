import { BookUser, TentTree, UserSearch } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import ButtonLanguage from './buttonLanguage/ButtonLanguage';
import ButtonThemeMode from './buttonThemeMode/ButtonThemeMode';

const links = [
    { to: '/', altKey: 'nav.home', labelKey: null, label: 'Ing. Juan', icon: <TentTree size="1.25em" /> },
    { to: '/about', altKey: 'nav.about', labelKey: 'nav.about', icon: <BookUser size="1.25em" /> },
    { to: '/contact', altKey: 'nav.contact', labelKey: 'nav.contact', icon: <UserSearch size="1.25em" /> },
];

// Tamaño de la caja del botón de icono (padding + icono)
const BUTTON_SIZE = 2.25;

export default function Nav() {
    const { t } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate();
    const navRef = useRef(null);
    const lastNavigate = useRef(0);
    const lastEdgeNavigate = useRef(0);
    const activeIndex = links.findIndex(link => link.to === location.pathname);

    const handleWheel = useCallback((e) => {
        if (Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.5) return;

        e.preventDefault();

        const now = Date.now();
        if (now - lastNavigate.current < 1000) return;

        const direction = e.deltaX > 0 ? 1 : -1;
        const currentIndex = links.findIndex(link => link.to === location.pathname);
        const nextIndex = Math.max(0, Math.min(links.length - 1, currentIndex + direction));

        if (nextIndex !== currentIndex) {
            lastNavigate.current = now;
            navigate(links[nextIndex].to, { state: { direction: direction > 0 ? 'forward' : 'back' } });
        }
    }, [location.pathname, navigate]);

    useEffect(() => {
        window.addEventListener('wheel', handleWheel, { passive: false });
        return () => window.removeEventListener('wheel', handleWheel);
    }, [handleWheel]);

    // Navegación por bordes de scroll vertical: si se sigue bajando en el
    // final de la página va a la siguiente ruta; si se sigue subiendo en el
    // inicio, vuelve a la anterior. Con cooldown para no saltar de más.
    const handleEdgeWheel = useCallback((e) => {
        if (Math.abs(e.deltaY) < Math.abs(e.deltaX) * 1.5) return;
        if (document.querySelector('dialog[open]')) return;

        const now = Date.now();
        if (now - lastEdgeNavigate.current < 1500) return;

        const doc = document.documentElement;
        const atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 48;
        const atTop = window.scrollY <= 48;
        const currentIndex = links.findIndex(link => link.to === location.pathname);

        if (e.deltaY > 0 && atBottom && currentIndex !== -1 && currentIndex < links.length - 1) {
            lastEdgeNavigate.current = now;
            navigate(links[currentIndex + 1].to, { state: { direction: 'forward' } });
        } else if (e.deltaY < 0 && atTop && currentIndex > 0) {
            lastEdgeNavigate.current = now;
            navigate(links[currentIndex - 1].to, { state: { direction: 'back' } });
        }
    }, [location.pathname, navigate]);

    useEffect(() => {
        window.addEventListener('wheel', handleEdgeWheel, { passive: true });
        return () => window.removeEventListener('wheel', handleEdgeWheel);
    }, [handleEdgeWheel]);

    return (
        //Componente de Navegacion — dock horizontal abajo en móvil (con safe-area),
        // rail vertical a la izquierda en PC, centrado y separado del contenido
        <nav
            ref={navRef}
            className="flex fixed z-10 surface-panel nav-bar rounded-[0.5em] flex-row items-center gap-[0.75em] bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 py-[0.4375em] px-[0.875em] max-w-[calc(100vw-2rem)] [font-size:var(--zoom-scale)] md:flex-col md:bottom-auto md:left-[max(calc(2.5*var(--zoom-scale)),calc((100vw-40*var(--zoom-scale))/2-3*var(--zoom-scale)))] md:top-1/2 md:translate-x-0 md:-translate-y-1/2 md:gap-[0.625em] md:py-[0.625em] md:px-[0.4375em] md:[font-size:calc(var(--zoom-scale)*0.8)]"
        >

            {/* Links e indicador rojo de la pagina activa */}
            <div className="relative flex flex-row items-center gap-[0.5em] md:flex-col">
                <div
                    //backgroud modo claro: bg-red-500
                    className="nav-indicator absolute left-0 top-0 bg-zinc-600 dark:bg-red-300 rounded-[0.375em] z-10"
                    style={{
                        width: `${BUTTON_SIZE}em`,
                        height: `${BUTTON_SIZE}em`,
                        opacity: activeIndex === -1 ? 0 : 1,
                        '--nav-idx': Math.max(activeIndex, 0),
                    }}
                ></div>

                {links.map(({ to, altKey, icon }) => (
                    <Link
                        key={to}
                        to={to}
                        aria-label={t(altKey)}
                        aria-current={location.pathname === to ? 'page' : undefined}
                        className={cn(
                            'flex flex-row p-[0.5em] relative z-10 rounded-[0.375em] dark:hover:text-red-500 hover:text-red-300 hover:underline',
                            location.pathname === to ? 'text-red-300 dark:text-red-500 underline' : 'text-cream'
                        )}
                    >
                        {icon}
                    </Link>
                ))}
            </div>

            {/* Separador */}
            <div className="w-[0.0625em] h-[1.375em] bg-zinc-600 dark:bg-red-200/40 md:w-[1.375em] md:h-[0.0625em]"></div>

            {/* Idioma / Nombre de la pagina activa / Tema */}
            <div className="flex flex-row items-center justify-center gap-[0.75em] md:flex-col md:gap-[0.625em]">
                <ButtonLanguage />
                <div className='flex items-center justify-center min-w-[3.75em] md:min-w-0'>
                    <h3 key={location.pathname} className="nav-label font_juan_name whitespace-nowrap md:[writing-mode:vertical-rl] md:rotate-180">
                    {links[activeIndex] ? (links[activeIndex].labelKey ? t(links[activeIndex].labelKey) : links[activeIndex].label) : '???'}
                </h3>
                </div>
                <ButtonThemeMode />
            </div>
        </nav>
    );
}