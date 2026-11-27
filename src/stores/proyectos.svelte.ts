import {
    ESTADOS,
    nombreEstado,
    puedeCambiar
} from '../lib/estado';

import {
    cargarProyectosRest,
    cambiarEstadoProyecto
} from '../lib/proyectos';

import { SesionVencida } from '../lib/http';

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
let error = $state('');
let aviso = $state('');
let filtro = $state<Filtro>(leerFiltro());

// Estado derivado
let proyectosFiltrados = $derived(
    filtro === 'todos'
        ? proyectos
        : proyectos.filter((p) => p.estado === filtro)
);

// Cambiar filtro
function cambiarFiltro(valor: Filtro) {
    filtro = valor;

    localStorage.setItem(CLAVE_FILTRO, valor);
}

// Cargar proyectos
async function cargarProyectos() {
    cargando = true;
    error = '';

    try {

        try {

            proyectos = await cargarProyectosRest();

        } catch (e) {

            if (!(e instanceof SesionVencida)) {
                throw e;
            }

            aviso =
                'Su sesión venció. Inicie sesión otra vez.';

            // Reintentar una sola vez
            proyectos = await cargarProyectosRest();
        }

    } catch (e) {

        console.error('Error al cargar proyectos:', e);

        error = 'No se pudieron cargar los proyectos.';

    } finally {
        cargando = false;
    }
}

// Cambiar estado
async function cambiarEstado(
    id: number,
    nuevo: EstadoProyecto
) {
    const proyecto = proyectos.find((p) => p.id === id);

    if (!proyecto) return;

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
}

// Estado compartido
export const estadoProyectos = {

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

    get filtro() {
        return filtro;
    },

    cargarProyectos,

    cambiarEstado,

    cambiarFiltro
};