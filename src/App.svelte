<script lang="ts">
    import { onMount } from 'svelte';
    import Formulario from './Formulario.svelte';
    import DetalleProyecto from './DetalleProyecto.svelte';
    import Login from './Login.svelte';
    import { leerSesion, guardarSesion } from './lib/rest';
    import { ESTADOS, nombreEstado, puedeCambiar, type EstadoProyecto } from './lib/estado';
    import { cargarProyectosRest, cambiarEstadoProyecto, SesionVencida } from './lib/proyectos';

    interface Dinamica {
        id: number;
        nombre: string;
    }

    interface Proyecto {
        id: number;
        titulo: string;
        tipo_arte: string;
        descripcion: string | null;
        estado: EstadoProyecto;
        dinamica_id: number | null;
        dinamicas: Dinamica | null;
    }

    type Filtro = EstadoProyecto | 'todos';
    const CLAVE_FILTRO = 'virtualart.filtro';

    function leerFiltro(): Filtro {
        const guardado = localStorage.getItem(CLAVE_FILTRO);
        if (guardado === 'todos' || ESTADOS.includes(guardado as EstadoProyecto)) {
            return guardado as Filtro;
        }
        return 'todos';
    }

    let proyectos: Proyecto[] = $state([]);
    let cargando = $state(true);
    let error = $state('');
    let proyectoSeleccionado: number | null = $state(null);

    let mostrarLogin = $state(false);
    let usuario = $state<string | null>(null);
    let avisoListado = $state('');
    let filtro: Filtro = $state(leerFiltro());

    let proyectosFiltrados = $derived(
        filtro === 'todos'
            ? proyectos
            : proyectos.filter((p) => p.estado === filtro)
    );

    function cambiarFiltro(evento: Event) {
        const valor = (evento.target as HTMLSelectElement).value as Filtro;
        filtro = valor;
        localStorage.setItem(CLAVE_FILTRO, valor);
    }

    function sincronizarSesion() {
        const guardada = leerSesion();
        usuario = guardada?.correo ?? null;
    }

    function terminarSesion(mensajeAviso: string) {
        guardarSesion(null);
        usuario = null;
        avisoListado = mensajeAviso;
    }

    async function cargarProyectos() {
        cargando = true;
        error = '';

        try {
            const data = await cargarProyectosRest();
            proyectos = data as Proyecto[];

        } catch (e) {
            if (e instanceof SesionVencida) {
                terminarSesion('Su sesión venció. Inicie sesión otra vez.');
                await cargarProyectos();
                return;
            }
            console.error('Error al cargar proyectos:', e);
            error = 'No se pudieron cargar los proyectos.';

        } finally {
            cargando = false;
        }
    }

    async function cambiarEstado(id: number, nuevo: EstadoProyecto) {
        const proyecto = proyectos.find((p) => p.id === id);
        if (!proyecto) return;

        if (!puedeCambiar(proyecto.estado, nuevo)) {
            avisoListado = `No se puede pasar de «${nombreEstado(proyecto.estado)}» a «${nombreEstado(nuevo)}».`;
            return;
        }

        avisoListado = 'Guardando...';
        let filas: any[] = [];
        let codigo = 0;

        try {
            ({ filas, codigo } = await cambiarEstadoProyecto(id, proyecto.estado, nuevo));
        } catch (e) {
            if (e instanceof SesionVencida) {
                terminarSesion('Su sesión venció. Inicie sesión otra vez.');
                return;
            }
            console.error(e);
            avisoListado = 'Error: no hubo respuesta. El proyecto no cambió.';
            return;
        }

        if (codigo !== 200) {
            avisoListado = `Error: el proyecto no cambió (respondió ${codigo}).`;
            return;
        }

        if (filas.length === 0) {
            avisoListado = 'Error: el proyecto no cambió (sin permiso o el estado ya había cambiado en otra pestaña).';
            await cargarProyectos();
            return;
        }

        proyecto.estado = filas[0].estado;
        avisoListado = `El proyecto "${proyecto.titulo}" pasó a «${nombreEstado(nuevo)}».`;
    }

    function abrirDetalle(id: number) {
        proyectoSeleccionado = id;
    }

    function cerrarDetalle() {
        proyectoSeleccionado = null;
    }

    function abrirLogin() {
        mostrarLogin = true;
    }

    function cerrarLogin() {
        mostrarLogin = false;
        sincronizarSesion();
    }

    onMount(() => {
        sincronizarSesion();
        cargarProyectos();
    });
</script>

<header>
    <p>Virtual Art</p>

    <nav aria-label="Navegación principal">
        <a href="#proyectos">Proyectos</a>
        <a href="#formulario">Crear proyecto</a>

        <button
            type="button"
            class="boton-acceso"
            onclick={abrirLogin}
        >
            {usuario ? `Mi cuenta (${usuario})` : 'Iniciar sesión'}
        </button>
    </nav>
</header>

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

    {#if avisoListado}
        <p id="aviso-listado" role="status">{avisoListado}</p>
    {/if}

    {#if cargando}
        <p role="status">
            Cargando proyectos artísticos...
        </p>

    {:else if error}
        <p role="alert">{error}</p>

        <button type="button" onclick={cargarProyectos}>
            Reintentar
        </button>

    {:else}
        <div style="margin-bottom: 16px; max-width: 280px;">
            <label for="filtro-estado">Filtrar por estado</label>
            <select id="filtro-estado" value={filtro} onchange={cambiarFiltro}>
                <option value="todos">Todos</option>
                {#each ESTADOS as est}
                    <option value={est}>{nombreEstado(est)}</option>
                {/each}
            </select>
        </div>

        <table>
            <caption>Listado de mis proyectos artísticos</caption>

            <thead>
                <tr>
                    <th scope="col">Proyecto</th>
                    <th scope="col">Tipo de arte</th>
                    <th scope="col">Dinámica</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Acción</th>
                </tr>
            </thead>

            <tbody>
                {#each proyectosFiltrados as proyecto (proyecto.id)}
                    <tr>
                        <td>{proyecto.titulo}</td>
                        <td>{proyecto.tipo_arte}</td>
                        <td>
                            {proyecto.dinamicas?.nombre ?? 'Sin dinámica'}
                        </td>
                        <td>{nombreEstado(proyecto.estado)}</td>
                        <td>
                            <button
                                type="button"
                                onclick={() => abrirDetalle(proyecto.id)}
                            >
                                Ver
                            </button>

                            {#each ESTADOS as nuevo}
                                {#if puedeCambiar(proyecto.estado, nuevo)}
                                    <button
                                        type="button"
                                        onclick={() => cambiarEstado(proyecto.id, nuevo)}
                                    >
                                        Pasar a {nombreEstado(nuevo)}
                                    </button>
                                {/if}
                            {/each}
                        </td>
                    </tr>
                {:else}
                    <tr>
                        <td colspan="5">
                            {proyectos.length === 0
                                ? 'No hay proyectos.'
                                : 'Ningún proyecto coincide con el filtro.'}
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>
    {/if}

    <section id="formulario">
        <Formulario alRegistrar={cargarProyectos} />
    </section>
</main>

<footer>
    <p>Virtual Art · Comunidad artística</p>
</footer>

{#if mostrarLogin}
    <Login cerrar={cerrarLogin} alCambiarSesion={sincronizarSesion} />
{/if}