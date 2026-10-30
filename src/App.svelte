<script lang="ts">
    import { onMount } from 'svelte';
    import Formulario from './Formulario.svelte';
    import DetalleProyecto from './DetalleProyecto.svelte';
    import Login from './Login.svelte';
    import { supabase } from './lib/supabase';

    type Estado = 'borrador' | 'publicado' | 'finalizado';

    interface Dinamica {
        id: number;
        nombre: string;
    }

    interface Proyecto {
        id: number;
        titulo: string;
        tipo_arte: string;
        descripcion: string | null;
        estado: Estado;
        dinamica_id: number | null;
        dinamicas: Dinamica | null;
    }

    let proyectos: Proyecto[] = $state([]);
    let cargando = $state(true);
    let error = $state('');
    let proyectoSeleccionado: number | null = $state(null);

    // Obtener los proyectos desde Supabase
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

            error =
                'No se pudieron cargar los proyectos. Comprueba tu conexión con Supabase.';

        } finally {
            cargando = false;
        }
    }

    // Convertir el estado a un texto legible
    function mostrarEstado(estado: Estado): string {
        switch (estado) {
            case 'borrador':
                return 'Borrador';

            case 'publicado':
                return 'Publicado';

            case 'finalizado':
                return 'Finalizado';
        }
    }

    // Mostrar el detalle de un proyecto
    function abrirDetalle(id: number) {
        proyectoSeleccionado = id;
    }

    // Cerrar el detalle
    function cerrarDetalle() {
        proyectoSeleccionado = null;
    }

    // Cargar proyectos al abrir la aplicación
    onMount(() => {
        cargarProyectos();
    });
</script>

<header>
    <p>Virtual Art</p>

    <nav aria-label="Navegación principal">
        <a href="#proyectos">Proyectos</a>
        <a href="#acceso">Iniciar sesión</a>
        <a href="#formulario">Crear proyecto</a>
    </nav>
</header>

<main>
    <h1 id="proyectos">Mis proyectos artísticos</h1>

    <!-- Detalle del proyecto seleccionado -->
    {#if proyectoSeleccionado !== null}
        {#key proyectoSeleccionado}
            <DetalleProyecto
                proyectoId={proyectoSeleccionado}
                cerrar={cerrarDetalle}
            />
        {/key}
    {/if}

    <!-- Estado de carga -->
    {#if cargando}
        <p role="status">
            Cargando proyectos artísticos...
        </p>

    <!-- Error de conexión -->
    {:else if error}
        <p role="alert">{error}</p>

        <button type="button" onclick={cargarProyectos}>
            Reintentar
        </button>

    <!-- Tabla de proyectos -->
    {:else}
        <table>
            <caption>
                Listado de mis proyectos artísticos
            </caption>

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

                        <td>
                            {mostrarEstado(proyecto.estado)}
                        </td>

                        <td>
                            <button
                                type="button"
                                onclick={() => abrirDetalle(proyecto.id)}
                            >
                                Ver
                            </button>
                        </td>
                    </tr>
                {:else}
                    <tr>
                        <td colspan="5">
                            Todavía no hay proyectos artísticos registrados.
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>
    {/if}

    <!-- Inicio y cierre de sesión -->
    <section id="acceso">
        <Login />
    </section>

    <!-- Formulario de registro -->
    <section id="formulario">
        <Formulario alRegistrar={cargarProyectos} />
    </section>
</main>

<footer>
    <p>Virtual Art · Comunidad artística</p>
</footer>