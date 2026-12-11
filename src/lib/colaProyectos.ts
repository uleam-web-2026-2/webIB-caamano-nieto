import { URL_BASE } from './rest';
import { peticionRest } from './http';
import { sesion } from '../stores/sesion.svelte';
import { subirImagen } from './imagenes';
import { registrarEvento } from './analitica';

const BASE_DATOS = 'virtualart-offline';
const ALMACEN = 'proyectos_pendientes';

export interface ProyectoPendiente {
    operacion_id: string;
    usuario_id: string;
    titulo: string;
    tipo_arte: string;
    descripcion: string | null;
    precio_obra: number;
    estado: 'borrador';
    dinamica_id: number | null;
    imagen?: File | null;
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

// Obtener proyectos pendientes del usuario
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

// Eliminar operación confirmada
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

        const pendientes =
            await obtenerPendientes(usuarioId);

        for (const proyecto of pendientes) {

            if (
                !navigator.onLine ||
                !sesion.autenticado ||
                sesion.usuarioId !== usuarioId
            ) {
                break;
            }

            try {

                // Comprobar si la operación ya fue registrada
                const consulta =
                    `${URL_BASE}/rest/v1/proyectos?select=id&operacion_id=eq.${proyecto.operacion_id}&usuario_id=eq.${usuarioId}`;

                const existente = await peticionRest(
                    consulta,
                    { cache: 'no-store' }
                );

                if (!existente.ok) {
                    continue;
                }

                const filas = await existente.json();

                if (filas.length > 0) {

                    await eliminarPendiente(
                        proyecto.operacion_id
                    );

                    registrados++;
                    continue;
                }

                // Separar imagen del registro de PostgreSQL
                const { imagen, ...datos } = proyecto;

                let imagenUrl: string | null = null;

                // Subir imagen si existe
                if (imagen) {

                    imagenUrl = await subirImagen(
                        imagen,
                        usuarioId,
                        `${proyecto.operacion_id}-borrador`
                    );
                }

                if (
                    !navigator.onLine ||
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

                        body: JSON.stringify({
                            ...datos,
                            precio_obra: datos.precio_obra ?? 0,
                            imagen_url: imagenUrl,
                            imagen_borrador: imagenUrl
                        })
                    }
                );

                if (!respuesta.ok) {

                    console.warn(
                        'Proyecto pendiente:',
                        respuesta.status
                    );

                    continue;
                }

                // Confirmar registro antes de eliminar la cola
                const confirmacion = await peticionRest(
                    consulta,
                    { cache: 'no-store' }
                );

                if (!confirmacion.ok) {
                    continue;
                }

                const confirmados =
                    await confirmacion.json();

                if (confirmados.length === 0) {
                    continue;
                }

                await eliminarPendiente(
                    proyecto.operacion_id
                );

                registrados++;
                registrarEvento('create_project');

            } catch (error) {

                console.warn(
                    'Operación pendiente:',
                    error
                );
            }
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
