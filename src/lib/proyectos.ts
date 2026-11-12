import { URL_BASE, cabeceras } from './rest';
import type { EstadoProyecto } from './estado';

export class SesionVencida extends Error {}

export interface ResultadoCambio {
    codigo: number;
    filas: any[];
}

export async function cargarProyectosRest(): Promise<any[]> {
    const respuesta = await fetch(
        `${URL_BASE}/rest/v1/proyectos?select=id,titulo,tipo_arte,descripcion,estado,dinamica_id,dinamicas!proyectos_dinamica_id_fkey(id,nombre)&order=id.asc`,
        { headers: cabeceras() }
    );

    if (respuesta.status === 401) {
        throw new SesionVencida();
    }

    if (!respuesta.ok) {
        throw new Error('Supabase respondió ' + respuesta.status);
    }

    return await respuesta.json();
}

export async function cambiarEstadoProyecto(
    id: number,
    estadoActual: EstadoProyecto,
    nuevo: EstadoProyecto
): Promise<ResultadoCambio> {
    const respuesta = await fetch(
        `${URL_BASE}/rest/v1/proyectos?id=eq.${id}&estado=eq.${estadoActual}`,
        {
            method: 'PATCH',
            headers: {
                ...cabeceras(),
                Prefer: 'return=representation'
            },
            body: JSON.stringify({ estado: nuevo })
        }
    );

    if (respuesta.status === 401) {
        throw new SesionVencida();
    }

    const filas = respuesta.ok ? await respuesta.json() : [];
    return { codigo: respuesta.status, filas };
}