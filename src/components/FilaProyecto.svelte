
<script lang="ts">
    import {
        MANUALES,
        nombreEstado,
        puedeCambiar
    } from '../lib/estado';

    import { sesion } from '../stores/sesion.svelte';

    import type {
        ProyectoListado,
        EstadoProyecto
    } from '../tipos';

    let {
        proyecto,
        alVer,
        alCambiarEstado
    }: {
        proyecto: ProyectoListado;
        alVer: (id: number) => void;
        alCambiarEstado: (
            id: number,
            nuevo: EstadoProyecto
        ) => void | Promise<void>;
    } = $props();

    let esPropietario = $derived(
        sesion.autenticado &&
        proyecto.usuario_id === sesion.usuarioId
    );
</script>

<tr>
    <td>{proyecto.titulo}</td>

    <td>{proyecto.tipo_arte}</td>

    <td>
        {proyecto.dinamicas?.nombre ?? 'Sin dinámica'}
    </td>

    <td>
        {nombreEstado(proyecto.estado)}
    </td>

    <td>
        <button
            type="button"
            onclick={() => alVer(proyecto.id)}
            aria-label={`Ver proyecto ${proyecto.titulo}`}
        >
            Ver
        </button>

        {#if esPropietario}

            {#each MANUALES as nuevo}

                {#if puedeCambiar(proyecto.estado, nuevo)}

                    <button
                        type="button"
                        onclick={() => alCambiarEstado(proyecto.id, nuevo)}
                        aria-label={`Cambiar ${proyecto.titulo} a ${nombreEstado(nuevo)}`}
                    >
                        Pasar a {nombreEstado(nuevo)}
                    </button>

                {/if}

            {/each}

        {/if}
    </td>
</tr>
