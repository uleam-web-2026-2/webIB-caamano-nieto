<script lang="ts">
    import FilaProyecto from './FilaProyecto.svelte';

    import type {
        ProyectoListado,
        EstadoProyecto
    } from '../tipos';

    let {
        proyectos,
        obrasVendidas,
        totalProyectos,
        alVer,
        alCambiarEstado
    }: {
        proyectos: ProyectoListado[];
        obrasVendidas: number[] | null;
        totalProyectos: number;
        alVer: (id: number) => void;
        alCambiarEstado: (
            id: number,
            nuevo: EstadoProyecto
        ) => void | Promise<void>;
    } = $props();
</script>

<table>

    <caption>
        Listado de proyectos artísticos
    </caption>

    <thead>
        <tr>
            <th scope="col">Proyecto</th>
            <th scope="col">Tipo de arte</th>
            <th scope="col">Dinámica</th>
            <th scope="col">Estado</th>
            <th scope="col">Precio de venta</th>
            <th scope="col">Disponibilidad</th>
            <th scope="col">Acción</th>
        </tr>
    </thead>

    <tbody>

        {#each proyectos as proyecto (proyecto.id)}

            <FilaProyecto
                proyecto={proyecto}
                vendida={obrasVendidas === null ? null : obrasVendidas.includes(proyecto.id)}
                alVer={alVer}
                alCambiarEstado={alCambiarEstado}
            />

        {:else}

            <tr>
                <td colspan="7">
                    {totalProyectos === 0
                        ? 'No hay proyectos.'
                        : 'Ningún proyecto coincide con el filtro.'}
                </td>
            </tr>

        {/each}

    </tbody>

</table>
