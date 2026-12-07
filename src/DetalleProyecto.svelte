<script lang="ts">
    import { onMount } from 'svelte';
    import { registrarEvento } from './lib/analitica';
    import { tieneConsentimiento } from './lib/analitica';
    let vistaRegistrada = false;

    import {
        cargarDetalleProyecto,
        actualizarImagenProyecto
    } from './lib/proyectos';

    import { validarImagen } from './lib/imagenes';

    import { SesionVencida } from './lib/http';

    import { sesion } from './stores/sesion.svelte';

    import {
        nombreEstado,
        puedePagar
    } from './lib/estado';

    import Pago from './components/Pago.svelte';

    import type {
        ProyectoDetalle,
        EtapaImagen
    } from './tipos';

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

    let imagen = $state<File | null>(null);
    let vistaPrevia = $state('');
    let errorImagen = $state('');
    let mensajeImagen = $state('');
    let actualizando = $state(false);

    let conectado = $state(navigator.onLine);

    const etapas: {
        estado: EtapaImagen;
        nombre: string;
    }[] = [

        {
            estado: 'borrador',
            nombre: 'Borrador inicial'
        },

        {
            estado: 'publicado',
            nombre: 'Progreso de la obra'
        },

        {
            estado: 'finalizado',
            nombre: 'Obra finalizada'
        }
    ];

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

                proyecto = await cargarDetalleProyecto(
                    proyectoId
                );

            } catch (e) {

                if (!(e instanceof SesionVencida)) {
                    throw e;
                }

                aviso =
                    'Su sesión venció. Puede consultar el detalle sin iniciar sesión.';

                proyecto = await cargarDetalleProyecto(
                    proyectoId
                );
            }

            if (proyecto && !vistaRegistrada && tieneConsentimiento() && navigator.onLine) {
                registrarEvento('view_project');
                vistaRegistrada = true;
            }

        } catch (e) {

            console.error(
                'Error al cargar detalle:',
                e
            );

            error =
                'No se pudo cargar el detalle del proyecto.';

        } finally {

            cargando = false;
        }
    }

    // Seleccionar nueva imagen
    function seleccionarImagen(evento: Event) {

        const input = evento.currentTarget as HTMLInputElement;

        const archivo = input.files?.[0];

        if (!archivo) return;

        quitarImagen();

        mensajeImagen = '';

        errorImagen = validarImagen(archivo);

        if (errorImagen) {

            input.value = '';

            return;
        }

        imagen = archivo;

        vistaPrevia = URL.createObjectURL(archivo);

        input.value = '';
    }

    // Quitar imagen seleccionada
    function quitarImagen() {

        if (vistaPrevia) {

            URL.revokeObjectURL(vistaPrevia);
        }

        imagen = null;
        vistaPrevia = '';
        errorImagen = '';
    }

    // Actualizar imagen de la etapa actual
    async function guardarImagen() {

        if (
            !proyecto ||
            !imagen ||
            !esPropietario ||
            actualizando
        ) {
            return;
        }

        actualizando = true;
        errorImagen = '';
        mensajeImagen = '';

        try {

            await actualizarImagenProyecto(
                proyecto,
                imagen
            );

            quitarImagen();

            await cargarDetalle();

            mensajeImagen =
                'Imagen actualizada correctamente.';

        } catch (e) {

            errorImagen = e instanceof Error
                ? e.message
                : 'No se pudo actualizar la imagen.';

        } finally {

            actualizando = false;
        }
    }

    function actualizarConexion() {

        conectado = navigator.onLine;
    }

    onMount(() => {

        cargarDetalle();

        window.addEventListener(
            'online',
            actualizarConexion
        );

        window.addEventListener(
            'offline',
            actualizarConexion
        );

        return () => {

            window.removeEventListener(
                'online',
                actualizarConexion
            );

            window.removeEventListener(
                'offline',
                actualizarConexion
            );

            if (vistaPrevia) {

                URL.revokeObjectURL(vistaPrevia);
            }
        };
    });
</script>

