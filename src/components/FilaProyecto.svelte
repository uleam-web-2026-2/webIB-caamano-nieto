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
        vendida,
        alVer,
        alCambiarEstado
    }: {
        proyecto: ProyectoListado;
        vendida: boolean | null;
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

    let precio = $derived(
        proyecto.precio_obra ?? 0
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

            <div>
                <span>{proyecto.titulo}</span>
                {#if proyecto.estado === 'pagado'}
                    <span class="promocion">★ Obra promocionada</span>
                {/if}
            </div>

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

        {#if precio > 0}

            <span class="precio">
                ${precio.toFixed(2)}
            </span>

        {:else}

            <span class="sin-precio">
                Sin precio asignado
            </span>

        {/if}

    </td>

    <td>
        {#if vendida === true}
            <span class="vendida">Vendida</span>
        {:else if !['finalizado', 'pagado'].includes(proyecto.estado) || precio <= 0}
            <span class="sin-precio">No disponible</span>
        {:else if vendida === null}
            <span class="sin-precio">Disponibilidad sin verificar</span>
        {:else}
            <span class="precio">Disponible</span>
        {/if}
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
    .vendida { color: #b91c1c; font-weight: bold; }
    .promocion { display: block; color: #0f766e; font-weight: bold; font-size: 0.8rem; }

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

    .precio {
        color: #0f766e;
        font-weight: bold;
        white-space: nowrap;
    }

    .sin-precio {
        color: #475569;
        font-size: 0.85rem;
    }

</style>
