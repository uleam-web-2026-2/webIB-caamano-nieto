import {
    ESTADOS,
    nombreEstado,
    puedeCambiar
} from '../lib/estado';

import {
    cargarProyectosRest,
    cambiarEstadoProyecto
} from '../lib/proyectos';

import { cargarObrasVendidas } from '../lib/compras';
import { SesionVencida } from '../lib/http';
import { sesion } from './sesion.svelte';

import type {
    EstadoProyecto,
    ProyectoListado,
    Filtro
} from '../tipos';

const CLAVE_FILTRO = 'virtualart.filtro';

// Recuperar filtro guardado
function leerFiltro(): Filtro {
    const guardado = localStorage.getItem(CLAVE_FILTRO);

    if (
        guardado === 'todos' ||
        ESTADOS.includes(guardado as EstadoProyecto)
    ) {
        return guardado as Filtro;
    }

    return 'todos';
}

// Estados reactivos
let proyectos = $state<ProyectoListado[]>([]);
let cargando = $state(true);
let obrasVendidas = $state<number[] | null>(null);
let revisionCarga = 0;
let error = $state('');
let aviso = $state('');
let filtro = $state<Filtro>(leerFiltro());

export type AmbitoProyectos = 'todos' | 'mios';
let ambito = $state<AmbitoProyectos>('todos');
let propietarioFiltro = $state<string | null>(null);

let ambitoActual = $derived<AmbitoProyectos>(
    sesion.autenticado && propietarioFiltro === sesion.usuarioId
        ? ambito : 'todos'
);

function cambiarAmbito(valor: AmbitoProyectos) {
    ambito = valor === 'mios' && sesion.autenticado ? 'mios' : 'todos';
    propietarioFiltro = ambito === 'mios' ? sesion.usuarioId ?? null : null;
}

// Estados de la caché
let desdeCache = $state(false);
let fechaCache = $state<string | null>(null);

// Estado derivado
let proyectosFiltrados = $derived(
    proyectos.filter((p) =>
        (ambitoActual === 'todos' || p.usuario_id === sesion.usuarioId) &&
        (filtro === 'todos' || p.estado === filtro)
    )
);

// Cambiar filtro
function cambiarFiltro(valor: Filtro) {
    filtro = valor;

    localStorage.setItem(CLAVE_FILTRO, valor);
}

// Obtener proyectos y datos de la caché
async function obtenerProyectos() {
    const resultado = await cargarProyectosRest();

    proyectos = resultado.proyectos;
    desdeCache = resultado.desdeCache;
    fechaCache = resultado.fechaCache;
}

// Cargar proyectos
async function cargarProyectos() {
    const revision = ++revisionCarga;
    obrasVendidas = null;
    cargando = true;
    error = '';

    try {

        try {

            await obtenerProyectos();

        } catch (e) {

            if (!(e instanceof SesionVencida)) {
                throw e;
            }

            aviso =
                'Su sesión venció. Inicie sesión otra vez.';

            // Reintentar una sola vez
            await obtenerProyectos();
        }

        if (navigator.onLine && !desdeCache && revision === revisionCarga) {
            try {
                const vendidas = await cargarObrasVendidas();
                if (revision === revisionCarga && navigator.onLine) {
                    obrasVendidas = vendidas.map((obra) => obra.proyecto_id);
                }
            } catch (e) {
                console.error('No se pudo verificar la disponibilidad:', e);
            }
        }

    } catch (e) {

        console.error('Error al cargar proyectos:', e);

        error = 'No se pudieron cargar los proyectos.';

        desdeCache = false;
        fechaCache = null;

    } finally {
        if (revision === revisionCarga) {
            cargando = false;
        }
    }
}

// Cambiar estado
async function cambiarEstado(
    id: number,
    nuevo: EstadoProyecto
) {
    if (!sesion.autenticado) {

        aviso =
            'Debe iniciar sesión para cambiar el estado.';

        return;
    }

    if (!navigator.onLine) {

        aviso =
            'No se puede cambiar el estado sin conexión a internet.';

        return;
    }

    const proyecto = proyectos.find((p) => p.id === id);

    if (!proyecto) return;

    // Comprobar que el usuario sea el propietario
    if (proyecto.usuario_id !== sesion.usuarioId) {

        aviso =
            'Solo el propietario puede modificar este proyecto.';

        return;
    }

    if (!puedeCambiar(proyecto.estado, nuevo)) {

        aviso =
            `No se puede pasar de «${nombreEstado(proyecto.estado)}» a «${nombreEstado(nuevo)}».`;

        return;
    }

    aviso = 'Guardando...';

    let filas: ProyectoListado[] = [];
    let codigo = 0;

    try {

        ({ filas, codigo } = await cambiarEstadoProyecto(
            id,
            proyecto.estado,
            nuevo
        ));

    } catch (e) {

        if (e instanceof SesionVencida) {

            aviso =
                'Su sesión venció. Inicie sesión para cambiar el estado.';

            return;
        }

        console.error(e);

        aviso =
            'Error: no hubo respuesta. El proyecto no cambió.';

        return;
    }

    if (codigo !== 200) {

        aviso =
            `Error: el proyecto no cambió (respondió ${codigo}).`;

        return;
    }

    // Control de copia vieja
    if (filas.length === 0) {

        aviso =
            'Error: el proyecto no cambió (sin permiso o el estado ya había cambiado en otra pestaña).';

        await cargarProyectos();

        return;
    }

    proyectos = proyectos.map((p) =>
        p.id === id ? filas[0] : p
    );

    aviso =
        `El proyecto "${proyecto.titulo}" pasó a «${nombreEstado(nuevo)}».`;

    // Actualizar la copia después del cambio
    await cargarProyectos();
}

// Estado compartido
export const estadoProyectos = {

    get obrasVendidas() {
        return obrasVendidas;
    },

    get proyectos() {
        return proyectos;
    },

    get proyectosFiltrados() {
        return proyectosFiltrados;
    },

    get totalProyectos() {
        return proyectos.length;
    },

    get cargando() {
        return cargando;
    },

    get error() {
        return error;
    },

    get aviso() {
        return aviso;
    },

    get ambito() {
        return ambitoActual;
    },

    get filtro() {
        return filtro;
    },

    get desdeCache() {
        return desdeCache;
    },

    get fechaCache() {
        return fechaCache;
    },

    cargarProyectos,

    cambiarEstado,

    cambiarFiltro,

    cambiarAmbito
};
