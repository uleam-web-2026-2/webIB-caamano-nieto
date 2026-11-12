<script lang="ts">
    import { onMount } from 'svelte';
    import Formulario from './Formulario.svelte';
    import DetalleProyecto from './DetalleProyecto.svelte';
    import Login from './Login.svelte';
    import { supabase } from './lib/supabase';
    import { ESTADOS, nombreEstado, puedeCambiar, type EstadoProyecto } from './lib/estado';
    import { cambiarEstadoProyecto } from './lib/proyectos';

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

    let proyectos: Proyecto[] = $state([]);
    let cargando = $state(true);
    let error = $state('');
    let proyectoSeleccionado: number | null = $state(null);

    let mostrarLogin = $state(false);
    let usuario = $state<string | null>(null);
    let tokenActual = $state<string | null>(null);
    let avisoListado = $state('');

    async function cargarProyectos() {
        cargando = true;
        error = '';

        try {
            const { data, error: errorSupabase } = await supabase
                .from('proyectos')
                .select(`
                    id,
                    titulo,
                    tipo_arte,
                    descripcion,
                    estado,
                    dinamica_id,
                    dinamicas!proyectos_dinamica_id_fkey (
                        id,
                        nombre
                    )
                `)
                .order('id', { ascending: true });

            if (errorSupabase) {
                throw errorSupabase;
            }

            proyectos = (data ?? []) as unknown as Proyecto[];

        } catch (e) {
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
            ({ filas, codigo } = await cambiarEstadoProyecto(id, nuevo, tokenActual));
        } catch (e) {
            console.error(e);
            avisoListado = 'Error: no hubo respuesta. El proyecto no cambió.';
            return;
        }

        if (codigo !== 200) {
            avisoListado = `Error: el proyecto no cambió (respondió ${codigo}).`;
            return;
        }

        if (filas.length === 0) {
            avisoListado = 'Error: el proyecto no cambió. No tiene permiso.';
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
    }

    onMount(() => {
        cargarProyectos();

        supabase.auth.getSession().then(({ data }) => {
            usuario = data.session?.user.email ?? null;
            tokenActual = data.session?.access_token ?? null;
        });

        const { data: { subscription } } =
            supabase.auth.onAuthStateChange((_evento, sesion) => {
                usuario = sesion?.user.email ?? null;
                tokenActual = sesion?.access_token ?? null;
            });

        return () => subscription.unsubscribe();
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
            {usuario ? 'Mi cuenta' : 'Iniciar sesión'}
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
                {#each proyectos as proyecto (proyecto.id)}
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
                            Todavía no hay proyectos registrados.
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>

        {#if avisoListado}
            <p id="aviso-listado" role="status">{avisoListado}</p>
        {/if}
    {/if}

    <section id="formulario">
        <Formulario alRegistrar={cargarProyectos} />
    </section>
</main>

<footer>
    <p>Virtual Art · Comunidad artística</p>
</footer>

{#if mostrarLogin}
    <Login cerrar={cerrarLogin} />
{/if}