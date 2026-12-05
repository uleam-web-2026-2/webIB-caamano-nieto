import { URL_BASE, CLAVE_PUBLICA } from './rest';
import { sesion } from '../stores/sesion.svelte';

export async function pedirSugerenciaDescripcion(
    idea: string,
    titulo: string,
    tipoArte: string
): Promise<string> {
    if (!sesion.token) {
        throw new Error('Debe iniciar sesión para usar el asistente.');
    }

    const respuesta = await fetch(`${URL_BASE}/functions/v1/asistente`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            apikey: CLAVE_PUBLICA,
            Authorization: `Bearer ${sesion.token}`
        },
        body: JSON.stringify({ idea, titulo, tipoArte })
    });

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new Error(datos?.error ?? 'No se pudo obtener una sugerencia.');
    }

    return datos.sugerencia as string;
}