<section aria-labelledby="titulo-detalle">

    <button
        type="button"
        onclick={cerrar}
        disabled={actualizando}
    >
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

        <button
            type="button"
            onclick={cargarDetalle}
        >
            Reintentar
        </button>

    {:else if proyecto}

        <h3>{proyecto.titulo}</h3>

        {#if proyecto.imagen_url}

            <img
                class="imagen-principal"
                src={proyecto.imagen_url}
                alt={`Imagen actual de ${proyecto.titulo}`}
            />

        {/if}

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
            {proyecto.costo > 0
                ? `$${proyecto.costo.toFixed(2)}`
                : 'Sin costo'}
        </p>

        <p>
            <strong>Descripción:</strong>
            {proyecto.descripcion ?? 'Sin descripción'}
        </p>

        <h3>Evolución de la obra artística</h3>

        <div class="galeria">

            {#each etapas as etapa}

                {@const url = proyecto[`imagen_${etapa.estado}`]}

                <article class="etapa">

                    <h4>{etapa.nombre}</h4>

                    {#if url}

                        <img
                            src={url}
                            alt={`${etapa.nombre} de ${proyecto.titulo}`}
                            loading="lazy"
                        />

                    {:else}

                        <div class="sin-imagen">
                            Sin imagen registrada
                        </div>

                    {/if}

                </article>

            {/each}

        </div>

        {#if esPropietario && proyecto.estado !== 'pagado'}

            <div class="editor-imagen">

                <h3>Actualizar imagen</h3>

                <p>
                    Etapa actual:
                    <strong>
                        {nombreEstado(proyecto.estado)}
                    </strong>
                </p>

                {#if conectado}

                    <label for="nueva-imagen">
                        Seleccionar imagen de esta etapa
                    </label>

                    <input
                        id="nueva-imagen"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onchange={seleccionarImagen}
                        disabled={actualizando}
                        aria-describedby="ayuda-nueva-imagen"
                    />

                    <small id="ayuda-nueva-imagen">
                        JPG, PNG o WEBP. Máximo 5 MB.
                        Las imágenes anteriores se conservarán
                        en sus respectivas etapas.
                    </small>

                    {#if vistaPrevia}

                        <img
                            class="vista-previa"
                            src={vistaPrevia}
                            alt="Vista previa de la nueva imagen"
                        />

                        <div class="acciones-imagen">

                            <button
                                type="button"
                                onclick={guardarImagen}
                                disabled={actualizando}
                            >
                                {actualizando
                                    ? 'Actualizando...'
                                    : 'Guardar imagen'}
                            </button>

                            <button
                                type="button"
                                onclick={quitarImagen}
                                disabled={actualizando}
                            >
                                Cancelar
                            </button>

                        </div>

                    {/if}

                {:else}

                    <p role="status">
                        Necesitas conexión para actualizar
                        la imagen de esta etapa.
                    </p>

                {/if}

                {#if errorImagen}

                    <p class="error-imagen" role="alert">
                        {errorImagen}
                    </p>

                {/if}

                {#if mensajeImagen}

                    <p role="status">
                        {mensajeImagen}
                    </p>

                {/if}

            </div>

        {/if}

        <h3>Dinámica creativa relacionada</h3>

        {#if proyecto.dinamicas}

            <p>
                <strong>Nombre:</strong>
                {proyecto.dinamicas.nombre}
            </p>

            <p>
                <strong>Descripción:</strong>
                {proyecto.dinamicas.descripcion
                    ?? 'Sin descripción'}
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

<style>

    .imagen-principal {
        width: 100%;
        max-width: 600px;
        max-height: 450px;
        object-fit: contain;
        border-radius: 10px;
        background: #f1f5f9;
    }

    .galeria {
        display: grid;
        grid-template-columns:
            repeat(auto-fit, minmax(min(100%, 180px), 1fr));
        gap: 15px;
        margin-bottom: 20px;
    }

    .etapa {
        padding: 12px;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
    }

    .etapa h4 {
        margin: 0 0 12px;
    }

    .etapa img {
        width: 100%;
        height: 200px;
        object-fit: contain;
        border-radius: 6px;
        background: #f1f5f9;
    }

    .sin-imagen {
        min-height: 150px;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        background: #f1f5f9;
        color: #475569;
        border-radius: 6px;
    }

    .editor-imagen {
        padding: 15px;
        margin: 20px 0;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
    }

    .vista-previa {
        display: block;
        width: 100%;
        max-width: 350px;
        max-height: 300px;
        object-fit: contain;
        margin: 12px 0;
        border-radius: 8px;
    }

    .acciones-imagen {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
    }

    .error-imagen {
        color: #b42318;
    }

    small {
        display: block;
        margin: 8px 0;
        color: #475569;
    }

</style>
