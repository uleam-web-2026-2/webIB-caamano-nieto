import { URL_BASE } from './rest';
import { peticionRest } from './http';
import { sesion } from '../stores/sesion.svelte';

import type {
    ObraVendida,
    CompraConProyecto
} from '../tipos';


export async function comprarObra(
    proyectoId: number,
    precio: number
): Promise<number> {

    if (!sesion.autenticado) {
        throw new Error('Debe iniciar sesión.');
    }

    if (!navigator.onLine) {
        throw new Error('Necesita conexión a Internet.');
    }

    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/rpc/comprar_obra`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                p_proyecto_id: proyectoId,
                p_precio: precio
            })
        }
    );

    if (!respuesta.ok) {
        const error = await respuesta.json();

        throw new Error(
            error.message || 'No se pudo comprar la obra.'
        );
    }

    return await respuesta.json();
}


export async function cargarObrasVendidas(): Promise<ObraVendida[]> {

    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/rpc/obras_vendidas`,
        {
            method: 'GET',
            cache: 'no-store'
        }
    );

    if (!respuesta.ok) {
        throw new Error(
            'No se pudieron consultar las obras vendidas.'
        );
    }

    return await respuesta.json();
}


export async function cargarMisCompras(): Promise<CompraConProyecto[]> {

    if (!sesion.autenticado || !sesion.usuarioId) {
        throw new Error('Debe iniciar sesión.');
    }

    const usuarioId = encodeURIComponent(sesion.usuarioId);

    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/compras?select=*,proyectos(id,titulo,tipo_arte,imagen_url)&comprador_id=eq.${usuarioId}&order=creado_en.desc`,
        {
            method: 'GET',
            cache: 'no-store'
        }
    );

    if (!respuesta.ok) {
        throw new Error('No se pudieron consultar las compras.');
    }

    return await respuesta.json();
}


export async function cargarMisVentas(): Promise<CompraConProyecto[]> {

    if (!sesion.autenticado || !sesion.usuarioId) {
        throw new Error('Debe iniciar sesión.');
    }

    const usuarioId = encodeURIComponent(sesion.usuarioId);

    const respuesta = await peticionRest(
        `${URL_BASE}/rest/v1/compras?select=*,proyectos(id,titulo,tipo_arte,imagen_url)&vendedor_id=eq.${usuarioId}&order=creado_en.desc`,
        {
            method: 'GET',
            cache: 'no-store'
        }
    );

    if (!respuesta.ok) {
        throw new Error('No se pudieron consultar las ventas.');
    }

    return await respuesta.json();
}