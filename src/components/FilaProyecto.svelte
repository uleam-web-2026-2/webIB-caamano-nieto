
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

    <td>

        <div class="obra">

            {#if proyecto.imagen_url}

                <img
                    src={proyecto.imagen_url}
                    alt={`Obra ${proyecto.titulo}`}
                    loading="lazy"
                    width="80"
                    height="80"
                />

            {:else}

                <div class="sin-imagen">
                    Sin imagen
                </div>

            {/if}

            <span>{proyecto.titulo}</span>

        </div>

    </td>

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

<style>

    .obra {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
    }

    .obra img {
        width: 80px;
        height: 80px;
        object-fit: cover;
        border-radius: 6px;
        border: 1px solid #cbd5e1;
    }

    .sin-imagen {
        width: 80px;
        height: 80px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #f1f5f9;
        color: #475569;
        border-radius: 6px;
        font-size: 0.75rem;
        text-align: center;
    }

</style>
