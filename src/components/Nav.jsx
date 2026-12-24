import { BookUser, TentTree, UserSearch } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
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

const EDGE_COOLDOWN_MS = 1500;
const EDGE_DELTA_THRESHOLD = 30;
const EDGE_ACCUM_RESET_MS = 120;
const EDGE_ARM_MIN_MS = 500;
// Sin aviso armado, el borde inferior es el fondo real (tolerancia corta).
// Con el aviso abierto, el panel bajo el footer crece el documento 10rem
// (160px) igual que el de arriba empuja el contenido: la tolerancia amplia
// solo aplica en ese estado para que el aviso no se desarme solo ni el
// segundo gesto se pierda mientras el Layout desplaza al fondo.
const EDGE_BOTTOM_TOLERANCE_PX = 48;
const EDGE_OPEN_BOTTOM_TOLERANCE_PX = 176;
const EDGE_TOP_TOLERANCE_PX = 48;
// Tras abrir abajo hay 1s de gracia (apertura + auto-scroll al fondo);
// pasada, un solo scroll alejandose ya oculta el panel.
const EDGE_OPEN_GRACE_MS = 1000;
// El rearmado por llegada tras un cierre exige que el cierre haya asentado
// (transicion de 300ms + margen) para no rearmar con el anclaje del navegador.
const EDGE_REOPEN_SETTLE_MS = 400;
const IS_MAC_DESKTOP = typeof navigator !== 'undefined'
    && /Macintosh/.test(navigator.userAgent)
    && (navigator.maxTouchPoints ?? 0) === 0;
// En Mac el trackpad emite deltas pequeños y continuos; el mouse emite saltos grandes.
const isMouseLikeWheel = (e) => !IS_MAC_DESKTOP || Math.abs(e.deltaY) >= 50 || e.deltaMode === 1;

