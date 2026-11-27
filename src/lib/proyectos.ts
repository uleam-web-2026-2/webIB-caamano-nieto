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

// Cargar listado de proyectos
export async function cargarProyectosRest():
    Promise<ProyectoListado[]> {

    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/proyectos?select=id,titulo,tipo_arte,descripcion,estado,dinamica_id,dinamicas!proyectos_dinamica_id_fkey(id,nombre)&order=id.asc`
    );

    if (!respuesta.ok) {
        throw new Error(
            'Supabase respondió ' + respuesta.status
        );
    }

    return await respuesta.json();
}

// Cargar detalle de un proyecto
export async function cargarDetalleProyecto(
    id: number
): Promise<ProyectoDetalle> {

    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/proyectos?select=id,titulo,tipo_arte,descripcion,estado,dinamicas!proyectos_dinamica_id_fkey(id,nombre,descripcion)&id=eq.${id}`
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
        `${URL_BASE}/rest/v1/proyectos?id=eq.${id}&estado=eq.${estadoActual}&select=id,titulo,tipo_arte,descripcion,estado,dinamica_id,dinamicas!proyectos_dinamica_id_fkey(id,nombre)`,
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