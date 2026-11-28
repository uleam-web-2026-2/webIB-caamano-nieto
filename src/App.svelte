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

    // Estados locales de la interfaz
    let proyectoSeleccionado = $state<number | null>(null);
    let mostrarLogin = $state(false);

    // Abrir detalle
    function abrirDetalle(id: number) {
        proyectoSeleccionado = id;
    }

    // Cerrar detalle
    function cerrarDetalle() {
        proyectoSeleccionado = null;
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

<Encabezado
    usuario={sesion.usuario}
    abrirLogin={abrirLogin}
/>

<main>

    <h1 id="proyectos">Mis proyectos artísticos</h1>

    {#if proyectoSeleccionado !== null}

        {#key proyectoSeleccionado}

            <DetalleProyecto
                proyectoId={proyectoSeleccionado}
                cerrar={cerrarDetalle}
            />

        {/key}

    {/if}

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

    <section id="formulario">

        <Formulario
            alRegistrar={estadoProyectos.cargarProyectos}
        />

    </section>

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