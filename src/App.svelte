
<script lang="ts">
    import { onMount } from 'svelte';

    import Encabezado from './components/Encabezado.svelte';
    import FiltroEstado from './components/FiltroEstado.svelte';
    import ListadoProyectos from './components/ListadoProyectos.svelte';

    import Formulario from './Formulario.svelte';
    import DetalleProyecto from './DetalleProyecto.svelte';
    import Login from './Login.svelte';

    import { sesion } from './stores/sesion.svelte';

    import {
        estadoProyectos
    } from './stores/proyectos.svelte';

    // Estado de la ruta actual
    let ruta = $state(location.hash || '#/');

    // Separar las partes de la ruta
    const partes = $derived(ruta.split('/'));

    // Obtener el identificador del proyecto
    const proyectoSeleccionado = $derived(
        partes[1] === 'proyectos' &&
        partes.length === 3 &&
        /^\d+$/.test(partes[2]) &&
        Number.isSafeInteger(Number(partes[2])) &&
        Number(partes[2]) > 0
            ? Number(partes[2])
            : null
    );

    let mostrarLogin = $state(false);

    // Actualizar la ruta
    function actualizarRuta() {
        ruta = location.hash || '#/';
    }

    // Abrir detalle
    function abrirDetalle(id: number) {
        location.hash = `#/proyectos/${id}`;
    }

    // Cerrar detalle
    function cerrarDetalle() {
        location.hash = '#/';
    }

    // Abrir login
    function abrirLogin() {
        mostrarLogin = true;
    }

    // Cerrar login
    function cerrarLogin() {
        mostrarLogin = false;
    }

    // Formatear fecha de la copia
    function formatearFecha(fecha: string | null): string {

        if (!fecha) {
            return 'Fecha no disponible';
        }

        const dato = new Date(fecha);

        if (Number.isNaN(dato.getTime())) {
            return 'Fecha no disponible';
        }

        return dato.toLocaleString('es-EC', {
            dateStyle: 'short',
            timeStyle: 'medium'
        });
    }

    // Actualizar listado al cambiar la conexión
    function actualizarConexion() {
        estadoProyectos.cargarProyectos();
    }

    onMount(() => {
        sesion.sincronizar();

        estadoProyectos.cargarProyectos();

        window.addEventListener(
            'online',
            actualizarConexion
        );

        window.addEventListener(
            'offline',
            actualizarConexion
        );

        return () => {
            window.removeEventListener(
                'online',
                actualizarConexion
            );

            window.removeEventListener(
                'offline',
                actualizarConexion
            );
        };
    });
</script>

<svelte:window onhashchange={actualizarRuta} />

<Encabezado
    usuario={sesion.usuario}
    abrirLogin={abrirLogin}
/>

<main>

    {#if proyectoSeleccionado !== null}

        {#key proyectoSeleccionado}

            <DetalleProyecto
                proyectoId={proyectoSeleccionado}
                cerrar={cerrarDetalle}
            />

        {/key}

    {:else if ruta === '#/crear'}

        <section id="formulario">

            <Formulario
                alRegistrar={estadoProyectos.cargarProyectos}
            />

        </section>

    {:else if ruta === '#/'}

        <h1 id="proyectos">
            Mis proyectos artísticos
        </h1>

        {#if estadoProyectos.aviso}

            <p id="aviso-listado" role="status">
                {estadoProyectos.aviso}
            </p>

        {/if}

        {#if estadoProyectos.cargando}

            <p role="status">
                Cargando proyectos artísticos...
            </p>

        {:else if estadoProyectos.error}

            <p role="alert">
                {estadoProyectos.error}
            </p>

            <button
                type="button"
                onclick={estadoProyectos.cargarProyectos}
            >
                Reintentar
            </button>

        {:else}

            {#if estadoProyectos.desdeCache}

                <div class="aviso-cache" role="status">

                    <strong>
                        Mostrando una copia de los proyectos.
                    </strong>

                    <p>
                        Datos guardados el
                        {formatearFecha(estadoProyectos.fechaCache)}.
                    </p>

                </div>

            {/if}

            <FiltroEstado
                filtro={estadoProyectos.filtro}
                alCambiar={estadoProyectos.cambiarFiltro}
            />

            <ListadoProyectos
                proyectos={estadoProyectos.proyectosFiltrados}
                totalProyectos={estadoProyectos.totalProyectos}
                alVer={abrirDetalle}
                alCambiarEstado={estadoProyectos.cambiarEstado}
            />

        {/if}

    {:else}

        <h1>Página no encontrada</h1>

        <p role="alert">
            La dirección ingresada no es válida.
        </p>

        <a href="#/">
            Volver al listado de proyectos
        </a>

    {/if}

</main>

<footer>

    <p>Virtual Art · Comunidad artística</p>

</footer>

{#if mostrarLogin}

    <Login cerrar={cerrarLogin} />

{/if}

<style>
    .aviso-cache {
        background-color: #fff4dc;
        border: 1px solid #d6a54c;
        border-left: 5px solid #b7791f;
        border-radius: 8px;
        padding: 14px 18px;
        margin: 16px 0;
        color: #704b10;
    }

    .aviso-cache strong {
        display: block;
        margin-bottom: 5px;
    }

    .aviso-cache p {
        margin: 0;
        font-size: 0.9rem;
    }
</style>
