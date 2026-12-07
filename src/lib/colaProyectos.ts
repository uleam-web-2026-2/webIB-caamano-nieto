
import { URL_BASE } from './rest';
import { peticionRest } from './http';
import { sesion } from '../stores/sesion.svelte';

const BASE_DATOS = 'virtualart-offline';
const ALMACEN = 'proyectos_pendientes';

export interface ProyectoPendiente {
    operacion_id: string;
    usuario_id: string;
    titulo: string;
    tipo_arte: string;
    descripcion: string | null;
    estado: 'borrador';
    dinamica_id: number | null;
}

// Abrir la base de datos local
function abrirBase(): Promise<IDBDatabase> {

    return new Promise((resolve, reject) => {

        const solicitud = indexedDB.open(BASE_DATOS, 1);

        solicitud.onupgradeneeded = () => {

            const db = solicitud.result;

            if (!db.objectStoreNames.contains(ALMACEN)) {

                db.createObjectStore(ALMACEN, {
                    keyPath: 'operacion_id'
                });
            }
        };

        solicitud.onsuccess = () => {
            resolve(solicitud.result);
        };

        solicitud.onerror = () => {
            reject(solicitud.error);
        };
    });
}

// Guardar un proyecto pendiente
export async function guardarPendiente(
    proyecto: ProyectoPendiente
): Promise<void> {

    const db = await abrirBase();

    return new Promise((resolve, reject) => {

        const transaccion = db.transaction(
            ALMACEN,
            'readwrite'
        );

        transaccion.objectStore(ALMACEN).put(proyecto);

        transaccion.oncomplete = () => {
            db.close();
            resolve();
        };

        transaccion.onabort = () => {
            db.close();
            reject(transaccion.error);
        };
    });
}

// Obtener los proyectos pendientes del usuario
export async function obtenerPendientes(
    usuarioId: string
): Promise<ProyectoPendiente[]> {

    const db = await abrirBase();

    return new Promise((resolve, reject) => {

        const transaccion = db.transaction(
            ALMACEN,
            'readonly'
        );

        const solicitud = transaccion
            .objectStore(ALMACEN)
            .getAll();

        solicitud.onsuccess = () => {

            const proyectos =
                solicitud.result as ProyectoPendiente[];

            resolve(
                proyectos.filter(
                    (p) => p.usuario_id === usuarioId
                )
            );
        };

        solicitud.onerror = () => {
            reject(solicitud.error);
        };

        transaccion.oncomplete = () => db.close();
        transaccion.onabort = () => db.close();
    });
}

// Eliminar una operación confirmada
export async function eliminarPendiente(
    operacionId: string
): Promise<void> {

    const db = await abrirBase();

    return new Promise((resolve, reject) => {

        const transaccion = db.transaction(
            ALMACEN,
            'readwrite'
        );

        transaccion
            .objectStore(ALMACEN)
            .delete(operacionId);

        transaccion.oncomplete = () => {
            db.close();
            resolve();
        };

        transaccion.onabort = () => {
            db.close();
            reject(transaccion.error);
        };
    });
}

// Evitar sincronizaciones simultáneas
let sincronizando = false;

// Enviar proyectos pendientes a Supabase
export async function sincronizarPendientes(): Promise<number> {

    const usuarioId = sesion.usuarioId;

    if (
        sincronizando ||
        !navigator.onLine ||
        !sesion.autenticado ||
        !usuarioId
    ) {
        return 0;
    }

    sincronizando = true;

    let registrados = 0;

    try {

        const pendientes = await obtenerPendientes(usuarioId);

        for (const proyecto of pendientes) {

            // Comprobar que sigue siendo el mismo usuario
            if (
                !navigator.onLine ||
                !sesion.autenticado ||
                sesion.usuarioId !== usuarioId
            ) {
                break;
            }

            const respuesta = await peticionRest(
                `${URL_BASE}/rest/v1/proyectos?on_conflict=operacion_id`,
                {
                    method: 'POST',

                    headers: {
                        Prefer: 'resolution=ignore-duplicates,return=minimal'
                    },

                    body: JSON.stringify(proyecto)
                }
            );

            if (!respuesta.ok) {

                console.warn(
                    'Proyecto pendiente:',
                    respuesta.status
                );

                continue;
            }

            await eliminarPendiente(
                proyecto.operacion_id
            );

            registrados++;
        }

    } catch (error) {

        console.warn(
            'Sincronización interrumpida:',
            error
        );

    } finally {

        sincronizando = false;
    }

    return registrados;
}
