import { URL_BASE } from './rest';

import {
    peticionRest,
    SesionVencida
} from './http';

import { COSTO_PROMOCION } from './estado';
import { subirImagen } from './imagenes';
import { sesion } from '../stores/sesion.svelte';

import type {
    EstadoProyecto,
    ProyectoListado,
    ProyectoDetalle,
    EtapaImagen
} from '../tipos';

export { SesionVencida };

const CAMPOS_IMAGEN =
    'imagen_url,imagen_borrador,imagen_publicado,imagen_finalizado';

export interface ResultadoCambio {
    codigo: number;
    filas: ProyectoListado[];
}

export interface ResultadoListado {
    proyectos: ProyectoListado[];
    desdeCache: boolean;
    fechaCache: string | null;
}

// Cargar listado de proyectos
export async function cargarProyectosRest():
    Promise<ResultadoListado> {

    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/proyectos?select=id,titulo,tipo_arte,descripcion,estado,costo,precio_obra,usuario_id,dinamica_id,${CAMPOS_IMAGEN},dinamicas!proyectos_dinamica_id_fkey(id,nombre)&order=id.asc`
    );

    if (!respuesta.ok) {

        throw new Error(
            'Supabase respondió ' + respuesta.status
        );
    }

    const proyectos: ProyectoListado[] =
        await respuesta.json();

    const desdeCache =
        respuesta.headers.get('X-Desde-Cache') === 'true';

    const fechaCache = desdeCache
        ? respuesta.headers.get('X-Fecha-Cache')
        : null;

    return {
        proyectos,
        desdeCache,
        fechaCache
    };
}

// Cargar detalle de un proyecto
export async function cargarDetalleProyecto(
    id: number
): Promise<ProyectoDetalle> {

    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/proyectos?select=id,titulo,tipo_arte,descripcion,estado,costo,precio_obra,usuario_id,${CAMPOS_IMAGEN},dinamicas!proyectos_dinamica_id_fkey(id,nombre,descripcion)&id=eq.${id}`
    );

    if (!respuesta.ok) {

        throw new Error(
            'Supabase respondió ' + respuesta.status
        );
    }

    const filas: ProyectoDetalle[] =
        await respuesta.json();

    if (filas.length === 0) {

        throw new Error('Proyecto no encontrado');
    }

    return filas[0];
}

// Cambiar estado de un proyecto
export async function cambiarEstadoProyecto(
    id: number,
    estadoActual: EstadoProyecto,
    nuevo: EstadoProyecto
): Promise<ResultadoCambio> {

    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/proyectos?id=eq.${id}&estado=eq.${estadoActual}&select=id,titulo,tipo_arte,descripcion,estado,costo,precio_obra,usuario_id,dinamica_id,${CAMPOS_IMAGEN},dinamicas!proyectos_dinamica_id_fkey(id,nombre)`,
        {
            method: 'PATCH',

            headers: {
                Prefer: 'return=representation'
            },

            body: JSON.stringify({
                estado: nuevo
            })
        }
    );

    const filas: ProyectoListado[] =
        respuesta.ok
            ? await respuesta.json()
            : [];

    return {
        codigo: respuesta.status,
        filas
    };
}

// Actualizar imagen de la etapa actual
export async function actualizarImagenProyecto(
    proyecto: ProyectoDetalle,
    imagen: File
): Promise<void> {

    const usuarioId = sesion.usuarioId;

    if (
        !sesion.autenticado ||
        !usuarioId ||
        proyecto.usuario_id !== usuarioId
    ) {

        throw new Error(
            'Solo el propietario puede actualizar la imagen.'
        );
    }

    if (!navigator.onLine) {

        throw new Error(
            'Necesita conexión para actualizar la imagen.'
        );
    }

    if (proyecto.estado === 'pagado') {

        throw new Error(
            'No se puede modificar la imagen de un proyecto pagado.'
        );
    }

    const etapa: EtapaImagen = proyecto.estado;

    const identificador =
        `${proyecto.id}-${etapa}-${crypto.randomUUID()}`;

    const imagenUrl = await subirImagen(
        imagen,
        usuarioId,
        identificador
    );

    if (sesion.usuarioId !== usuarioId) {

        throw new Error('La sesión ha cambiado.');
    }

    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/proyectos?id=eq.${proyecto.id}&usuario_id=eq.${usuarioId}&estado=eq.${etapa}`,
        {
            method: 'PATCH',

            headers: {
                Prefer: 'return=representation'
            },

            body: JSON.stringify({
                [`imagen_${etapa}`]: imagenUrl,
                imagen_url: imagenUrl
            })
        }
    );

    if (!respuesta.ok) {

        throw new Error(
            'No se pudo actualizar la imagen.'
        );
    }

    const filas = await respuesta.json();

    if (filas.length === 0) {

        throw new Error(
            'El proyecto cambió de estado o no tiene permisos.'
        );
    }
}

// Registrar la promoción simulada en una sola actualización.
export async function registrarPromocion(
    id: number,
    propietario: string
): Promise<ResultadoCambio> {
    if (!sesion.autenticado || sesion.usuarioId !== propietario || !navigator.onLine) {
        throw new Error('La promoción requiere conexión y permiso del propietario.');
    }
    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/proyectos?id=eq.${id}&usuario_id=eq.${encodeURIComponent(propietario)}&estado=eq.finalizado&select=id,titulo,tipo_arte,descripcion,estado,costo,precio_obra,usuario_id,dinamica_id,${CAMPOS_IMAGEN},dinamicas!proyectos_dinamica_id_fkey(id,nombre)`,
        {
            method: 'PATCH',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({ estado: 'pagado', costo: COSTO_PROMOCION })
        }
    );
    const filas: ProyectoListado[] = respuesta.ok ? await respuesta.json() : [];
    return { codigo: respuesta.status, filas };
}
