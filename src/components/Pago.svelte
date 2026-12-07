<script lang="ts">
    import { onMount } from 'svelte';
    import { registrarEvento } from '../lib/analitica';

    import { cargarModuloPago } from '../lib/moduloPago';
    import { cambiarEstadoProyecto } from '../lib/proyectos';
    import { recibirCupon, gastarCupon } from '../lib/cupon';
    import { sesion } from '../stores/sesion.svelte';
    import { puedePagar } from '../lib/estado';

    import type { ProyectoDetalle } from '../tipos';

    let {
        proyecto,
        alPagar
    }: {
        proyecto: ProyectoDetalle;
        alPagar: () => void | Promise<void>;
    } = $props();

    let cargando = $state(true);
    let errorCarga = $state('');
    let avisoPago = $state('');
    let esError = $state(false);
    let procesando = $state(false);
    let cupon = $state(recibirCupon());

    let esPropietario = $derived(
        sesion.autenticado &&
        proyecto.usuario_id === sesion.usuarioId
    );

    onMount(async () => {

        if (!esPropietario) {
            cargando = false;
            return;
        }

        try {

            await cargarModuloPago();
            registrarEvento('begin_checkout', { simulado: true, accion: 'modulo_disponible' });

        } catch (e) {

            console.warn(e);

            errorCarga =
                'El pago no está disponible ahora.';

        } finally {
            cargando = false;
        }
    });

    async function alCompletar(evento: Event) {

        if (procesando) return;

        if (!esPropietario) {

            esError = true;

            avisoPago =
                'Solo el propietario puede pagar la promoción.';

            return;
        }

        if (!navigator.onLine) {

            esError = true;

            avisoPago =
                'El pago requiere conexión a internet.';

            return;
        }

        if (!puedePagar(proyecto.estado, proyecto.costo)) {

            esError = true;

            avisoPago =
                'Este proyecto no cumple las condiciones de pago.';

            return;
        }

        const detalle = (evento as CustomEvent).detail;

        procesando = true;
        avisoPago = 'Registrando pago...';
        esError = false;

        try {

            const { codigo, filas } =
                await cambiarEstadoProyecto(
                    proyecto.id,
                    'finalizado',
                    'pagado'
                );

            if (codigo !== 200 || filas.length === 0) {

                esError = true;

                avisoPago =
                    `Error: el pago simulado se aprobó (${detalle?.referencia ?? ''}), pero el proyecto no cambió (respondió ${codigo}).`;

                return;
            }

            registrarEvento('payment_completed', { simulado: true });
            gastarCupon();
            cupon = null;

            avisoPago =
                `Pago registrado: el proyecto ${proyecto.id} pasó a «Pagado».`;

            await alPagar();

        } catch (e) {

            console.error(e);

            esError = true;

            avisoPago =
                'Error: no se pudo actualizar el estado del proyecto.';

        } finally {
            procesando = false;
        }
    }

    function alRechazar(evento: Event) {

        if (procesando) return;

        const detalle = (evento as CustomEvent).detail;

        esError = true;

        avisoPago =
            `Pago rechazado: ${detalle?.motivo ?? 'Tarjeta no válida.'}`;
    }
</script>

<section class="bloque-pago" aria-labelledby="titulo-pago">

    <h3 id="titulo-pago">
        Pago de promoción del proyecto
    </h3>

    {#if !sesion.autenticado}

        <p role="status">
            Para pagar, primero inicie sesión.
        </p>

    {:else if !esPropietario}

        <p role="status">
            Solo el propietario puede pagar la promoción.
        </p>

    {:else if cargando}

        <p role="status">
            Cargando pasarela de pago...
        </p>

    {:else if errorCarga}

        <p role="alert">{errorCarga}</p>

    {:else}

        <p>
            Pago simulado con fines académicos.
        </p>

        <modulo-pago
            monto={proyecto.costo}
            pedido={'proyecto-' + proyecto.id}
            cupon={cupon?.codigo ?? ''}
            onpago-completado={alCompletar}
            onpago-rechazado={alRechazar}
        ></modulo-pago>

    {/if}

    {#if avisoPago}

        <p role={esError ? 'alert' : 'status'}>
            {avisoPago}
        </p>

    {/if}

</section>

<style>
    .bloque-pago {
        margin-top: 24px;
        padding-top: 20px;
        border-top: 1px solid var(--borde);
    }
</style>
