<script lang="ts">
    import { ESTADOS, nombreEstado } from '../lib/estado';
    import type { Filtro } from '../tipos';
    import type { AmbitoProyectos } from '../stores/proyectos.svelte';

    let {
        filtro,
        alCambiar,
        ambito,
        autenticado,
        alCambiarAmbito
    }: {
        filtro: Filtro;
        alCambiar: (valor: Filtro) => void;
        ambito: AmbitoProyectos;
        autenticado: boolean;
        alCambiarAmbito: (valor: AmbitoProyectos) => void;
    } = $props();

    function cambiarFiltro(evento: Event) {
        const valor = (
            evento.target as HTMLSelectElement
        ).value as Filtro;

        alCambiar(valor);
    }
</script>

{#if autenticado}
    <div class="contenedor-filtro">
        <label for="filtro-ambito">Mostrar proyectos</label>
        <select id="filtro-ambito" value={ambito}
            onchange={(evento) => alCambiarAmbito(evento.currentTarget.value as AmbitoProyectos)}>
            <option value="todos">Todos los proyectos</option>
            <option value="mios">Mis proyectos</option>
        </select>
    </div>
{/if}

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
