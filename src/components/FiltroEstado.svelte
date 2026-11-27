<script lang="ts">
    import { ESTADOS, nombreEstado } from '../lib/estado';
    import type { Filtro } from '../tipos';

    let {
        filtro,
        alCambiar
    }: {
        filtro: Filtro;
        alCambiar: (valor: Filtro) => void;
    } = $props();

    function cambiarFiltro(evento: Event) {
        const valor = (
            evento.target as HTMLSelectElement
        ).value as Filtro;

        alCambiar(valor);
    }
</script>

<div class="contenedor-filtro">

    <label for="filtro-estado">
        Filtrar por estado
    </label>

    <select
        id="filtro-estado"
        value={filtro}
        onchange={cambiarFiltro}
    >
        <option value="todos">Todos</option>

        {#each ESTADOS as estado}
            <option value={estado}>
                {nombreEstado(estado)}
            </option>
        {/each}

    </select>

</div>

<style>
    .contenedor-filtro {
        margin-bottom: 16px;
        max-width: 280px;
    }
</style>