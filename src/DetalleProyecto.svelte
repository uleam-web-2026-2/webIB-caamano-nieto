<script lang="ts">
    import { onMount } from 'svelte';
    import { supabase } from './lib/supabase';

    let { proyectoId, cerrar }: {
        proyectoId: number;
        cerrar: () => void;
    } = $props();

    interface Dinamica {
        id: number;
        nombre: string;
        descripcion: string | null;
    }

    interface ProyectoDetalle {
        id: number;
        titulo: string;
        tipo_arte: string;
        descripcion: string | null;
        estado: 'borrador' | 'publicado' | 'finalizado';
        dinamicas: Dinamica | null;
    }

    let proyecto = $state<ProyectoDetalle | null>(null);
    let cargando = $state(true);
    let error = $state('');

    async function cargarDetalle(id: number) {
        cargando = true;
        error = '';
        proyecto = null;

        try {
            const { data, error: errorSupabase } = await supabase
                .from('proyectos')
                .select(`
                    id,
                    titulo,
                    tipo_arte,
                    descripcion,
                    estado,
                    dinamicas!proyectos_dinamica_id_fkey (
                        id,
                        nombre,
                        descripcion
                    )
                `)
                .eq('id', id)
                .single();

            if (errorSupabase) {
                throw errorSupabase;
            }

            proyecto = data as unknown as ProyectoDetalle;

        } catch (e) {
            console.error('Error al cargar detalle:', e);
            error = 'No se pudo cargar el detalle del proyecto.';

        } finally {
            cargando = false;
        }
    }

    function mostrarEstado(estado: ProyectoDetalle['estado']) {
        switch (estado) {
            case 'borrador':
                return 'Borrador';

            case 'publicado':
                return 'Publicado';

            case 'finalizado':
                return 'Finalizado';
        }
    }

    onMount(() => {
        cargarDetalle(proyectoId);
    });
</script>

<section aria-labelledby="titulo-detalle">
    <button type="button" onclick={cerrar}>
        Volver al listado
    </button>

    <h2 id="titulo-detalle">
        Detalle del proyecto artístico
    </h2>

    {#if cargando}
        <p role="status">
            Cargando detalle del proyecto...
        </p>

    {:else if error}
        <p role="alert">{error}</p>

    {:else if proyecto}
        <h3>{proyecto.titulo}</h3>

        <p>
            <strong>Tipo de arte:</strong>
            {proyecto.tipo_arte}
        </p>

        <p>
            <strong>Estado:</strong>
            {mostrarEstado(proyecto.estado)}
        </p>

        <p>
            <strong>Descripción:</strong>
            {proyecto.descripcion ?? 'Sin descripción'}
        </p>

        <h3>Dinámica creativa relacionada</h3>

        {#if proyecto.dinamicas}
            <p>
                <strong>Nombre:</strong>
                {proyecto.dinamicas.nombre}
            </p>

            <p>
                <strong>Descripción:</strong>
                {proyecto.dinamicas.descripcion ?? 'Sin descripción'}
            </p>
        {:else}
            <p>
                Este proyecto no tiene una dinámica asociada.
            </p>
        {/if}
    {/if}
</section>