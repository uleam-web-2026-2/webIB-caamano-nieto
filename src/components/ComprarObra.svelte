<script lang="ts">
    import { onMount } from 'svelte';
    import { comprarObra } from '../lib/compras';
    import { cargarModuloPago } from '../lib/moduloPago';
    import { sesion } from '../stores/sesion.svelte';
    import type { ProyectoDetalle } from '../tipos';

    let {
        proyecto,
        alComprar
    }: {
        proyecto: ProyectoDetalle;
        alComprar: () => void | Promise<void>;
    } = $props();

    let cargando = $state(true);
    let procesando = $state(false);
    let comprada = $state(false);
    let errorCarga = $state('');
    let mensaje = $state('');
    let esError = $state(false);

    let puedeComprar = $derived(
        sesion.autenticado &&
        sesion.usuarioId !== proyecto.usuario_id &&
        ['finalizado', 'pagado'].includes(proyecto.estado) &&
        proyecto.precio_obra > 0 &&
        !comprada
    );

    onMount(async () => {
        try {
            await cargarModuloPago();
        } catch {
            errorCarga = 'El módulo de pago no está disponible.';
        } finally {
            cargando = false;
        }
    });

    async function alCompletar() {
        if (procesando || !puedeComprar) {
            return;
        }

        procesando = true;
        mensaje = '';
        esError = false;

        try {
            await comprarObra(
                proyecto.id,
                proyecto.precio_obra
            );

            comprada = true;
            mensaje = 'Compra realizada correctamente.';

        } catch (error) {
            esError = true;

            mensaje = error instanceof Error
                ? error.message
                : 'No se pudo realizar la compra.';

        } finally {
            procesando = false;
        }

        if (comprada) {
            await alComprar();
        }
    }

    function alRechazar() {
        if (!comprada && !procesando) {
            esError = true;
            mensaje = 'El pago simulado fue rechazado.';
        }
    }
</script>

<section class="compra">

    <h3>Comprar obra</h3>

    <p>
        Precio de venta:
        <strong>
            ${Number(proyecto.precio_obra).toFixed(2)}
        </strong>
    </p>

    <p class="informacion">
        Pago simulado con fines académicos.
    </p>

    {#if comprada}

        <p class="exito">
            Obra comprada correctamente.
        </p>

    {:else if !puedeComprar}

        <p>Esta obra no está disponible para comprar.</p>

    {:else if cargando}

        <p>Cargando módulo de pago...</p>

    {:else if errorCarga}

        <p class="error" role="alert">
            {errorCarga}
        </p>

    {:else}

        <modulo-pago
            monto={proyecto.precio_obra}
            pedido={'compra-' + proyecto.id}
            cupon=""
            onpago-completado={alCompletar}
            onpago-rechazado={alRechazar}
        ></modulo-pago>

    {/if}

    {#if procesando}
        <p role="status">Registrando compra...</p>
    {/if}

    {#if mensaje}
        <p
            class:error={esError}
            class:exito={!esError}
            role="status"
        >
            {mensaje}
        </p>
    {/if}

</section>

<style>
    .compra {
        margin-top: 20px;
        padding: 20px;
        border: 1px solid #d1d5db;
        border-radius: 10px;
    }

    h3 {
        margin-top: 0;
    }

    strong {
        color: #0f766e;
        font-size: 1.3rem;
    }

    .informacion {
        color: #4b5563;
        font-size: 0.9rem;
    }

    .error {
        color: #b91c1c;
    }

    .exito {
        color: #0f766e;
        font-weight: bold;
    }
</style>