export default function Nav({ onEdgeHintChange }) {
    const { t } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate();
    const navRef = useRef(null);
    const lastNavigate = useRef(0);
    const lastEdgeNavigate = useRef(0);
    // Cierre por alejarse del borde: direccion, cuando ocurrio y si el scroll
    // volvio a salir de la zona despues (ver efecto de scroll).
    const edgeClosedDirRef = useRef(null);
    const edgeClosedAtRef = useRef(0);
    const edgeExitSeenRef = useRef(false);
    const edgeArmRef = useRef(null);
    const edgeAccumRef = useRef(0);
    const edgeAccumDirRef = useRef(null);
    const edgeAccumTimerRef = useRef(null);
    const edgeGestureLockedRef = useRef(false);
    const touchStartYRef = useRef(null);
    const touchStartXRef = useRef(null);
    const [edgeHint, setEdgeHint] = useState(null);

    // El aviso ya no se pinta aqui: se reporta al Layout, que muestra el
    // panel deslizante en el borde correspondiente (arriba o bajo el footer).
    useEffect(() => {
        onEdgeHintChange?.(edgeHint?.dir ?? null);
    }, [edgeHint, onEdgeHintChange]);
    const activeIndex = links.findIndex(link => link.to === location.pathname);

    const clearEdgeArm = useCallback(() => {
        edgeArmRef.current = null;
        edgeAccumRef.current = 0;
        edgeAccumDirRef.current = null;
        edgeGestureLockedRef.current = false;
        clearTimeout(edgeAccumTimerRef.current);
        // Sin cooldown pendiente tras desarmar: el gesto de reapertura al
        // volver al borde entra de inmediato (antes lo tragaba la ventana
        // de 1500ms y el panel a veces no reaparecia).
        lastEdgeNavigate.current = 0;
        setEdgeHint(null);
    }, []);

    const markEdgeClosed = useCallback((dir) => {
        edgeClosedDirRef.current = dir;
        edgeClosedAtRef.current = Date.now();
        edgeExitSeenRef.current = false;
    }, []);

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

    // Navegación por bordes de scroll vertical en 2 pasos:
    // 1) primer gesto de overscroll al límite muestra un aviso;
    // 2) segundo gesto de overscroll al límite navega a la vista siguiente/anterior.
    // Se usa acumulación de delta para que funcione bien con trackpad (inercia/rubber-band).
    const attemptEdgeNavigate = useCallback((dir) => {
        if (document.querySelector('dialog[open]')) return;

        const doc = document.documentElement;
        const atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - (edgeArmRef.current ? EDGE_OPEN_BOTTOM_TOLERANCE_PX : EDGE_BOTTOM_TOLERANCE_PX);
        const atTop = window.scrollY <= EDGE_TOP_TOLERANCE_PX;
        const atEdge = dir === 'down' ? atBottom : atTop;
        if (!atEdge) {
            if (edgeArmRef.current?.dir === dir) clearEdgeArm();
            return;
        }

        const currentIndex = links.findIndex(link => link.to === location.pathname);
        const canMove = dir === 'down'
            ? currentIndex !== -1 && currentIndex < links.length - 1
            : currentIndex > 0;
        if (!canMove) return;

        const now = Date.now();
        const armed = edgeArmRef.current;
        const sameDirArmed = armed && armed.dir === dir;

        if (!sameDirArmed) {
            // Primer intento: armar y mostrar aviso (nunca navegar).
            if (now - lastEdgeNavigate.current < 400) return;
            edgeClosedDirRef.current = null; edgeExitSeenRef.current = false;
            edgeArmRef.current = { dir, ts: now };
            lastEdgeNavigate.current = now;
            setEdgeHint({ dir });
            // Bloquear el gesto actual para no confirmar en el mismo movimiento.
            edgeGestureLockedRef.current = true;
            clearTimeout(edgeAccumTimerRef.current);
            edgeAccumTimerRef.current = setTimeout(() => {
                edgeAccumRef.current = 0;
                edgeAccumDirRef.current = null;
                edgeGestureLockedRef.current = false;
            }, EDGE_ACCUM_RESET_MS);
            return;
        }

        // Segundo intento: dar tiempo a leer el aviso antes de cambiar de vista.
        if (now - armed.ts < EDGE_ARM_MIN_MS) return;
        clearTimeout(edgeAccumTimerRef.current);
        edgeAccumRef.current = 0;
        edgeAccumDirRef.current = null;
        edgeArmRef.current = null;
        setEdgeHint(null);
        lastEdgeNavigate.current = now;
        navigate(links[currentIndex + (dir === 'down' ? 1 : -1)].to, {
            state: { direction: dir === 'down' ? 'forward' : 'back' },
        });
    }, [clearEdgeArm, location.pathname, navigate]);

    const handleEdgeWheel = useCallback((e) => {
        if (!isMouseLikeWheel(e)) return;
        if (Math.abs(e.deltaY) < Math.abs(e.deltaX) * 1.5) return;

        const dir = e.deltaY > 0 ? 'down' : 'up';
        const now = Date.now();

        if (now - lastEdgeNavigate.current < EDGE_COOLDOWN_MS && !edgeArmRef.current) return;

        // Mouse wheel: cada tick es un gesto discreto (1 tick = 1 paso).
        const isDiscrete = Math.abs(e.deltaY) >= 50 || e.deltaMode === 1;
        if (isDiscrete) {
            edgeAccumRef.current = 0;
            edgeAccumDirRef.current = null;
            edgeGestureLockedRef.current = false;
            clearTimeout(edgeAccumTimerRef.current);
            attemptEdgeNavigate(dir);
            return;
        }

        // Trackpad (no-Mac): acumular delta por gesto; al soltar/pausar se reinicia.
        if (edgeAccumDirRef.current !== dir) {
            edgeAccumRef.current = 0;
            edgeAccumDirRef.current = dir;
            edgeGestureLockedRef.current = false;
        }
        edgeAccumRef.current += Math.abs(e.deltaY);
        clearTimeout(edgeAccumTimerRef.current);
        edgeAccumTimerRef.current = setTimeout(() => {
            edgeAccumRef.current = 0;
            edgeAccumDirRef.current = null;
            edgeGestureLockedRef.current = false;
        }, EDGE_ACCUM_RESET_MS);

        // Si este gesto ya disparó un paso (armar/navegar), esperar al siguiente gesto.
        if (edgeGestureLockedRef.current) return;
        if (edgeAccumRef.current < EDGE_DELTA_THRESHOLD) return;

        // Umbral alcanzado: consumir este gesto y disparar el paso (armar o navegar).
        edgeAccumRef.current = 0;
        edgeGestureLockedRef.current = true;
        attemptEdgeNavigate(dir);
    }, [attemptEdgeNavigate]);

    useEffect(() => {
        window.addEventListener('wheel', handleEdgeWheel, { passive: true });
        return () => window.removeEventListener('wheel', handleEdgeWheel);
    }, [handleEdgeWheel]);

    // Soporte táctil: mismo comportamiento de 2 pasos al deslizar en los bordes.
    useEffect(() => {
        const onTouchStart = (e) => {
            if (e.touches.length !== 1) return;
            touchStartYRef.current = e.touches[0].clientY;
            touchStartXRef.current = e.touches[0].clientX;
        };
        const onTouchEnd = (e) => {
            if (touchStartYRef.current === null) return;
            const endY = e.changedTouches[0]?.clientY;
            const endX = e.changedTouches[0]?.clientX;
            const startY = touchStartYRef.current;
            const startX = touchStartXRef.current;
            touchStartYRef.current = null;
            touchStartXRef.current = null;
            if (typeof endY !== 'number' || typeof endX !== 'number') return;
            const deltaY = startY - endY;
            const deltaX = startX - endX;
            if (Math.abs(deltaX) > Math.abs(deltaY) * 1.2) return;
            if (Math.abs(deltaY) < 48) return;
            const now = Date.now();
            if (now - lastEdgeNavigate.current < EDGE_COOLDOWN_MS && !edgeArmRef.current) return;
            attemptEdgeNavigate(deltaY > 0 ? 'down' : 'up');
        };
        window.addEventListener('touchstart', onTouchStart, { passive: true });
        window.addEventListener('touchend', onTouchEnd, { passive: true });
        return () => {
            window.removeEventListener('touchstart', onTouchStart);
            window.removeEventListener('touchend', onTouchEnd);
        };
    }, [attemptEdgeNavigate]);

    // Unico efecto de scroll para armar/desarmar, en todas las plataformas:
    // - Alejarse del borde desarma siempre (animacion inversa). Abajo hay
    //   gracia de 1s mientras abre y el Layout desplaza al fondo; pasada,
    //   un solo scroll alejandose ya oculta el panel.
    // - Llegar al borde arma en no-Mac siempre. Tras un cierre por alejarse,
    //   el rearmado por llegada exige salir y volver a la zona DESPUES de
    //   que el cierre asentara: el anclaje del navegador al cerrar un panel
    //   arriba devuelve la posicion al borde sin gesto, y rearmar ahi
    //   dejaba el panel oscilando a media transicion en paginas cortas.
    // - En Mac sin cierre previo, la llegada no arma: solo gesto (como antes).
    useEffect(() => {
        const onScroll = () => {
            const doc = document.documentElement;
            const armed = edgeArmRef.current;
            const distBottom = doc.scrollHeight - (window.innerHeight + window.scrollY);
            const atTop = window.scrollY <= EDGE_TOP_TOLERANCE_PX;
            const currentIndex = links.findIndex(link => link.to === location.pathname);

            if (armed) {
                const bottomTolerance = armed.dir === 'down' && Date.now() - armed.ts < EDGE_OPEN_GRACE_MS
                    ? EDGE_OPEN_BOTTOM_TOLERANCE_PX
                    : EDGE_BOTTOM_TOLERANCE_PX;
                if (armed.dir === 'down' && distBottom > bottomTolerance) { markEdgeClosed('down'); clearEdgeArm(); return; }
                if (armed.dir === 'up' && !atTop) { markEdgeClosed('up'); clearEdgeArm(); return; }
                return;
            }

            const closedDir = edgeClosedDirRef.current;
            if (closedDir) {
                const outsideZone = closedDir === 'down' ? distBottom > EDGE_BOTTOM_TOLERANCE_PX : !atTop;
                if (outsideZone) {
                    edgeExitSeenRef.current = true;
                    return;
                }
                if (!edgeExitSeenRef.current) return;
                edgeExitSeenRef.current = false;
                if (Date.now() - edgeClosedAtRef.current < EDGE_REOPEN_SETTLE_MS) return;
            } else if (IS_MAC_DESKTOP) return;

            const atBottom = distBottom <= EDGE_BOTTOM_TOLERANCE_PX;

            // Primer toque al borde: mostrar aviso.
            if (atBottom && currentIndex !== -1 && currentIndex < links.length - 1) {
                edgeClosedDirRef.current = null; edgeExitSeenRef.current = false;
                edgeArmRef.current = { dir: 'down', ts: Date.now() };
                setEdgeHint({ dir: 'down' });
                // Evita que el mismo gesto que llegó al fondo confirme de inmediato.
                edgeGestureLockedRef.current = true;
                clearTimeout(edgeAccumTimerRef.current);
                edgeAccumTimerRef.current = setTimeout(() => {
                    edgeAccumRef.current = 0;
                    edgeAccumDirRef.current = null;
                    edgeGestureLockedRef.current = false;
                }, EDGE_ACCUM_RESET_MS);
            } else if (atTop && currentIndex > 0) {
                edgeClosedDirRef.current = null; edgeExitSeenRef.current = false;
                edgeArmRef.current = { dir: 'up', ts: Date.now() };
                setEdgeHint({ dir: 'up' });
                edgeGestureLockedRef.current = true;
                clearTimeout(edgeAccumTimerRef.current);
                edgeAccumTimerRef.current = setTimeout(() => {
                    edgeAccumRef.current = 0;
                    edgeAccumDirRef.current = null;
                    edgeGestureLockedRef.current = false;
                }, EDGE_ACCUM_RESET_MS);
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        onScroll();
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [clearEdgeArm, location.pathname, markEdgeClosed]);

    // Al cambiar de vista, limpiar estado.
    useEffect(() => {
        clearEdgeArm();
        edgeClosedDirRef.current = null; edgeExitSeenRef.current = false;
    }, [location.pathname, clearEdgeArm]);

    useEffect(() => {
        return () => clearTimeout(edgeAccumTimerRef.current);
    }, []);

    return (
        // Componente de Navegacion — dock horizontal abajo en móvil (con safe-area),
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
