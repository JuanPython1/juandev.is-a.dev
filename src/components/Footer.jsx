import { useTranslation } from "react-i18next";
import EdgeHintPanel from "./EdgeHintPanel";

export default function Footer({ hintDir = null }) {
    const { t } = useTranslation();
    const hintOpen = hintDir === 'down';

    return (
        <>
            {/* Margen inferior CONSTANTE (sin compensar al abrir el panel):
                asi el panel de abajo crece el documento exactamente 10rem,
                igual que el de arriba empuja el contenido 10rem. Misma
                altura y mismo desplazamiento en ambos bordes. */}
            <div className='w-full flex justify-center mt-[3em] mb-[4.5em] md:mb-[2.5em] py-[1em] font_juan_footer zoom-scale-root'>
                <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
            </div>
            <EdgeHintPanel dir="down" open={hintOpen} />
        </>
    )
}
