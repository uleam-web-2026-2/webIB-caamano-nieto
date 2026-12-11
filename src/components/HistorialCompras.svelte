<script lang="ts">
    import {
        cargarMisCompras,
        cargarMisVentas
    } from '../lib/compras';

    import { sesion } from '../stores/sesion.svelte';
    import type { CompraConProyecto } from '../tipos';

    let {
        modo
    }: {
        modo: 'compras' | 'ventas';
    } = $props();

    let registros = $state<CompraConProyecto[]>([]);
    let cargando = $state(true);
    let error = $state('');
    let solicitud = 0;

    async function cargarHistorial() {

        const actual = ++solicitud;
        const usuarioId = sesion.usuarioId;

        registros = [];
        error = '';
        cargando = true;

        try {

            if (!sesion.autenticado) {
                throw new Error('Debe iniciar sesión.');
            }

            if (!navigator.onLine) {
                throw new Error('Necesita conexión a Internet.');
            }

            const resultado = modo === 'compras'
                ? await cargarMisCompras()
                : await cargarMisVentas();

            if (
                actual === solicitud &&
                usuarioId === sesion.usuarioId
            ) {
                registros = resultado;
            }

        } catch (e) {

            if (actual === solicitud) {
                error = e instanceof Error
                    ? e.message
                    : 'No se pudo cargar el historial.';
            }

        } finally {

            if (actual === solicitud) {
                cargando = false;
            }
        }
    }

    $effect(() => {
        const usuarioId = sesion.usuarioId;
        const modoActual = modo;

        if (usuarioId && modoActual) {
            cargarHistorial();
        } else {
            solicitud++;
            registros = [];
            cargando = false;
            error = '';
        }

        return () => {
            solicitud++;
        };
    });

    let total = $derived(
        registros.reduce(
            (suma, registro) => suma + Number(registro.precio),
            0
        )
    );

    function formatearFecha(fecha: string): string {
        return new Date(fecha).toLocaleString('es-EC');
    }
</script>

<section aria-labelledby="titulo-historial">

    <h1 id="titulo-historial">
        {modo === 'compras' ? 'Mis compras' : 'Mis ventas'}
    </h1>

    <a href="#/">Volver al catálogo</a>

    {#if !sesion.autenticado}

        <p>Debe iniciar sesión para consultar el historial.</p>

    {:else if cargando}

        <p role="status">Cargando historial...</p>

    {:else if error}

        <p class="error" role="alert">{error}</p>

        <button type="button" onclick={cargarHistorial}>
            Reintentar
        </button>

    {:else if registros.length === 0}

        <p>
            {modo === 'compras'
                ? 'Todavía no has comprado ninguna obra.'
                : 'Todavía no has vendido ninguna obra.'}
        </p>

    {:else}

        <div class="resumen">

            <p>
                {modo === 'compras'
                    ? 'Obras compradas:'
                    : 'Obras vendidas:'}

                <strong>{registros.length}</strong>
            </p>

            <p>
                {modo === 'compras'
                    ? 'Total pagado:'
                    : 'Total vendido:'}

                <strong>${total.toFixed(2)}</strong>
            </p>

            <small>Transacciones simuladas.</small>

        </div>

        <div class="historial">

            {#each registros as registro (registro.id)}

                <article class="obra">

                    {#if registro.proyectos?.imagen_url}

                        <img
                            src={registro.proyectos.imagen_url}
                            alt={registro.proyectos.titulo}
                            loading="lazy"
                        />

                    {/if}

                    <div>

                        <h2>
                            {registro.proyectos?.titulo
                                ?? 'Obra artística'}
                        </h2>

                        <p>
                            {registro.proyectos?.tipo_arte
                                ?? 'Sin información'}
                        </p>

                        <p class="precio">
                            ${Number(registro.precio).toFixed(2)}
                        </p>

                        <p>
                            Fecha:
                            {formatearFecha(registro.creado_en)}
                        </p>

                        <a href={`#/proyectos/${registro.proyecto_id}`}>
                            Ver obra
                        </a>

                    </div>

                </article>

            {/each}

        </div>

    {/if}

</section>

<style>
    .resumen {
        background: #ddf5ed;
        color: #174f50;
        padding: 16px;
        border-radius: 8px;
        margin: 20px 0;
    }

    .historial {
        display: grid;
        gap: 16px;
    }

    .obra {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 20px;
        padding: 16px;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
    }

    .obra img {
        width: 150px;
        height: 150px;
        object-fit: cover;
        border-radius: 8px;
    }

    .obra h2 {
        font-size: 1.2rem;
        margin-top: 0;
    }

    .precio {
        color: #0f766e;
        font-size: 1.2rem;
        font-weight: bold;
    }

    .error {
        color: #b91c1c;
    }
</style>