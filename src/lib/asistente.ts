
import { URL_BASE, CLAVE_PUBLICA } from './rest';
import { sesion } from '../stores/sesion.svelte';

export interface SugerenciaProyecto {
    titulo: string;
    descripcion: string;
}

export async function pedirSugerenciaProyecto(
    idea: string,
    titulo: string,
    tipoArte: string
): Promise<SugerenciaProyecto> {

    const token = sesion.token;
    const usuarioId = sesion.usuarioId;

    if (!token || !usuarioId) {

        throw new Error(
            'Debe iniciar sesión para usar el asistente.'
        );
    }

    const respuesta = await fetch(
        `${URL_BASE}/functions/v1/asistente`,
        {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json',
                apikey: CLAVE_PUBLICA,
                Authorization: `Bearer ${token}`
            },

            body: JSON.stringify({
                idea,
                titulo,
                tipoArte
            })
        }
    );

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {

        throw new Error(
            datos?.error ?? 'No se pudo obtener una sugerencia.'
        );
    }

    if (sesion.usuarioId !== usuarioId) {

        throw new Error(
            'La sesión cambió durante la consulta.'
        );
    }

    if (
        typeof datos.titulo !== 'string' ||
        typeof datos.descripcion !== 'string'
    ) {

        throw new Error(
            'La sugerencia recibida no es válida.'
        );
    }

    return {
        titulo: datos.titulo,
        descripcion: datos.descripcion
    };
}
