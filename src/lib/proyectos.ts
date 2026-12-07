
import { URL_BASE } from './rest';

import {
    peticionRest,
    SesionVencida
} from './http';

import type {
    EstadoProyecto,
    ProyectoListado,
    ProyectoDetalle
} from '../tipos';

export { SesionVencida };

export interface ResultadoCambio {
    codigo: number;
    filas: ProyectoListado[];
}

// Información del listado y su procedencia
export interface ResultadoListado {
    proyectos: ProyectoListado[];
    desdeCache: boolean;
    fechaCache: string | null;
}

// Cargar listado de proyectos
export async function cargarProyectosRest():
    Promise<ResultadoListado> {

    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/proyectos?select=id,titulo,tipo_arte,descripcion,estado,costo,usuario_id,dinamica_id,dinamicas!proyectos_dinamica_id_fkey(id,nombre)&order=id.asc`
    );

    if (!respuesta.ok) {
        throw new Error(
            'Supabase respondió ' + respuesta.status
        );
    }

    const proyectos: ProyectoListado[] =
        await respuesta.json();

    // Identificar si los datos provienen de la caché
    const desdeCache =
        respuesta.headers.get('X-Desde-Cache') === 'true';

    // Recuperar la fecha original de almacenamiento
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
        `${URL_BASE}/rest/v1/proyectos?select=id,titulo,tipo_arte,descripcion,estado,costo,usuario_id,dinamicas!proyectos_dinamica_id_fkey(id,nombre,descripcion)&id=eq.${id}`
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
        `${URL_BASE}/rest/v1/proyectos?id=eq.${id}&estado=eq.${estadoActual}&select=id,titulo,tipo_arte,descripcion,estado,costo,usuario_id,dinamica_id,dinamicas!proyectos_dinamica_id_fkey(id,nombre)`,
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
