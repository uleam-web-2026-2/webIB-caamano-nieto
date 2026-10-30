// Tipos de datos del proyecto Virtual Art
// Hito 2 - Cliente Web

export type EstadoProyecto =
    'borrador' | 'publicado' | 'finalizado';

// Tabla: dinamicas
export interface Dinamica {
    id: number;
    nombre: string;
    descripcion: string | null;
    creado_en: string;
}

// Tabla: proyectos
export interface Proyecto {
    id: number;
    titulo: string;
    tipo_arte: string;
    descripcion: string | null;
    estado: EstadoProyecto;
    dinamica_id: number | null;
    creado_en: string;
}

// Tabla: versiones_proyecto
export interface VersionProyecto {
    id: number;
    proyecto_id: number;
    numero_version: number;
    titulo: string;
    descripcion: string | null;
    visible_publicamente: boolean;
    creado_en: string;
}

// Proyecto con su dinámica relacionada
export interface ProyectoConDinamica extends Proyecto {
    dinamicas: Dinamica | null;
}