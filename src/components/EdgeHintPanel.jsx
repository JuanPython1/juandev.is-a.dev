import { Hand } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

// Unica altura para ambos bordes: mismo componente, misma medida.
// Arriba y abajo se ven exactamente iguales.
const PANEL_HEIGHT = 'h-[10rem]';

/**
 * Panel deslizante en flujo para el aviso de borde: arriba empuja el
 * contenido hacia abajo y abajo sale bajo el copyright sin taparlo.
 * Siempre montado (alto 0 cerrado); el texto solo entra si esta abierto,
 * para que el live region lo anuncie solo en ese momento.
 */
export default function EdgeHintPanel({ dir, open }) {
    const { t } = useTranslation();
    const isDown = dir === 'down';

    // Al cerrar, el contenido se mantiene montado mientras el panel se
    // colapsa (animacion inversa) y se desmonta al terminar: sin esto el
    // mensaje desaparecia de golpe y solo se veia la franja vacia cerrar.
    const [contentMounted, setContentMounted] = useState(open);
    useEffect(() => {
        if (open) {
            setContentMounted(true);
            return;
        }
        const timer = setTimeout(() => setContentMounted(false), 300);
        return () => clearTimeout(timer);
    }, [open]);

    return (
        <div
            className={cn(
                'grid w-full transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none',
                open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
            )}
        >
            <div className="min-h-0 overflow-hidden">
                <div
                    role="status"
                    aria-live="polite"
                    aria-atomic="true"
                    className={cn(
                        PANEL_HEIGHT,
                        'flex items-center justify-center gap-[0.75em] px-[1em]',
                        '[font-size:max(1rem,var(--zoom-scale))]',
                        'border-red-300/40 dark:border-red-200/25 bg-charcoal/92 dark:bg-brick/92 backdrop-blur-md',
                        // Unica diferencia entre bordes: la costura del lado
                        // que da al contenido (dentro de los mismos 10rem).
                        isDown ? 'border-t' : 'border-b',
                        'transition-opacity duration-200',
                        open ? 'opacity-100' : 'opacity-0'
                    )}
                >
                    {contentMounted && (
                        <>
                            <span
                                className={cn(
                                    'shrink-0 text-red-200 dark:text-red-100 motion-reduce:animate-none',
                                    isDown
                                        ? 'motion-safe:animate-[scroll-hand-down_1.1s_ease-in-out_infinite]'
                                        : 'motion-safe:animate-[scroll-hand-up_1.1s_ease-in-out_infinite]'
                                )}
                                aria-hidden="true"
                            >
                                <Hand size="1.3em" />
                            </span>
                            <p className="text-[0.72em] leading-snug tracking-[0.14em] uppercase text-center font-medium text-cream">
                                {isDown ? t('nav.scrollNext') : t('nav.scrollPrev')}
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
