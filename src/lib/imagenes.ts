import { URL_BASE, CLAVE_PUBLICA } from './rest';
import { sesion } from '../stores/sesion.svelte';

export function validarImagen(imagen: File): string {

    const formatos = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (!formatos.includes(imagen.type)) {
        return 'Seleccione una imagen JPG, PNG o WEBP.';
    }

    if (imagen.size > 5 * 1024 * 1024) {
        return 'La imagen no puede superar los 5 MB.';
    }

    if (imagen.size === 0) {
        return 'La imagen está vacía.';
    }

    return '';
}

export async function subirImagen(
    imagen: File,
    usuarioId: string,
    identificador: string
): Promise<string> {

    const error = validarImagen(imagen);

    if (error) {
        throw new Error(error);
    }

    const token = sesion.token;

    if (!token || sesion.usuarioId !== usuarioId) {
        throw new Error('Sesión no válida.');
    }

    const extension = imagen.type === 'image/png'
        ? 'png'
        : imagen.type === 'image/webp'
            ? 'webp'
            : 'jpg';

    const ruta =
        `${usuarioId}/${identificador}.${extension}`;

    const respuesta = await fetch(
        `${URL_BASE}/storage/v1/object/proyectos/${ruta}`,
        {
            method: 'POST',

            headers: {
                apikey: CLAVE_PUBLICA,
                Authorization: `Bearer ${token}`,
                'Content-Type': imagen.type,
                'x-upsert': 'true'
            },

            body: imagen
        }
    );

    if (!respuesta.ok) {
        throw new Error(
            'No se pudo subir la imagen: ' + respuesta.status
        );
    }

    return `${URL_BASE}/storage/v1/object/public/proyectos/${ruta}`;
}