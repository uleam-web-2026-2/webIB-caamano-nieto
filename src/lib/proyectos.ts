import { URL_BASE, cabeceras } from './rest';
import type { EstadoProyecto } from './estado';

export interface ResultadoCambio {
    codigo: number;
    filas: any[];
}

export async function cambiarEstadoProyecto(
    id: number,
    nuevo: EstadoProyecto,
    token?: string | null
): Promise<ResultadoCambio> {
    const respuesta = await fetch(`${URL_BASE}/rest/v1/proyectos?id=eq.${id}`, {
        method: 'PATCH',
        headers: {
            ...cabeceras(token),
            Prefer: 'return=representation'
        },
        body: JSON.stringify({ estado: nuevo })
    });

    const filas = respuesta.ok ? await respuesta.json() : [];
    return { codigo: respuesta.status, filas };
}