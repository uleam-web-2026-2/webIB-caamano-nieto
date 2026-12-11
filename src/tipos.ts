// Virtual Art
// Hito 3 - Cliente Web
// Tipos de datos compartidos

export type EstadoProyecto =
    'borrador' | 'publicado' | 'finalizado' | 'pagado';

export type Filtro = EstadoProyecto | 'todos';

export type EtapaImagen =
    'borrador' | 'publicado' | 'finalizado';

export interface Dinamica {
    id: number;
    nombre: string;
    descripcion: string | null;
    creado_en: string;
}

export interface Proyecto {
    id: number;
    titulo: string;
    tipo_arte: string;
    descripcion: string | null;
    estado: EstadoProyecto;
    costo: number;
    precio_obra: number;
    dinamica_id: number | null;
    creado_en: string;
    usuario_id: string;

    imagen_url?: string | null;
    imagen_borrador?: string | null;
    imagen_publicado?: string | null;
    imagen_finalizado?: string | null;
}

export interface VersionProyecto {
    id: number;
    proyecto_id: number;
    numero_version: number;
    titulo: string;
    descripcion: string | null;
    visible_publicamente: boolean;
    creado_en: string;
}

export interface ProyectoConDinamica extends Proyecto {
    dinamicas: Dinamica | null;
}

export type DinamicaResumen = Pick<
    Dinamica,
    'id' | 'nombre'
>;

export interface ProyectoListado
    extends Omit<Proyecto, 'creado_en'> {

    dinamicas: DinamicaResumen | null;
}

export interface ProyectoDetalle
    extends Omit<Proyecto, 'creado_en' | 'dinamica_id'> {

    dinamicas: Pick<
        Dinamica,
        'id' | 'nombre' | 'descripcion'
    > | null;
}

export interface Borrador {
    titulo: string;
    tipoArte: string;
    descripcion: string;
    dinamicaId: string;
    precioObra: number;
}

export interface Compra {
    id: number;
    proyecto_id: number;
    comprador_id: string;
    vendedor_id: string;
    precio: number;
    creado_en: string;
}

export interface ObraVendida {
    proyecto_id: number;
}

export interface CompraConProyecto extends Compra {
    proyectos: {
        id: number;
        titulo: string;
        tipo_arte: string;
        imagen_url: string | null;
    } | null;
}