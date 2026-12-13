import { useTranslation } from "react-i18next";
import ContainerProject_Recent from "@/components/Container_Project_Recent/ContainerProject_Recent";
import ProjectsRecentsLocal from "@data/Projects.json";

export default function ProyectContainer() {
    const { t } = useTranslation();
    const projects = ProjectsRecentsLocal.ProjectsRecent;

    return (
        <>
            <h2 className="scroll-title w-full text-left font_juan_tittle">
                {t('projects.recentTitle')}
            </h2>

            <ContainerProject_Recent Projects={projects} />
        </>
    );
}
