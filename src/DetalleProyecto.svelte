
<script lang="ts">
    import { onMount } from 'svelte';

    import {
        cargarDetalleProyecto
    } from './lib/proyectos';

    import { SesionVencida } from './lib/http';
    import { sesion } from './stores/sesion.svelte';

    import {
        nombreEstado,
        puedePagar
    } from './lib/estado';

    import Pago from './components/Pago.svelte';

    import type { ProyectoDetalle } from './tipos';

    let {
        proyectoId,
        cerrar
    }: {
        proyectoId: number;
        cerrar: () => void;
    } = $props();

    let proyecto = $state<ProyectoDetalle | null>(null);
    let cargando = $state(true);
    let error = $state('');
    let aviso = $state('');

    let esPropietario = $derived(
        sesion.autenticado &&
        proyecto !== null &&
        proyecto.usuario_id === sesion.usuarioId
    );

    async function cargarDetalle() {
        cargando = true;
        error = '';
        aviso = '';
        proyecto = null;

        try {

            try {
                proyecto = await cargarDetalleProyecto(proyectoId);

            } catch (e) {

                if (!(e instanceof SesionVencida)) {
                    throw e;
                }

                aviso =
                    'Su sesión venció. Puede consultar el detalle sin iniciar sesión.';

                // Reintentar consulta pública una sola vez
                proyecto = await cargarDetalleProyecto(proyectoId);
            }

        } catch (e) {

            console.error('Error al cargar detalle:', e);

            error =
                'No se pudo cargar el detalle del proyecto.';

        } finally {
            cargando = false;
        }
    }

    onMount(() => {
        cargarDetalle();
    });
</script>

<section aria-labelledby="titulo-detalle">

    <button type="button" onclick={cerrar}>
        Volver al listado
    </button>

    <h2 id="titulo-detalle">
        Detalle del proyecto artístico
    </h2>

    {#if aviso}

        <p role="status">{aviso}</p>

    {/if}

    {#if cargando}

        <p role="status">
            Cargando detalle del proyecto...
        </p>

    {:else if error}

        <p role="alert">{error}</p>

        <button type="button" onclick={cargarDetalle}>
            Reintentar
        </button>

    {:else if proyecto}

        <h3>{proyecto.titulo}</h3>

        <p>
            <strong>Tipo de arte:</strong>
            {proyecto.tipo_arte}
        </p>

        <p>
            <strong>Estado:</strong>
            {nombreEstado(proyecto.estado)}
        </p>

        <p>
            <strong>Costo del proyecto:</strong>
            {proyecto.costo > 0 ? `$${proyecto.costo.toFixed(2)}` : 'Sin costo'}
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

        {#if esPropietario && puedePagar(proyecto.estado, proyecto.costo)}

            <Pago
                proyecto={proyecto}
                alPagar={cargarDetalle}
            />

        {/if}

    {/if}

</section>
